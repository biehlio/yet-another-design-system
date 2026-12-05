import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { cp, mkdtemp, readFile, rm, writeFile, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { chromium } from 'playwright-core';
import { serveInputArtifact } from './helpers/input-static-server.mjs';
import { verifyLocalPagination, verifyPaginationAnchors, verifyPaginationTheme } from './helpers/pagination-contract.mjs';

const run = promisify(execFile);
const scratch = await mkdtemp(join(tmpdir(), 'yads-pagination-consumer-'));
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
  await cp(new URL('./fixtures/pagination-registry/', import.meta.url), consumer, { recursive: true });
  browser = await chromium.launch({ channel: 'chrome' });
  const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'], reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto(`${docs.url}/pagination/`);
  const imports = [];
  const examples = [];
  async function copySection(id, filename) {
    await page.locator(`#${id}`).getByRole('button', { name: 'Copy sample' }).click();
    const source = await page.evaluate(() => navigator.clipboard.readText());
    assert.match(source, /from "@\/components\/ui\/yads-pagination"/);
    assert.doesNotMatch(source, /className="(?:flex|grid|gap-|space-)|href="#"/, 'Clipboard modules have independent layouts and real destinations');
    await writeFile(join(consumer, 'src', `${filename}.tsx`), source);
    const name = `Example${imports.length}`;
    imports.push(`import ${name} from './${filename}';`);
    examples.push(`<section aria-label="${filename}"><${name} /></section>`);
  }
  for (const suffix of ['playground', 'anchors', 'customization']) await copySection(`pagination-${suffix}`, `pagination-${suffix}`);
  const playground = page.locator('#pagination-playground');
  for (const initial of ['1', '2', '3']) {
    await playground.getByLabel('Initial page').selectOption(initial);
    await copySection('pagination-playground', `state-${initial}`);
  }
  const escaped = 'Notes "quoted" <draft> \\ path {expression}';
  await playground.getByRole('textbox', { name: 'Navigation label' }).fill(escaped);
  await copySection('pagination-playground', 'escaped-label');
  await cp(join(consumer, 'src/pagination-contract.tsx.template'), join(consumer, 'src/pagination-contract.tsx'));
  await rm(join(consumer, 'src/pagination-contract.tsx.template'));
  await writeFile(join(consumer, 'src/props.typecheck.tsx'), (await readFile('tests/pagination-props.typecheck.tsx', 'utf8')).replace('../src/components/ui/pagination', '@/components/ui/yads-pagination'));
  await writeFile(join(consumer, 'src/main.tsx'), `import { createRoot } from 'react-dom/client';
import PaginationContract from './pagination-contract';
${imports.join('\n')}
import './styles.css';
createRoot(document.getElementById('root')!).render(<main><PaginationContract />${examples.join('\n')}</main>);
`);
  const payload = join(scratch, 'registry');
  await command('pnpm', ['exec', 'shadcn', 'build', '--output', payload], process.cwd());
  const item = JSON.parse(await readFile(join(payload, 'pagination.json'), 'utf8'));
  assert.deepEqual(item.files.map(file => file.target), ['@ui/yads-pagination.tsx', '@ui/pagination.module.css']);
  assert.deepEqual(item.dependencies, ['@fontsource-variable/jetbrains-mono@5.3.0']);
  registry = await serveInputArtifact(payload);
  await command('pnpm', ['install', '--ignore-scripts'], consumer);
  await command(join(process.cwd(), 'node_modules/.bin/shadcn'), ['add', `${registry.url}/pagination.json`, '--yes', '--cwd', consumer], consumer);
  assert.deepEqual((await readdir(join(consumer, 'src/components/ui'))).sort(), ['pagination.module.css', 'yads-pagination.tsx']);
  const pkg = JSON.parse(await readFile(join(consumer, 'package.json'), 'utf8'));
  assert.deepEqual(Object.keys(pkg.dependencies).sort(), ['@fontsource-variable/jetbrains-mono', 'react', 'react-dom']);
  assert.equal(pkg.dependencies['@fontsource-variable/jetbrains-mono'], '5.3.0');
  assert.ok(!pkg.devDependencies.tailwindcss);
  assert.doesNotMatch(await readFile(join(consumer, 'src/styles.css'), 'utf8'), /@import|@tailwind/);
  await command('pnpm', ['exec', 'tsc', '--noEmit'], consumer);
  await command('pnpm', ['exec', 'vite', 'build'], consumer);
  preview = await serveInputArtifact(join(consumer, 'dist'));
  console.log(`Pagination installed consumer: ${preview.url}`);
  const app = await context.newPage();
  await app.route('**/favicon.ico', route => route.fulfill({ status: 204 }));
  const errors = [];
  app.on('pageerror', error => errors.push(error.message));
  app.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await app.goto(preview.url);
  const contract = app.getByRole('region', { name: 'Pagination contract', exact: true });
  const native = contract.getByRole('navigation', { name: 'Native results' });
  assert.equal(await native.getAttribute('title'), 'Native nav');
  assert.equal(await native.getAttribute('id'), 'native-pagination');
  assert.ok((await native.getAttribute('class')).includes('nativePagination'));
  assert.equal(await native.evaluate(el => getComputedStyle(el).borderTopWidth), '2px');
  assert.equal(await native.locator('[data-contract="item"]').getAttribute('value'), '2');
  assert.equal(await native.locator('[data-contract="ellipsis"]').getAttribute('title'), 'Omitted pages');
  await contract.getByRole('button', { name: 'Inspect refs' }).click();
  assert.equal(await contract.locator('[data-events]').innerText(), 'NAV:UL:LI:A:A:A:SPAN');
  const link = native.getByRole('link', { name: 'Native page' });
  assert.ok(await link.evaluate(el => el === document.activeElement));
  assert.equal(await link.getAttribute('title'), 'Native anchor');
  assert.equal(await link.getAttribute('target'), '_self');
  assert.equal(await link.getAttribute('rel'), 'author');
  assert.ok((await link.getAttribute('class')).includes('nativeLink'));
  assert.equal(await link.evaluate(el => getComputedStyle(el).padding), '7px');
  await link.dispatchEvent('pointerdown');
  assert.equal(await contract.locator('[data-events]').innerText(), 'pointer:A');
  const previous = native.locator('[data-contract="previous"]');
  assert.equal(await previous.getAttribute('href'), null);
  const original = app.url();
  await previous.evaluate(el => el.click());
  assert.equal(app.url(), original);
  assert.equal(await contract.locator('[data-events]').innerText(), 'pointer:A', 'Disabled onClick was not invoked');
  await link.focus();
  await app.keyboard.press('Tab');
  assert.ok(await native.getByRole('link', { name: 'Go to next page' }).evaluate(el => el === document.activeElement), 'Disabled previous skipped in Tab order');
  await app.keyboard.press('Shift+Tab');
  assert.equal(await link.evaluate(el => getComputedStyle(el).outlineWidth), '2px');
  await app.keyboard.press('Enter');
  assert.equal(await contract.locator('[data-events]').innerText(), 'click:A');
  assert.ok(await contract.getByRole('heading', { name: 'Native destination' }).evaluate(el => el === document.activeElement));
  assert.equal(await contract.getByRole('link', { name: 'Callback link' }).getAttribute('data-callback-ref'), 'A');
  await contract.getByRole('button', { name: 'Toggle callback' }).click();
  assert.equal(await contract.locator('[data-events]').innerText(), 'callback-cleanup');
  for (const [name, theme] of [['Outer dark', 'dark'], ['Nested light', 'light'], ['Deeper dark', 'dark'], ['Live light', 'light'], ['Self light', 'light'], ['Self dark', 'dark'], ['Data self dark', 'dark']]) await verifyPaginationTheme(contract.getByRole('navigation', { name, exact: true }), theme);
  const live = contract.locator('[data-live-theme]');
  await live.evaluate(el => el.setAttribute('data-theme', 'dark'));
  await verifyPaginationTheme(contract.getByRole('navigation', { name: 'Live light' }), 'dark');
  await live.evaluate(el => el.setAttribute('data-theme', 'light'));
  await verifyPaginationTheme(contract.getByRole('navigation', { name: 'Live light' }), 'light');
  await app.evaluate(() => document.documentElement.style.setProperty('--background', 'hotpink'));
  await verifyPaginationTheme(native, 'light');
  for (const initial of ['1', '2', '3']) await app.getByRole('region', { name: `state-${initial}`, exact: true }).getByRole('heading', { name: `Review notes — page ${initial} of 3` }).waitFor();
  const ids = await app.locator('[id]').evaluateAll(elements => elements.map(el => el.id));
  assert.equal(new Set(ids).size, ids.length, 'Copied modules retain unique fragment destinations');
  for (const name of ['pagination-playground', 'state-1', 'state-2', 'state-3', 'escaped-label']) await verifyLocalPagination(app, app.getByRole('region', { name, exact: true }));
  assert.equal(await app.getByRole('region', { name: 'escaped-label', exact: true }).getByRole('navigation').getAttribute('aria-label'), escaped);
  await verifyPaginationAnchors(app, app.getByRole('region', { name: 'pagination-anchors', exact: true }));
  const custom = app.getByRole('region', { name: 'pagination-customization', exact: true });
  assert.equal(await custom.locator('a').first().evaluate(el => getComputedStyle(el).borderTopWidth), '2px');
  for (const theme of ['light', 'dark']) {
    await app.evaluate(theme => document.documentElement.className = theme, theme);
    await verifyPaginationTheme(native, theme);
    await app.evaluate(() => document.fonts.ready);
    assert.ok(await app.evaluate(() => document.fonts.check('14px "JetBrains Mono Variable"')), 'Font loads without host imports');
    for (const width of [1440, 390, 320]) {
      await app.setViewportSize({ width, height: 900 });
      assert.ok(await app.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${theme}/${width} page fits`);
      for (const nav of await app.getByRole('navigation').all()) assert.ok(await nav.evaluate(el => el.scrollWidth <= el.clientWidth), `${theme}/${width} pager fits`);
      await verifyLocalPagination(app, app.getByRole('region', { name: 'pagination-playground', exact: true }));
      await app.screenshot({ path: `/tmp/yads-navigation-disclosure-evidence/pagination/consumer-${theme}-${width}.png`, fullPage: true });
    }
  }
  await app.emulateMedia({ forcedColors: 'active' });
  await link.focus();
  await app.keyboard.press('Tab');
  await app.keyboard.press('Shift+Tab');
  assert.equal(await link.evaluate(el => getComputedStyle(el).outlineStyle), 'solid');
  assert.deepEqual(errors, []);
  passed = true;
  console.log('Passed fresh real shadcn install, exact two-file/font-only closure, actual clipboard modules, fresh TypeScript/Vite, seven refs/callback cleanup/native props/events, boundaries, current/link keyboard/focus/ellipsis, nested/self/live themes/font/isolation and light/dark 1440/390/320px layouts.');
} finally {
  await browser?.close(); await docs.close(); await registry?.close(); await preview?.close();
  if (passed && process.env.YADS_KEEP_CONSUMER !== '1') await rm(scratch, { recursive: true, force: true });
  else console.log(`Pagination consumer retained: ${scratch}`);
}
