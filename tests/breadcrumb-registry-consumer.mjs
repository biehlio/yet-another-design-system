import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { cp, mkdtemp, readFile, rm, writeFile, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { chromium } from 'playwright-core';
import { serveInputArtifact } from './helpers/input-static-server.mjs';
import { choosePlaygroundOption } from './helpers/playground-choice.mjs';
import { verifyBreadcrumb, verifyBreadcrumbTheme, verifyBreadcrumbKeyboard } from './helpers/breadcrumb-contract.mjs';

const run = promisify(execFile);
const scratch = await mkdtemp(join(tmpdir(), 'yads-breadcrumb-consumer-'));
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
  await cp(new URL('./fixtures/breadcrumb-registry/', import.meta.url), consumer, { recursive: true });
  browser = await chromium.launch({ channel: 'chrome' });
  const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'], reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto(`${docs.url}/breadcrumb/`);
  const imports = [];
  const examples = [];
  async function copySection(id, filename) {
    await page.locator(`#${id}`).getByRole('button', { name: 'Copy sample' }).click();
    const source = await page.evaluate(() => navigator.clipboard.readText());
    assert.match(source, /from "@\/components\/ui\/yads-breadcrumb"/);
    assert.doesNotMatch(source, /className="(?:flex|grid|gap-|space-)/, 'Clipboard examples carry independent layouts');
    await writeFile(join(consumer, 'src', `${filename}.tsx`), source);
    const name = `Example${imports.length}`;
    imports.push(`import ${name} from './${filename}';`);
    examples.push(`["${filename}", <section aria-label="${filename}"><${name} /></section>]`);
  }
  for (const suffix of ['playground', 'wrapping', 'ellipsis', 'customization']) await copySection(`breadcrumb-${suffix}`, `copied-${suffix}`);
  const playground = page.locator('#breadcrumb-playground');
  for (const [value, name] of [['›', 'chevron'], ['/', 'slash']]) {
    await choosePlaygroundOption(playground, 'Separator', value);
    await copySection('breadcrumb-playground', `state-${name}`);
  }
  const escaped = 'Review "quoted" <draft> \\ path {expression}';
  await playground.getByRole('textbox', { name: 'Current page' }).fill(escaped);
  await copySection('breadcrumb-playground', 'escaped-page');
  await cp(join(consumer, 'src/breadcrumb-contract.tsx.template'), join(consumer, 'src/breadcrumb-contract.tsx'));
  await rm(join(consumer, 'src/breadcrumb-contract.tsx.template'));
  const types = (await readFile('tests/breadcrumb-props.typecheck.tsx', 'utf8')).replace('../src/components/ui/breadcrumb', '@/components/ui/yads-breadcrumb');
  await writeFile(join(consumer, 'src/breadcrumb-props.typecheck.tsx'), types);
  await writeFile(join(consumer, 'src/main.tsx'), `import { createRoot } from 'react-dom/client';
import BreadcrumbContract from './breadcrumb-contract';
${imports.join('\n')}
import './styles.css';
const examples = new Map([${examples.join(',\n')}]);
const selected = new URLSearchParams(location.search).get('example') ?? '';
createRoot(document.getElementById('root')!).render(<main>{examples.get(selected) ?? <BreadcrumbContract />}</main>);
`);
  const payload = join(scratch, 'registry');
  await command('pnpm', ['exec', 'shadcn', 'build', '--output', payload], process.cwd());
  const item = JSON.parse(await readFile(join(payload, 'breadcrumb.json'), 'utf8'));
  assert.deepEqual(item.files.map(file => file.target), ['@ui/yads-breadcrumb.tsx', '@ui/breadcrumb.module.css']);
  assert.deepEqual(item.dependencies, ['@fontsource-variable/jetbrains-mono@5.3.0']);
  registry = await serveInputArtifact(payload);
  await command('pnpm', ['install', '--ignore-scripts'], consumer);
  const shadcn = join(process.cwd(), 'node_modules/.bin/shadcn');
  await command(shadcn, ['add', `${registry.url}/breadcrumb.json`, '--yes', '--cwd', consumer], consumer);
  assert.deepEqual((await readdir(join(consumer, 'src/components/ui'))).sort(), ['breadcrumb.module.css', 'yads-breadcrumb.tsx']);
  const pkg = JSON.parse(await readFile(join(consumer, 'package.json'), 'utf8'));
  assert.deepEqual(Object.keys(pkg.dependencies).sort(), ['@fontsource-variable/jetbrains-mono', 'react', 'react-dom']);
  assert.equal(pkg.dependencies['@fontsource-variable/jetbrains-mono'], '5.3.0');
  assert.ok(!pkg.devDependencies.tailwindcss);
  assert.doesNotMatch(await readFile(join(consumer, 'src/styles.css'), 'utf8'), /@import|@tailwind/);
  await command('pnpm', ['exec', 'tsc', '--noEmit'], consumer);
  await command('pnpm', ['exec', 'vite', 'build'], consumer);
  preview = await serveInputArtifact(join(consumer, 'dist'));
  console.log(`Breadcrumb installed consumer: ${preview.url}`);
  const app = await context.newPage();
  await app.route('**/favicon.ico', route => route.fulfill({ status: 204 }));
  const errors = [];
  app.on('pageerror', error => errors.push(error.message));
  app.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await app.goto(preview.url);
  const contract = app.getByRole('region', { name: 'Breadcrumb contract', exact: true });
  const nav = contract.getByRole('navigation', { name: 'Native hierarchy' });
  await verifyBreadcrumb(nav, { links: ['Library'], current: 'Current', ellipsis: true });
  assert.equal(await contract.locator('[data-default-name]').getAttribute('aria-label'), 'Breadcrumb');
  assert.equal(await nav.getAttribute('id'), 'contract-nav');
  assert.equal(await nav.getAttribute('title'), 'Nav title');
  assert.ok((await nav.getAttribute('class')).includes('nativePath'));
  assert.equal(await nav.evaluate(el => getComputedStyle(el).padding), '6px');
  assert.equal(await nav.locator('ol').getAttribute('start'), '2');
  assert.equal(await nav.locator('li').first().getAttribute('value'), '2');
  for (const part of ['nav', 'list', 'item', 'link', 'page', 'separator', 'ellipsis']) {
    assert.equal(await contract.locator(`[data-contract=${part}]`).getAttribute('title'), `${part[0].toUpperCase()}${part.slice(1)} title`);
  }
  await contract.getByRole('button', { name: 'Inspect all refs' }).click();
  assert.equal(await contract.locator('[data-events]').innerText(), 'NAV,OL,LI,A,SPAN,LI,SPAN');
  await nav.dispatchEvent('pointerdown');
  assert.equal(await contract.locator('[data-events]').innerText(), 'NAV:pointer');
  const link = nav.getByRole('link', { name: 'Library' });
  assert.equal(await link.getAttribute('target'), '_self');
  assert.equal(await link.getAttribute('rel'), 'author');
  assert.equal(await link.getAttribute('hreflang'), 'en');
  assert.ok((await link.getAttribute('class')).includes('nativeLink'));
  assert.equal(await contract.getByRole('link', { name: 'Download guide' }).getAttribute('download'), 'guide.txt');
  assert.equal(await contract.getByRole('link', { name: 'Callback link' }).getAttribute('data-callback'), 'A');
  await contract.getByRole('button', { name: 'Unmount callback link' }).click();
  assert.equal(await contract.locator('[data-events]').innerText(), 'callback-cleanup');
  await contract.getByRole('button', { name: 'Focus link ref' }).click();
  assert.equal(await contract.locator('[data-events]').innerText(), `${preview.url}/#contract-destination`);
  assert.ok(await link.evaluate(el => el === document.activeElement));
  await app.keyboard.press('Enter');
  assert.equal(await contract.locator('[data-events]').innerText(), 'A:click');
  assert.ok(await contract.locator('#contract-destination').evaluate(el => el === document.activeElement));
  await contract.getByRole('button', { name: 'Unmount callback link' }).focus();
  await app.keyboard.press('Tab');
  assert.ok(await link.evaluate(el => el === document.activeElement), 'Only actual links enter Tab order');
  await app.keyboard.press('Tab');
  assert.ok(await contract.getByRole('link', { name: 'Download guide' }).evaluate(el => el === document.activeElement), 'Current page, ellipsis and separators are skipped');
  for (const theme of ['light', 'dark']) {
    await app.evaluate(value => document.documentElement.className = value, theme);
    await verifyBreadcrumbTheme(nav, theme);
    for (const [name, expected] of [['Scoped dark', 'dark'], ['Nested light', 'light'], ['Nested dark', 'dark'], ['Self dark', 'dark'], ['Data light', 'light'], ['Data nested dark', 'dark'], ['Conflicting light', 'light'], ['Conflicting dark', 'dark']]) await verifyBreadcrumbTheme(contract.getByRole('navigation', { name, exact: true }), expected);
    for (const liveTheme of ['dark', 'light', 'dark']) {
      await contract.locator('[data-live-theme]').evaluate((el, value) => el.className = value, liveTheme);
      await verifyBreadcrumbTheme(contract.getByRole('navigation', { name: 'Live boundary' }), liveTheme);
    }
    await app.evaluate(() => document.fonts.ready);
    assert.ok(await app.evaluate(() => document.fonts.check('14px "JetBrains Mono Variable"')));
    await nav.evaluate(el => el.style.setProperty('--foreground', '300 100% 50%'));
    await verifyBreadcrumbTheme(nav, theme);
    for (const width of [1440, 390, 320]) {
      await app.setViewportSize({ width, height: 900 });
      assert.ok(await app.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${theme}/${width} fits`);
      const unbroken = contract.getByRole('navigation', { name: 'Unbroken path' });
      await verifyBreadcrumb(unbroken, { links: ['UnbrokenAncestor'.repeat(12)], current: 'UnbrokenCurrent'.repeat(12) });
      for (const label of await unbroken.locator('a, [aria-current]').all()) assert.ok(await label.evaluate(el => el.scrollWidth <= el.clientWidth), 'Each unbroken label wraps');
      await app.screenshot({ path: `/tmp/yads-breadcrumb-consumer-${theme}-${width}.png`, fullPage: true });
    }
  }
  await app.emulateMedia({ forcedColors: 'active' });
  await link.focus();
  assert.equal(await link.evaluate(el => getComputedStyle(el).outlineStyle), 'solid');
  await app.emulateMedia({ forcedColors: 'none' });
  for (const example of ['copied-playground', 'copied-wrapping', 'copied-ellipsis', 'copied-customization', 'state-chevron', 'state-slash', 'escaped-page']) {
    // Render each byte-for-byte clipboard module alone, preserving its exact native fragment destinations.
    await app.goto(`${preview.url}/?example=${example}`);
    const scope = app.getByRole('region', { name: example, exact: true });
    const path = scope.getByRole('navigation');
    const options = example === 'copied-wrapping' ? { links: ['Guides and implementation notes'], current: 'InternationalizationAndAccessibleNavigationAcrossApplications' }
      : example === 'copied-ellipsis' ? { links: ['Archive'], current: 'Release notes', ellipsis: true }
      : example === 'copied-customization' ? { links: ['Settings'], current: 'Profile' }
      : example === 'escaped-page' ? { current: escaped } : {};
    await verifyBreadcrumb(path, options);
    const destination = example === 'copied-wrapping' ? 'breadcrumb-guides' : example === 'copied-ellipsis' ? 'breadcrumb-archive' : example === 'copied-customization' ? 'breadcrumb-settings' : 'breadcrumb-root';
    await verifyBreadcrumbKeyboard(app, path, scope.locator(`#${destination}`));
    if (example === 'copied-customization') assert.equal(await path.locator('.spacedPath').evaluate(el => getComputedStyle(el).columnGap), '16px');
    if (example.startsWith('state-')) assert.deepEqual(await path.locator('li[aria-hidden=true]').allTextContents(), example === 'state-chevron' ? ['›', '›'] : ['/', '/']);
    for (const theme of ['light', 'dark']) {
      await app.evaluate(value => document.documentElement.className = value, theme);
      await verifyBreadcrumbTheme(path, theme);
      for (const width of [1440, 390, 320]) {
        await app.setViewportSize({ width, height: 900 });
        assert.ok(await app.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${example}/${theme}/${width} fits`);
        await verifyBreadcrumb(path, options);
        await app.screenshot({ path: `/tmp/yads-breadcrumb-consumer-${example}-${theme}-${width}.png`, fullPage: true });
      }
    }
  }
  assert.deepEqual(errors, []);
  passed = true;
  console.log('Passed four actual clipboard modules, both separator states and escaped page → real shadcn@4.23.1 add → isolated two-file/font-only closure → fresh tsc (including expected errors)/Vite build without Tailwind/reset/site CSS/provider. Verified all actual element refs/callback cleanup, native props/events/link focus/Tab/Enter, fixed current/decorative semantics, default/authored names, nearest nested/live/self/class/data themes, font/customization/wrapping/forced colors and light/dark 1440/390/320px layouts. Unpublished GitHub delivery is not verified.');
} finally {
  await browser?.close();
  await docs.close();
  await registry?.close();
  await preview?.close();
  if (passed && !process.env.YADS_KEEP_CONSUMER) await rm(scratch, { recursive: true, force: true });
  else console.log(`Breadcrumb consumer retained: ${scratch}`);
}
