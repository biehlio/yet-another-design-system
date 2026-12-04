import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { cp, mkdtemp, readFile, rm, writeFile, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { chromium } from 'playwright-core';
import { serveInputArtifact } from './helpers/input-static-server.mjs';
import { choosePlaygroundOption } from './helpers/playground-choice.mjs';
import { verifySkeleton, verifyLoadingExample } from './helpers/skeleton-contract.mjs';

const run = promisify(execFile);
const scratch = await mkdtemp(join(tmpdir(), 'yads-skeleton-consumer-'));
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
  await cp(new URL('./fixtures/skeleton-registry/', import.meta.url), consumer, { recursive: true });
  browser = await chromium.launch({ channel: 'chrome' });
  const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'], reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto(`${docs.url}/skeleton/`);
  const imports = [];
  const examples = [];
  async function copySection(id, filename) {
    await page.locator(`#${id}`).getByRole('button', { name: 'Copy sample' }).click();
    const source = await page.evaluate(() => navigator.clipboard.readText());
    assert.match(source, /from "@\/components\/ui\/yads-skeleton"/);
    assert.doesNotMatch(source, /className="(?:flex|grid|gap-|space-)/, 'Clipboard examples carry independent layouts');
    await writeFile(join(consumer, 'src', `${filename}.tsx`), source);
    const name = `Example${imports.length}`;
    imports.push(`import ${name} from './${filename}';`);
    examples.push(`<section aria-label="${filename}"><${name} /></section>`);
  }
  for (const suffix of ['playground', 'composition', 'customization']) await copySection(`skeleton-${suffix}`, `skeleton-${suffix}`);
  const playground = page.locator('#skeleton-playground');
  for (const state of ['ready', 'loading']) {
    await choosePlaygroundOption(playground, 'Preview state', state);
    await copySection('skeleton-playground', `state-${state}`);
  }
  await cp(join(consumer, 'src/skeleton-contract.tsx.template'), join(consumer, 'src/skeleton-contract.tsx'));
  await rm(join(consumer, 'src/skeleton-contract.tsx.template'));
  await writeFile(join(consumer, 'src/main.tsx'), `import { createRoot } from 'react-dom/client';
import SkeletonContract from './skeleton-contract';
${imports.join('\n')}
import './styles.css';
createRoot(document.getElementById('root')!).render(<main><SkeletonContract />${examples.join('\n')}</main>);
`);
  const payload = join(scratch, 'registry');
  await command('pnpm', ['exec', 'shadcn', 'build', '--output', payload], process.cwd());
  const item = JSON.parse(await readFile(join(payload, 'skeleton.json'), 'utf8'));
  assert.deepEqual(item.files.map(file => file.target), ['@ui/yads-skeleton.tsx', '@ui/skeleton.module.css']);
  assert.deepEqual(item.dependencies, []);
  registry = await serveInputArtifact(payload);
  await command('pnpm', ['install', '--ignore-scripts'], consumer);
  const shadcn = join(process.cwd(), 'node_modules/.bin/shadcn');
  await command(shadcn, ['add', `${registry.url}/skeleton.json`, '--yes', '--cwd', consumer], consumer);
  assert.deepEqual((await readdir(join(consumer, 'src/components/ui'))).sort(), ['skeleton.module.css', 'yads-skeleton.tsx']);
  const pkg = JSON.parse(await readFile(join(consumer, 'package.json'), 'utf8'));
  assert.deepEqual(Object.keys(pkg.dependencies).sort(), ['react', 'react-dom']);
  assert.ok(!pkg.devDependencies.tailwindcss);
  assert.doesNotMatch(await readFile(join(consumer, 'src/styles.css'), 'utf8'), /@import|@tailwind/);
  await command('pnpm', ['exec', 'tsc', '--noEmit'], consumer);
  await command('pnpm', ['exec', 'vite', 'build'], consumer);
  preview = await serveInputArtifact(join(consumer, 'dist'));
  console.log(`Skeleton installed consumer: ${preview.url}`);
  const app = await context.newPage();
  await app.route('**/favicon.ico', route => route.fulfill({ status: 204 }));
  const errors = [];
  app.on('pageerror', error => errors.push(error.message));
  app.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await app.goto(preview.url);
  const contract = app.getByRole('region', { name: 'Skeleton contract', exact: true });
  const native = contract.locator('[data-contract="root"]');
  await verifySkeleton(native, { width: 120, height: 24, theme: 'light' });
  assert.equal(await native.getAttribute('title'), 'Decorative shape');
  assert.equal(await native.getAttribute('id'), 'native-shape');
  assert.ok((await native.getAttribute('class')).includes('nativeSkeleton'));
  await contract.getByRole('button', { name: 'Inspect forwarded ref' }).click();
  assert.equal(await contract.locator('[data-events]').innerText(), 'ref:DIV:root');
  // Synthetic native events forward, but inert blocks real pointer/focus interaction.
  await native.dispatchEvent('pointerdown');
  assert.equal(await contract.locator('[data-events]').innerText(), 'pointer');
  await native.dispatchEvent('click');
  assert.equal(await contract.locator('[data-events]').innerText(), 'clicked');
  await native.evaluate(el => el.focus());
  assert.equal(await native.evaluate(el => el === document.activeElement), false);
  await contract.getByRole('button', { name: 'Inspect forwarded ref' }).click();
  const box = await native.boundingBox();
  await app.mouse.click(box.x + 10, box.y + 10);
  assert.equal(await contract.locator('[data-events]').innerText(), 'ref:DIV:root');
  assert.equal(await contract.locator('[data-callback]').getAttribute('data-callback-ref'), 'DIV');
  await contract.getByRole('button', { name: 'Toggle callback ref' }).click();
  assert.equal(await contract.locator('[data-events]').innerText(), 'callback-cleanup');
  await contract.getByRole('button', { name: 'Inspect forwarded ref' }).focus();
  await app.keyboard.press('Tab');
  assert.ok(await contract.getByRole('button', { name: 'Toggle callback ref' }).evaluate(el => el === document.activeElement), 'Skeleton skipped by Tab');
  assert.deepEqual(await contract.locator('form').evaluate(el => [...new FormData(el)]), []);
  assert.equal(await contract.locator('[data-unsized]').evaluate(el => getComputedStyle(el).height), '0px');
  const copied = app.getByRole('region', { name: 'skeleton-playground', exact: true });
  await verifyLoadingExample(copied, app);
  const ready = app.getByRole('region', { name: 'state-ready', exact: true });
  assert.equal(await ready.getByRole('region', { name: 'Contributor profile' }).getAttribute('aria-busy'), 'false');
  await ready.getByRole('button', { name: 'Show placeholders' }).click();
  await verifyLoadingExample(ready, app);
  await verifyLoadingExample(app.getByRole('region', { name: 'state-loading', exact: true }), app);
  const custom = app.getByRole('region', { name: 'skeleton-customization', exact: true }).locator('[inert]').first();
  await verifySkeleton(custom, { height: 128 });
  const composition = app.getByRole('region', { name: 'skeleton-composition', exact: true });
  for (const theme of ['light', 'dark']) {
    await app.evaluate(value => document.documentElement.className = value, theme);
    await verifySkeleton(native, { theme });
    for (const [probe, expected] of [['outer-dark', 'dark'], ['inner-light', 'light'], ['inner-dark', 'dark'], ['attribute-light', 'light'], ['attribute-dark', 'dark']]) {
      await verifySkeleton(contract.locator(`[data-theme-probe="${probe}"]`), { theme: expected });
    }
    const live = contract.locator('[data-theme-probe="live"]');
    await verifySkeleton(live, { theme: 'light' });
    await contract.getByRole('button', { name: 'Toggle nested theme' }).click();
    await verifySkeleton(live, { theme: 'dark' });
    await contract.getByRole('button', { name: 'Toggle nested theme' }).click();
    await verifySkeleton(live, { theme: 'light' });
    await native.evaluate(el => el.style.setProperty('--background', '300 100% 50%'));
    await verifySkeleton(native, { theme });
    for (const width of [1440, 390, 320]) {
      await app.setViewportSize({ width, height: 900 });
      assert.ok(await app.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${theme}/${width} fits`);
      const shapes = composition.locator('[inert]');
      await verifySkeleton(shapes.nth(0), { width: 48, height: 48, theme });
      const barSpace = await shapes.nth(1).evaluate(el => el.parentElement.getBoundingClientRect().width);
      await verifySkeleton(shapes.nth(1), { width: Math.min(250, barSpace), height: 16, theme });
      await verifySkeleton(shapes.nth(2), { width: Math.min(200, barSpace * .8), height: 16, theme });
      assert.ok(await composition.evaluate(el => [...el.querySelectorAll('[inert]')].every(node => node.getBoundingClientRect().right <= el.getBoundingClientRect().right)));
      await app.screenshot({ path: `/tmp/yads-skeleton-consumer-${theme}-${width}.png`, fullPage: true });
    }
  }
  await app.emulateMedia({ reducedMotion: 'no-preference' });
  await verifySkeleton(native, { reduced: false });
  const start = await native.evaluate(el => getComputedStyle(el).opacity);
  await app.waitForTimeout(200);
  assert.notEqual(await native.evaluate(el => getComputedStyle(el).opacity), start);
  await verifySkeleton(custom);
  await app.emulateMedia({ reducedMotion: 'reduce' });
  await verifySkeleton(native);
  assert.deepEqual(errors, []);
  passed = true;
  console.log('Passed actual three clipboard modules and both playground states → real shadcn@4.23.1 add → independent two-file zero-dependency closure → fresh tsc (including expected type errors)/Vite without Tailwind/reset/font/site CSS/provider. Verified object/callback-cleanup refs, native props/synthetic events, inert pointer/focus/Tab/decorative/form semantics, loading replacement/region/status associations, nested/live themes, dimensions/customization, reduced motion and light/dark 1440/390/320px layouts. Unpublished GitHub delivery not verified.');
} finally {
  await browser?.close();
  await docs.close();
  await registry?.close();
  await preview?.close();
  if (passed && !process.env.YADS_KEEP_CONSUMER) await rm(scratch, { recursive: true, force: true });
  else console.log(`Skeleton consumer retained: ${scratch}`);
}
