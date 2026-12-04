import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { cp, mkdtemp, readFile, rm, writeFile, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { chromium } from 'playwright-core';
import { serveInputArtifact } from './helpers/input-static-server.mjs';
import { choosePlaygroundOption } from './helpers/playground-choice.mjs';
import { verifyProgress, verifyProgressTheme } from './helpers/progress-contract.mjs';

const run = promisify(execFile);
const scratch = await mkdtemp(join(tmpdir(), 'yads-progress-consumer-'));
const consumer = join(scratch, 'consumer');
let passed = false;
let registry, preview, browser;
const docs = await serveInputArtifact('out');
async function command(executable, args, cwd) {
  console.log(`> ${executable} ${args.join(' ')} (cwd: ${cwd})`);
  const result = await run(executable, args, { cwd, timeout: 180_000, maxBuffer: 5_000_000 });
  console.log(result.stdout, result.stderr);
}
try {
  await cp(new URL('./fixtures/progress-registry/', import.meta.url), consumer, { recursive: true });
  browser = await chromium.launch({ channel: 'chrome' });
  const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'], reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto(`${docs.url}/progress/`);
  const imports = [];
  const examples = [];
  async function copySection(id, filename) {
    await page.locator(`#${id}`).getByRole('button', { name: 'Copy sample' }).click();
    const source = await page.evaluate(() => navigator.clipboard.readText());
    assert.match(source, /from "@\/components\/ui\/yads-progress"/);
    assert.doesNotMatch(source, /className="(?:flex|grid|gap-|space-)/, 'Clipboard examples carry independent layouts');
    await writeFile(join(consumer, 'src', `${filename}.tsx`), source);
    const name = `Example${imports.length}`;
    imports.push(`import ${name} from './${filename}';`);
    examples.push(`<section aria-label="${filename}"><${name} /></section>`);
  }
  for (const suffix of ['playground', 'values', 'indeterminate', 'customization']) await copySection(`progress-${suffix}`, `progress-${suffix}`);
  const playground = page.locator('#progress-playground');
  for (const maximum of ['8', '100']) {
    await choosePlaygroundOption(playground, 'Maximum', maximum);
    for (const state of ['zero', 'partial', 'complete', 'indeterminate']) {
      await choosePlaygroundOption(playground, 'Value', state);
      await copySection('progress-playground', `state-${maximum}-${state}`);
    }
  }
  await cp(join(consumer, 'src/progress-contract.tsx.template'), join(consumer, 'src/progress-contract.tsx'));
  await rm(join(consumer, 'src/progress-contract.tsx.template'));
  await writeFile(join(consumer, 'src/main.tsx'), `import { createRoot } from 'react-dom/client';
import ProgressContract from './progress-contract';
${imports.join('\n')}
import './styles.css';
createRoot(document.getElementById('root')!).render(<main><ProgressContract />${examples.join('\n')}</main>);
`);
  const payload = join(scratch, 'registry');
  await command('pnpm', ['exec', 'shadcn', 'build', '--output', payload], process.cwd());
  const item = JSON.parse(await readFile(join(payload, 'progress.json'), 'utf8'));
  assert.deepEqual(item.files.map(file => file.target), ['@ui/yads-progress.tsx', '@ui/progress.module.css']);
  assert.deepEqual(item.dependencies, ['@radix-ui/react-progress@1.2.1', '@fontsource-variable/jetbrains-mono@5.3.0']);
  registry = await serveInputArtifact(payload);
  await command('pnpm', ['install', '--ignore-scripts'], consumer);
  const shadcn = join(process.cwd(), 'node_modules/.bin/shadcn');
  await command(shadcn, ['add', `${registry.url}/progress.json`, '--yes', '--cwd', consumer], consumer);
  assert.deepEqual((await readdir(join(consumer, 'src/components/ui'))).sort(), ['progress.module.css', 'yads-progress.tsx']);
  const pkg = JSON.parse(await readFile(join(consumer, 'package.json'), 'utf8'));
  assert.deepEqual(Object.keys(pkg.dependencies).sort(), ['@fontsource-variable/jetbrains-mono', '@radix-ui/react-progress', 'react', 'react-dom']);
  assert.equal(pkg.dependencies['@radix-ui/react-progress'], '1.2.1');
  assert.equal(pkg.dependencies['@fontsource-variable/jetbrains-mono'], '5.3.0');
  assert.ok(!pkg.devDependencies.tailwindcss);
  assert.doesNotMatch(await readFile(join(consumer, 'src/styles.css'), 'utf8'), /@import|@tailwind/);
  await command('pnpm', ['exec', 'tsc', '--noEmit'], consumer);
  await command('pnpm', ['exec', 'vite', 'build'], consumer);
  preview = await serveInputArtifact(join(consumer, 'dist'));
  console.log(`Progress installed consumer: ${preview.url}`);
  const app = await context.newPage();
  await app.route('**/favicon.ico', route => route.fulfill({ status: 204 }));
  const errors = [];
  const diagnostics = [];
  app.on('pageerror', error => errors.push(error.message));
  app.on('console', message => {
    if (message.type() === 'error') {
      if (/^Invalid prop `(value|max)`/.test(message.text())) diagnostics.push(message.text());
      else errors.push(message.text());
    }
  });
  await app.goto(preview.url);
  const contract = app.getByRole('region', { name: 'Progress contract', exact: true });
  const native = contract.getByRole('progressbar', { name: 'Native progress', exact: true });
  await verifyProgress(native, 3, 8);
  assert.equal(await native.getAttribute('title'), 'Native attributes');
  assert.equal(await native.getAttribute('class').then(value => value.includes('nativeProgress')), true);
  assert.equal(await native.evaluate(el => getComputedStyle(el).height), '12px');
  await contract.getByRole('button', { name: 'Inspect forwarded ref' }).click();
  assert.equal(await contract.locator('[data-events]').innerText(), 'ref:DIV:root');
  await native.dispatchEvent('pointerdown');
  assert.equal(await contract.locator('[data-events]').innerText(), 'pointer');
  await native.click();
  assert.equal(await contract.locator('[data-events]').innerText(), 'clicked');
  assert.equal(await contract.getByRole('progressbar', { name: 'Callback progress' }).getAttribute('data-callback-ref'), 'DIV');
  await contract.getByRole('button', { name: 'Toggle callback ref' }).click();
  assert.equal(await contract.locator('[data-events]').innerText(), 'callback-cleanup');
  await contract.getByRole('button', { name: 'Inspect forwarded ref' }).focus();
  await app.keyboard.press('Tab');
  assert.ok(await contract.getByRole('button', { name: 'Toggle callback ref' }).evaluate(el => el === document.activeElement), 'Progress is skipped by Tab');
  assert.deepEqual(await contract.locator('form').evaluate(el => [...new FormData(el)]), [], 'Progress creates no form input');
  for (const [name, value, max] of [
    ['zero', 0, 100], ['complete', 100, 100], ['fraction', 2.5, 8], ['null', null, 8], ['omitted', null, 100],
    ['negative', null, 100], ['above-max', null, 8], ['nan', null, 100], ['infinite-value', null, 100],
    ['zero-max', 50, 100], ['negative-max', 50, 100], ['nan-max', 50, 100], ['invalid-both', null, 100],
    ['infinite-max', 3, Infinity], ['infinite-complete', Infinity, Infinity],
  ]) await verifyProgress(contract.getByRole('progressbar', { name, exact: true }), value, max);
  assert.ok(diagnostics.some(message => message.includes('`value` of value `-1`')));
  assert.ok(diagnostics.some(message => message.includes('`max` of value `0`')));
  assert.ok(diagnostics.some(message => message.includes('`value` of value `NaN`')));
  const copied = app.getByRole('region', { name: 'progress-playground', exact: true });
  await verifyProgress(copied.getByRole('progressbar'), 40);
  await copied.getByRole('button', { name: 'Advance example' }).click();
  await verifyProgress(copied.getByRole('progressbar'), 50);
  for (const [index, value] of [0, 3, 8].entries()) await verifyProgress(app.getByRole('region', { name: 'progress-values', exact: true }).getByRole('progressbar').nth(index), value, 8, `${value} of 8 chapters`);
  await verifyProgress(app.getByRole('region', { name: 'progress-indeterminate', exact: true }).getByRole('progressbar'), null);
  for (const maximum of [8, 100]) for (const [state, value] of [['zero', 0], ['partial', maximum * .4], ['complete', maximum], ['indeterminate', null]]) {
    const section = app.getByRole('region', { name: `state-${maximum}-${state}`, exact: true });
    await verifyProgress(section.getByRole('progressbar'), value, maximum);
    await section.getByRole('button').click();
    await verifyProgress(section.getByRole('progressbar'), value === null ? 0 : Math.min(maximum, value + maximum / 10), maximum);
  }
  for (const theme of ['light', 'dark']) {
    await app.evaluate(value => document.documentElement.className = value, theme);
    await verifyProgressTheme(native, theme);
    await verifyProgressTheme(contract.getByRole('progressbar', { name: 'Scoped dark', exact: true }), 'dark');
    assert.ok(await app.evaluate(() => document.fonts.check('16px "JetBrains Mono Variable"')));
    assert.equal(await native.locator(':scope > div').evaluate(el => getComputedStyle(el).transitionDuration), '0s');
    const unknown = contract.getByRole('progressbar', { name: 'null', exact: true });
    assert.equal(await unknown.locator(':scope > div').evaluate(el => getComputedStyle(el).animationName), 'none');
    const custom = app.getByRole('region', { name: 'progress-customization', exact: true }).getByRole('progressbar');
    assert.equal(await custom.evaluate(el => getComputedStyle(el).height), '14px');
    // Unrelated consumer tokens must not recolor the component.
    await native.evaluate(el => el.style.setProperty('--background', '300 100% 50%'));
    await verifyProgressTheme(native, theme);
    for (const width of [1440, 390, 320]) {
      await app.setViewportSize({ width, height: 900 });
      assert.ok(await app.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${theme}/${width} fits`);
      await verifyProgress(native, 3, 8);
      await verifyProgress(unknown, null, 8);
      await app.screenshot({ path: `/tmp/yads-progress-consumer-${theme}-${width}.png`, fullPage: true });
    }
  }
  await app.emulateMedia({ reducedMotion: 'no-preference' });
  const moving = contract.getByRole('progressbar', { name: 'null', exact: true }).locator(':scope > div');
  assert.notEqual(await moving.evaluate(el => getComputedStyle(el).animationName), 'none');
  await app.emulateMedia({ reducedMotion: 'reduce' });
  assert.equal(await moving.evaluate(el => getComputedStyle(el).animationName), 'none');
  assert.deepEqual(errors, []);
  passed = true;
  console.log('Passed actual four clipboard modules and eight playground configurations → real shadcn@4.23.1 add → independent two-file dependency closure → fresh tsc (including expected type errors)/Vite build without Tailwind/reset/site CSS/provider. Verified native/callback-cleanup refs and props/events, noninteractive/Tab/form semantics, zero/complete/null/omitted/fraction/custom max/invalid/Infinity Radix parity, scoped colors/font/customization, motion and light/dark 1440/390/320px layouts. Unpublished GitHub delivery is not verified.');
} finally {
  await browser?.close();
  await docs.close();
  await registry?.close();
  await preview?.close();
  if (passed && !process.env.YADS_KEEP_CONSUMER) await rm(scratch, { recursive: true, force: true });
  else console.log(`Progress consumer retained: ${scratch}`);
}
