import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { cp, mkdtemp, readFile, rm, writeFile, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { chromium } from 'playwright-core';
import { serveInputArtifact } from './helpers/input-static-server.mjs';
import { choosePlaygroundOption } from './helpers/playground-choice.mjs';
import { verifySeparator, verifyComposition } from './helpers/separator-contract.mjs';

const run = promisify(execFile);
const scratch = await mkdtemp(join(tmpdir(), 'yads-separator-consumer-'));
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
  await cp(new URL('./fixtures/separator-registry/', import.meta.url), consumer, { recursive: true });
  browser = await chromium.launch({ channel: 'chrome' });
  const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'], reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto(`${docs.url}/separator/`);
  const imports = [];
  const examples = [];
  async function copySection(id, filename) {
    await page.locator(`#${id}`).getByRole('button', { name: 'Copy sample' }).click();
    const source = await page.evaluate(() => navigator.clipboard.readText());
    assert.match(source, /from "@\/components\/ui\/yads-separator"/);
    assert.doesNotMatch(source, /className="(?:flex|grid|gap-|space-)/, 'Clipboard examples carry independent layouts');
    await writeFile(join(consumer, 'src', `${filename}.tsx`), source);
    const name = `Example${imports.length}`;
    imports.push(`import ${name} from './${filename}';`);
    examples.push(`<section aria-label="${filename}"><${name} /></section>`);
  }
  for (const suffix of ['playground', 'composition', 'customization']) await copySection(`separator-${suffix}`, `separator-${suffix}`);
  const playground = page.locator('#separator-playground');
  for (const orientation of ['horizontal', 'vertical']) for (const meaning of ['decorative', 'semantic']) {
    await choosePlaygroundOption(playground, 'Orientation', orientation);
    await choosePlaygroundOption(playground, 'Meaning', meaning);
    await copySection('separator-playground', `state-${orientation}-${meaning}`);
  }
  await cp(join(consumer, 'src/separator-contract.tsx.template'), join(consumer, 'src/separator-contract.tsx'));
  await rm(join(consumer, 'src/separator-contract.tsx.template'));
  await writeFile(join(consumer, 'src/main.tsx'), `import { createRoot } from 'react-dom/client';
import SeparatorContract from './separator-contract';
${imports.join('\n')}
import './styles.css';
createRoot(document.getElementById('root')!).render(<main><SeparatorContract />${examples.join('\n')}</main>);
`);
  const payload = join(scratch, 'registry');
  await command('pnpm', ['exec', 'shadcn', 'build', '--output', payload], process.cwd());
  const item = JSON.parse(await readFile(join(payload, 'separator.json'), 'utf8'));
  assert.deepEqual(item.files.map(file => file.target), ['@ui/yads-separator.tsx', '@ui/separator.module.css']);
  assert.deepEqual(item.dependencies, ['@radix-ui/react-separator@1.2.0']);
  registry = await serveInputArtifact(payload);
  await command('pnpm', ['install', '--ignore-scripts'], consumer);
  const shadcn = join(process.cwd(), 'node_modules/.bin/shadcn');
  await command(shadcn, ['add', `${registry.url}/separator.json`, '--yes', '--cwd', consumer], consumer);
  assert.deepEqual((await readdir(join(consumer, 'src/components/ui'))).sort(), ['separator.module.css', 'yads-separator.tsx']);
  const pkg = JSON.parse(await readFile(join(consumer, 'package.json'), 'utf8'));
  assert.deepEqual(Object.keys(pkg.dependencies).sort(), ['@radix-ui/react-separator', 'react', 'react-dom']);
  assert.equal(pkg.dependencies['@radix-ui/react-separator'], '1.2.0');
  assert.ok(!pkg.devDependencies.tailwindcss);
  assert.doesNotMatch(await readFile(join(consumer, 'src/styles.css'), 'utf8'), /@import|@tailwind/);
  await command('pnpm', ['exec', 'tsc', '--noEmit'], consumer);
  await command('pnpm', ['exec', 'vite', 'build'], consumer);
  preview = await serveInputArtifact(join(consumer, 'dist'));
  console.log(`Separator installed consumer: ${preview.url}`);
  const app = await context.newPage();
  await app.route('**/favicon.ico', route => route.fulfill({ status: 204 }));
  const errors = [];
  app.on('pageerror', error => errors.push(error.message));
  app.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await app.goto(preview.url);
  const contract = app.getByRole('region', { name: 'Separator contract', exact: true });
  const native = contract.locator('[data-contract="root"]');
  await verifySeparator(native, { width: 120, theme: 'light' });
  assert.equal(await native.getAttribute('title'), 'Section boundary');
  assert.equal(await native.getAttribute('id'), 'native-line');
  assert.equal(await native.getAttribute('aria-label'), 'Content boundary');
  assert.ok((await native.getAttribute('class')).includes('nativeSeparator'));
  await contract.getByRole('button', { name: 'Inspect forwarded ref' }).click();
  assert.equal(await contract.locator('[data-events]').innerText(), 'ref:DIV:root');
  await native.dispatchEvent('pointerdown');
  assert.equal(await contract.locator('[data-events]').innerText(), 'pointer');
  await native.click();
  assert.equal(await contract.locator('[data-events]').innerText(), 'clicked');
  await native.evaluate(el => el.focus());
  assert.equal(await native.evaluate(el => el === document.activeElement), false);
  assert.equal(await contract.locator('[data-callback]').getAttribute('data-callback-ref'), 'DIV');
  await contract.getByRole('button', { name: 'Toggle callback ref' }).click();
  assert.equal(await contract.locator('[data-events]').innerText(), 'callback-cleanup');
  await contract.getByRole('button', { name: 'Inspect forwarded ref' }).focus();
  await app.keyboard.press('Tab');
  assert.ok(await contract.getByRole('button', { name: 'Toggle callback ref' }).evaluate(el => el === document.activeElement), 'Separator skipped by Tab');
  await verifySeparator(contract.locator('[data-semantic="horizontal"]'), { decorative: false });
  await verifySeparator(contract.locator('[data-semantic="vertical"]'), { orientation: 'vertical', decorative: false, height: 80 });
  await verifySeparator(contract.locator('[data-unsized]'), { orientation: 'vertical', height: 0 });
  await verifySeparator(contract.locator('[data-sized]'), { orientation: 'vertical', height: 36 });
  await verifySeparator(contract.locator('[data-as-child]'), { decorative: false });
  assert.equal(await contract.locator('[data-as-child]').getAttribute('title'), 'Composed boundary');
  const copied = app.getByRole('region', { name: 'separator-playground', exact: true });
  await verifySeparator(copied.locator('[data-orientation]'));
  for (const orientation of ['horizontal', 'vertical']) for (const meaning of ['decorative', 'semantic']) {
    const state = app.getByRole('region', { name: `state-${orientation}-${meaning}`, exact: true });
    await verifySeparator(state.locator('[data-orientation]'), { orientation, decorative: meaning === 'decorative', ...(orientation === 'vertical' ? { height: 96 } : {}) });
  }
  const custom = app.getByRole('region', { name: 'separator-customization', exact: true }).locator('[data-orientation]');
  await verifySeparator(custom, { decorative: false, height: 3 });
  const composition = app.getByRole('region', { name: 'separator-composition', exact: true });
  for (const theme of ['light', 'dark']) {
    await app.evaluate(value => document.documentElement.className = value, theme);
    await verifySeparator(native, { theme });
    for (const [probe, expected] of [['outer-dark', 'dark'], ['inner-light', 'light'], ['inner-dark', 'dark'], ['attribute-light', 'light'], ['attribute-dark', 'dark']]) {
      await verifySeparator(contract.locator(`[data-theme-probe="${probe}"]`), { theme: expected });
    }
    const live = contract.locator('[data-theme-probe="live"]');
    await verifySeparator(live, { theme: 'light' });
    await contract.getByRole('button', { name: 'Toggle nested theme' }).click();
    await verifySeparator(live, { theme: 'dark' });
    await contract.getByRole('button', { name: 'Toggle nested theme' }).click();
    await verifySeparator(live, { theme: 'light' });
    await native.evaluate(el => el.style.setProperty('--background', '300 100% 50%'));
    await verifySeparator(native, { theme });
    for (const width of [1440, 390, 320]) {
      await app.setViewportSize({ width, height: 900 });
      assert.ok(await app.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${theme}/${width} fits`);
      await verifyComposition(composition, theme);
      const available = await custom.evaluate(el => el.parentElement.getBoundingClientRect().width);
      await verifySeparator(custom, { decorative: false, width: available * .75, height: 3, theme });
      await app.screenshot({ path: `/tmp/yads-separator-consumer-${theme}-${width}.png`, fullPage: true });
    }
  }
  assert.deepEqual(errors, []);
  passed = true;
  console.log('Passed actual three clipboard modules/four playground states → real shadcn@4.23.1 add → isolated two-file Radix-only closure → fresh tsc (including expected type errors)/Vite without Tailwind/reset/font/site CSS/provider. Verified object/callback-cleanup refs, native attributes/events/asChild, skipped focus/Tab, decorative/semantic roles/orientation, parent/own sizing, nested/live themes, customization and light/dark 1440/390/320px. Unpublished GitHub delivery not verified.');
} finally {
  await browser?.close();
  await docs.close();
  await registry?.close();
  await preview?.close();
  if (passed && !process.env.YADS_KEEP_CONSUMER) await rm(scratch, { recursive: true, force: true });
  else console.log(`Separator consumer retained: ${scratch}`);
}
