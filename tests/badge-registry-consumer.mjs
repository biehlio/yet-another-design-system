import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { cp, mkdtemp, readFile, rm, writeFile, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { chromium } from 'playwright-core';
import { serveInputArtifact } from './helpers/input-static-server.mjs';
import { choosePlaygroundOption } from './helpers/playground-choice.mjs';
import { verifyStaticBadge, verifyBadgeTheme, verifyBadgeContent, verifyBadgeLink } from './helpers/badge-contract.mjs';

const run = promisify(execFile);
const scratch = await mkdtemp(join(tmpdir(), 'yads-badge-consumer-'));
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
  await cp(new URL('./fixtures/badge-registry/', import.meta.url), consumer, { recursive: true });
  browser = await chromium.launch({ channel: 'chrome' });
  const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'], reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto(`${docs.url}/badge/`);
  const imports = [];
  const examples = [];
  async function copySection(id, filename) {
    await page.locator(`#${id}`).getByRole('button', { name: 'Copy sample' }).click();
    const source = await page.evaluate(() => navigator.clipboard.readText());
    assert.match(source, /from "@\/components\/ui\/yads-badge"/);
    assert.doesNotMatch(source, /className="(?:flex|grid|gap-|space-)/, 'Clipboard examples carry independent layouts');
    await writeFile(join(consumer, 'src', `${filename}.tsx`), source);
    const name = `Example${imports.length}`;
    imports.push(`import ${name} from './${filename}';`);
    examples.push(`<section aria-label="${filename}"><${name} /></section>`);
  }
  for (const suffix of ['playground', 'variants', 'content', 'link', 'customization']) await copySection(`badge-${suffix}`, `badge-${suffix}`);
  const playground = page.locator('#badge-playground');
  for (const variant of ['default', 'secondary', 'destructive', 'outline']) {
    await choosePlaygroundOption(playground, 'Variant', variant);
    for (const icon of [false, true]) {
      await playground.getByRole('checkbox', { name: 'Decorative icon' }).setChecked(icon);
      await copySection('badge-playground', `state-${variant}-${icon}`);
    }
  }
  const escaped = 'Review "quoted" <draft> \\ path {expression}';
  await playground.getByRole('textbox', { name: 'Label' }).fill(escaped);
  await copySection('badge-playground', 'escaped-label');
  await cp(join(consumer, 'src/badge-contract.tsx.template'), join(consumer, 'src/badge-contract.tsx'));
  await rm(join(consumer, 'src/badge-contract.tsx.template'));
  await writeFile(join(consumer, 'src/main.tsx'), `import { createRoot } from 'react-dom/client';
import BadgeContract from './badge-contract';
${imports.join('\n')}
import './styles.css';
createRoot(document.getElementById('root')!, { onCaughtError(error) {
  if (!(error instanceof Error) || error.message !== 'Badge asChild requires one direct native <a> child.') throw error;
} }).render(<main><BadgeContract />${examples.join('\n')}</main>);
`);
  const payload = join(scratch, 'registry');
  await command('pnpm', ['exec', 'shadcn', 'build', '--output', payload], process.cwd());
  const item = JSON.parse(await readFile(join(payload, 'badge.json'), 'utf8'));
  assert.deepEqual(item.files.map(file => file.target), ['@ui/yads-badge.tsx', '@ui/badge.module.css']);
  assert.deepEqual(item.dependencies, ['@radix-ui/react-slot@1.5.0', '@fontsource-variable/jetbrains-mono@5.3.0']);
  registry = await serveInputArtifact(payload);
  await command('pnpm', ['install', '--ignore-scripts'], consumer);
  const shadcn = join(process.cwd(), 'node_modules/.bin/shadcn');
  await command(shadcn, ['add', `${registry.url}/badge.json`, '--yes', '--cwd', consumer], consumer);
  assert.deepEqual((await readdir(join(consumer, 'src/components/ui'))).sort(), ['badge.module.css', 'yads-badge.tsx']);
  const pkg = JSON.parse(await readFile(join(consumer, 'package.json'), 'utf8'));
  assert.deepEqual(Object.keys(pkg.dependencies).sort(), ['@fontsource-variable/jetbrains-mono', '@radix-ui/react-slot', 'react', 'react-dom']);
  assert.equal(pkg.dependencies['@radix-ui/react-slot'], '1.5.0');
  assert.equal(pkg.dependencies['@fontsource-variable/jetbrains-mono'], '5.3.0');
  assert.ok(!pkg.devDependencies.tailwindcss);
  assert.doesNotMatch(await readFile(join(consumer, 'src/styles.css'), 'utf8'), /@import|@tailwind/);
  await command('pnpm', ['exec', 'tsc', '--noEmit'], consumer);
  await command('pnpm', ['exec', 'vite', 'build'], consumer);
  preview = await serveInputArtifact(join(consumer, 'dist'));
  console.log(`Badge installed consumer: ${preview.url}`);
  const app = await context.newPage();
  await app.route('**/favicon.ico', route => route.fulfill({ status: 204 }));
  const errors = [];
  app.on('pageerror', error => errors.push(error.message));
  app.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await app.goto(preview.url);
  const contract = app.getByRole('region', { name: 'Badge contract', exact: true });
  const native = contract.getByText('Native badge', { exact: true });
  await verifyStaticBadge(native);
  assert.equal(await native.getAttribute('title'), 'Native attributes');
  assert.equal(await native.getAttribute('id'), 'native-badge');
  assert.ok((await native.getAttribute('class')).includes('nativeBadge'));
  assert.equal(await native.evaluate(el => getComputedStyle(el).padding), '6px');
  await contract.getByRole('button', { name: 'Inspect forwarded ref' }).click();
  assert.equal(await contract.locator('[data-events]').innerText(), 'ref:SPAN:root');
  await native.dispatchEvent('pointerdown');
  assert.equal(await contract.locator('[data-events]').innerText(), 'pointer');
  await native.click();
  assert.equal(await contract.locator('[data-events]').innerText(), 'clicked');
  assert.equal(await contract.getByText('Callback badge', { exact: true }).getAttribute('data-callback-ref'), 'SPAN');
  assert.equal(await contract.getByRole('link', { name: 'Callback link' }).getAttribute('data-callback-ref'), 'A');
  await contract.getByRole('button', { name: 'Toggle callback ref' }).click();
  assert.equal(await contract.locator('[data-events]').innerText(), 'callback-cleanup');
  await contract.getByRole('button', { name: 'Inspect forwarded ref' }).focus();
  await app.keyboard.press('Tab');
  assert.ok(await contract.getByRole('button', { name: 'Toggle callback ref' }).evaluate(el => el === document.activeElement), 'Static badges skipped by Tab');
  assert.deepEqual(await contract.locator('form').evaluate(el => [...new FormData(el)]), [], 'Badge creates no form input');
  for (const name of ['button', 'fragment', 'text', 'siblings', 'custom component']) await contract.getByText(`Rejected ${name}`, { exact: true }).waitFor();
  const link = contract.getByRole('link', { name: 'Composed link' });
  await app.keyboard.press('Tab');
  assert.ok(await link.evaluate(el => el === document.activeElement), 'Native link follows the preceding button in Tab order');
  assert.equal(await link.getAttribute('title'), 'Child title');
  assert.equal(await link.getAttribute('target'), '_self');
  assert.equal(await link.getAttribute('rel'), 'author');
  assert.ok((await link.getAttribute('class')).includes('parentBadge'));
  assert.ok((await link.getAttribute('class')).includes('childBadge'));
  assert.equal(await link.evaluate(el => getComputedStyle(el).padding), '7px');
  assert.equal(await link.evaluate(el => getComputedStyle(el).borderTopWidth), '2px');
  await contract.getByRole('button', { name: 'Focus link ref' }).click();
  assert.equal(await contract.locator('[data-events]').innerText(), 'link:A:true:#contract-destination');
  assert.ok(await link.evaluate(el => el === document.activeElement));
  await app.keyboard.press('Enter');
  assert.equal(await contract.locator('[data-events]').innerText(), 'child|parent:true:A');
  assert.equal(new URL(app.url()).hash, '', 'Child preventDefault stops native navigation, not parent handler');
  await verifyBadgeContent(app.getByRole('region', { name: 'badge-content', exact: true }));
  await verifyBadgeLink(app, app.getByRole('region', { name: 'badge-link', exact: true }));
  assert.equal(await app.getByRole('region', { name: 'escaped-label', exact: true }).locator('span').innerText(), escaped);
  for (const theme of ['light', 'dark']) {
    await app.evaluate(value => document.documentElement.className = value, theme);
    await verifyBadgeTheme(native, theme);
    for (const [name, expected] of [['Scoped dark', 'dark'], ['Nested light', 'light'], ['Nested dark', 'dark'], ['Self dark', 'dark']]) await verifyBadgeTheme(contract.getByText(name, { exact: true }), expected);
    for (const liveTheme of ['dark', 'light', 'dark']) {
      await contract.locator('[data-live-theme]').evaluate((el, value) => el.className = value, liveTheme);
      await verifyBadgeTheme(contract.getByText('Live boundary', { exact: true }), liveTheme);
    }
    for (const variant of ['default', 'secondary', 'destructive', 'outline']) for (const icon of [false, true]) {
      const badge = app.getByRole('region', { name: `state-${variant}-${icon}`, exact: true }).locator('span');
      await verifyBadgeTheme(badge, theme, variant);
      assert.equal(await badge.locator('svg').count(), icon ? 1 : 0);
    }
    await app.evaluate(() => document.fonts.ready);
    assert.ok(await app.evaluate(() => document.fonts.check('12px "JetBrains Mono Variable"')));
    assert.match(await native.evaluate(el => getComputedStyle(el).fontFamily), /JetBrains Mono Variable/);
    const custom = app.getByRole('region', { name: 'badge-customization', exact: true }).locator('.categoryBadge');
    assert.equal(await custom.evaluate(el => getComputedStyle(el).padding), '4px 12px');
    assert.equal(await custom.evaluate(el => getComputedStyle(el).borderTopWidth), '2px');
    await native.evaluate(el => el.style.setProperty('--background', '300 100% 50%'));
    await verifyBadgeTheme(native, theme);
    for (const width of [1440, 390, 320]) {
      await app.setViewportSize({ width, height: 900 });
      assert.ok(await app.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${theme}/${width} fits`);
      const unbroken = contract.getByText('UnbrokenLabel'.repeat(10), { exact: true });
      assert.ok(await unbroken.evaluate(el => el.scrollWidth <= el.clientWidth), 'Unbroken icon label fits');
      await app.screenshot({ path: `/tmp/yads-badge-consumer-${theme}-${width}.png`, fullPage: true });
    }
  }
  await app.emulateMedia({ forcedColors: 'active' });
  await link.focus();
  assert.equal(await link.evaluate(el => getComputedStyle(el).outlineStyle), 'solid');
  assert.notEqual(await native.evaluate(el => getComputedStyle(el).borderTopColor), 'rgba(0, 0, 0, 0)');
  assert.deepEqual(errors, []);
  passed = true;
  console.log('Passed actual five clipboard modules, all eight variant/icon configurations and escaped label → real shadcn@4.23.1 add → isolated two-file dependency closure → fresh tsc (including expected errors)/Vite build without Tailwind/reset/site CSS/provider. Verified native/anchor/callback-cleanup refs, props/events/Slot precedence, invalid composition guards, static/Tab/form semantics, accessible content, link keyboard/focus, nearest nested/live/self themes, font/customization/wrapping/forced colors and light/dark 1440/390/320px layouts. Unpublished GitHub delivery is not verified.');
} finally {
  await browser?.close();
  await docs.close();
  await registry?.close();
  await preview?.close();
  if (passed && !process.env.YADS_KEEP_CONSUMER) await rm(scratch, { recursive: true, force: true });
  else console.log(`Badge consumer retained: ${scratch}`);
}
