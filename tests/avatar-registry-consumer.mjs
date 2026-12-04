import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { cp, mkdtemp, readFile, rm, writeFile, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { chromium } from 'playwright-core';
import { serveInputArtifact } from './helpers/input-static-server.mjs';
import { choosePlaygroundOption } from './helpers/playground-choice.mjs';
import { verifyAvatar, verifyAvatarLifecycle, verifyAvatarDelay } from './helpers/avatar-contract.mjs';

const run = promisify(execFile);
const scratch = await mkdtemp(join(tmpdir(), 'yads-avatar-consumer-'));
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
  await cp(new URL('./fixtures/avatar-registry/', import.meta.url), consumer, { recursive: true });
  browser = await chromium.launch({ channel: 'chrome' });
  const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'], reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto(`${docs.url}/avatar/`);
  const imports = [];
  const examples = [];
  async function copySection(id, filename) {
    await page.locator(`#${id}`).getByRole('button', { name: 'Copy sample' }).click();
    const source = await page.evaluate(() => navigator.clipboard.readText());
    assert.match(source, /from "@\/components\/ui\/yads-avatar"/);
    assert.doesNotMatch(source, /className="(?:flex|grid|gap-|space-)/, 'Clipboard examples carry independent layouts');
    await writeFile(join(consumer, 'src', `${filename}.tsx`), source);
    const name = `Example${imports.length}`;
    imports.push(`import ${name} from './${filename}';`);
    examples.push(`<section aria-label="${filename}"><${name} /></section>`);
  }
  for (const suffix of ['playground', 'composition', 'customization']) await copySection(`avatar-${suffix}`, `avatar-${suffix}`);
  const playground = page.locator('#avatar-playground');
  for (const [button, name] of [['Use broken image', 'error'], ['Remove image', 'missing']]) {
    await playground.getByRole('button', { name: button, exact: true }).click();
    await copySection('avatar-playground', `state-${name}`);
  }
  await choosePlaygroundOption(playground, 'Fallback delay', '600');
  await copySection('avatar-playground', 'state-delayed');
  await choosePlaygroundOption(playground, 'Identity', 'decorative');
  await copySection('avatar-playground', 'state-decorative');
  await playground.getByRole('textbox', { name: 'Image source' }).fill('data:image/svg+xml,<svg title="quote & <tag> \\ newline\n"/>');
  await copySection('avatar-playground', 'state-escaped');
  await cp(join(consumer, 'src/avatar-contract.tsx.template'), join(consumer, 'src/avatar-contract.tsx'));
  await rm(join(consumer, 'src/avatar-contract.tsx.template'));
  await writeFile(join(consumer, 'src/main.tsx'), `import { createRoot } from 'react-dom/client';
import AvatarContract from './avatar-contract';
${imports.join('\n')}
import './styles.css';
createRoot(document.getElementById('root')!).render(<main><AvatarContract />${examples.join('\n')}</main>);
`);
  const payload = join(scratch, 'registry');
  await command('pnpm', ['exec', 'shadcn', 'build', '--output', payload], process.cwd());
  const item = JSON.parse(await readFile(join(payload, 'avatar.json'), 'utf8'));
  assert.deepEqual(item.files.map(file => file.target), ['@ui/yads-avatar.tsx', '@ui/avatar.module.css']);
  assert.deepEqual(item.dependencies, ['@radix-ui/react-avatar@1.3.1', '@fontsource-variable/jetbrains-mono@5.3.0']);
  registry = await serveInputArtifact(payload);
  await command('pnpm', ['install', '--ignore-scripts'], consumer);
  const shadcn = join(process.cwd(), 'node_modules/.bin/shadcn');
  await command(shadcn, ['add', `${registry.url}/avatar.json`, '--yes', '--cwd', consumer], consumer);
  assert.deepEqual((await readdir(join(consumer, 'src/components/ui'))).sort(), ['avatar.module.css', 'yads-avatar.tsx']);
  const pkg = JSON.parse(await readFile(join(consumer, 'package.json'), 'utf8'));
  assert.deepEqual(Object.keys(pkg.dependencies).sort(), ['@fontsource-variable/jetbrains-mono', '@radix-ui/react-avatar', 'react', 'react-dom']);
  assert.ok(!pkg.devDependencies.tailwindcss);
  assert.doesNotMatch(await readFile(join(consumer, 'src/styles.css'), 'utf8'), /@import|@tailwind/);
  await command('pnpm', ['exec', 'tsc', '--noEmit'], consumer);
  await command('pnpm', ['exec', 'vite', 'build'], consumer);
  preview = await serveInputArtifact(join(consumer, 'dist'));
  console.log(`Avatar installed consumer: ${preview.url}`);
  const app = await context.newPage();
  await app.route('**/favicon.ico', route => route.fulfill({ status: 204 }));
  const errors = [];
  app.on('pageerror', error => errors.push(error.message));
  app.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await app.goto(preview.url);
  const contract = app.getByRole('region', { name: 'Avatar contract', exact: true });
  const native = contract.locator('[data-contract="root"]');
  await native.locator('img').waitFor();
  await verifyAvatar(native, { size: 64 });
  assert.equal(await native.getAttribute('title'), 'Contributor');
  assert.equal(await native.getAttribute('id'), 'native-avatar');
  assert.ok((await native.getAttribute('class')).includes('nativeAvatar'));
  const image = native.locator('img');
  assert.equal(await image.getAttribute('crossorigin'), 'anonymous');
  assert.equal(await image.getAttribute('referrerpolicy'), 'no-referrer');
  assert.equal(await image.getAttribute('decoding'), 'async');
  assert.equal(await image.getAttribute('draggable'), 'false');
  assert.equal(await contract.locator('[data-events]').innerText(), 'image-load', 'Native image event forwards');
  await contract.getByRole('button', { name: 'Inspect forwarded refs' }).click();
  assert.equal(await contract.locator('[data-events]').innerText(), 'ref:SPAN:IMG:-');
  await native.click();
  assert.equal(await contract.locator('[data-events]').innerText(), 'clicked');
  await native.dispatchEvent('pointerdown');
  assert.equal(await contract.locator('[data-events]').innerText(), 'pointer');
  await contract.getByRole('button', { name: 'Remove source' }).click();
  await native.locator('[data-contract="fallback"]').waitFor();
  await contract.getByRole('button', { name: 'Inspect forwarded refs' }).click();
  assert.equal(await contract.locator('[data-events]').innerText(), 'ref:SPAN:-:SPAN');
  assert.equal(await native.getByRole('img', { name: 'Alex Morgan', exact: true }).count(), 1);
  await contract.getByRole('button', { name: 'Restore source' }).click();
  await native.locator('img').waitFor();
  await contract.getByRole('button', { name: 'Inspect forwarded refs' }).click();
  assert.equal(await contract.locator('[data-events]').innerText(), 'ref:SPAN:IMG:-');
  assert.equal(await contract.locator('[data-callback]').getAttribute('data-callback-ref'), 'SPAN');
  await contract.getByRole('button', { name: 'Toggle callback ref' }).click();
  assert.equal(await contract.locator('[data-events]').innerText(), 'callback-cleanup');
  await contract.getByRole('button', { name: 'Inspect forwarded refs' }).focus();
  await app.keyboard.press('Tab');
  assert.ok(await contract.getByRole('button', { name: 'Remove source' }).evaluate(el => el === document.activeElement), 'Avatar is not a Tab stop');
  const control = contract.getByRole('button', { name: 'Open Alex Morgan profile' });
  await control.focus();
  assert.equal(await control.getByRole('img').count(), 0);
  assert.equal(await contract.locator('[data-as-child]').evaluate(el => el.tagName), 'DIV');
  const copied = app.getByRole('region', { name: 'avatar-playground', exact: true });
  const delayed = app.getByRole('region', { name: 'state-delayed', exact: true });
  for (const state of ['error', 'missing']) {
    const scope = app.getByRole('region', { name: `state-${state}`, exact: true });
    await scope.locator('[data-image-status]').filter({ hasText: 'error' }).waitFor();
    assert.equal(await scope.getByRole('img', { name: 'Alex Morgan', exact: true }).innerText(), 'AM');
    await scope.getByRole('button', { name: 'Use portrait' }).click();
    await scope.locator('[data-image-status]').filter({ hasText: 'loaded' }).waitFor();
  }
  assert.equal(await app.getByRole('region', { name: 'state-decorative', exact: true }).getByRole('img').count(), 0);
  const composition = app.getByRole('region', { name: 'avatar-composition', exact: true });
  assert.equal(await composition.getByRole('img').count(), 0);
  assert.equal(await composition.locator('img').getAttribute('alt'), '');
  const custom = app.getByRole('region', { name: 'avatar-customization', exact: true }).locator('.contributorAvatar');
  assert.equal(await custom.locator('img').evaluate(el => getComputedStyle(el).objectPosition), '50% 0%');
  for (const theme of ['light', 'dark']) {
    await app.evaluate(value => document.documentElement.className = value, theme);
    await verifyAvatar(native, { size: 64, theme });
    await verifyAvatar(custom, { size: 72, theme });
    for (const [probe, expected] of [['outer-dark', 'dark'], ['inner-light', 'light'], ['inner-dark', 'dark'], ['attribute-light', 'light'], ['attribute-dark', 'dark'], ['root-dark', 'dark']]) {
      await verifyAvatar(contract.locator(`[data-theme-probe="${probe}"]`), { theme: expected });
    }
    const live = contract.locator('[data-theme-probe="live"]');
    await verifyAvatar(live);
    await contract.getByRole('button', { name: 'Toggle nested theme' }).click();
    await verifyAvatar(live, { theme: 'dark' });
    await contract.getByRole('button', { name: 'Toggle nested theme' }).click();
    await verifyAvatar(live);
    await live.evaluate(el => el.style.setProperty('--background', '300 100% 50%'));
    await verifyAvatar(live);
    for (const width of [1440, 390, 320]) {
      await app.setViewportSize({ width, height: 900 });
      assert.ok(await app.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${theme}/${width} fits`);
      if (width !== 390) {
        const prefix = `/tmp/yads-avatar-consumer-lifecycle-${theme}-${width}`;
        await verifyAvatarLifecycle(copied, app, prefix);
        await verifyAvatarDelay(delayed, app, prefix);
      }
      await app.screenshot({ path: `/tmp/yads-avatar-consumer-${theme}-${width}.png`, fullPage: true });
    }
  }
  assert.equal(await app.evaluate(() => document.fonts.check('14px "JetBrains Mono Variable"')), true);
  assert.deepEqual(errors, []);
  passed = true;
  console.log('Passed actual clipboard modules (all three frames, error/missing/delay/decorative and escaped source) → real shadcn@4.23.1 add → isolated two-file dependency closure → fresh tsc/type errors and Vite build without Tailwind/reset/site CSS/provider. Verified refs/cleanup/native props/events, source lifecycle/delay/stale recovery, names/decorative identity, sizing/cropping, font, nested/conflicting/live themes and light/dark 1440/390/320px layouts. Public unpublished delivery not verified.');
} finally {
  await browser?.close();
  await docs.close();
  await registry?.close();
  await preview?.close();
  if (passed && !process.env.YADS_KEEP_CONSUMER) await rm(scratch, { recursive: true, force: true });
  else console.log(`Avatar consumer retained: ${scratch}`);
}
