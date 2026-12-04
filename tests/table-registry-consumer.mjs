import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { cp, mkdtemp, readFile, rm, writeFile, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { chromium } from 'playwright-core';
import { serveInputArtifact } from './helpers/input-static-server.mjs';
import { choosePlaygroundOption } from './helpers/playground-choice.mjs';
import { verifyInvoiceTable, verifyTableTheme, verifyTableScroll, verifyTableSpans, verifyTableNative } from './helpers/table-contract.mjs';

const run = promisify(execFile);
const scratch = await mkdtemp(join(tmpdir(), 'yads-table-consumer-'));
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
  await cp(new URL('./fixtures/table-registry/', import.meta.url), consumer, { recursive: true });
  browser = await chromium.launch({ channel: 'chrome' });
  const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'], reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto(`${docs.url}/table/`);
  const imports = [];
  const examples = [];
  async function copySection(id, filename) {
    await page.locator(`#${id}`).getByRole('button', { name: 'Copy sample' }).click();
    const source = await page.evaluate(() => navigator.clipboard.readText());
    assert.match(source, /from "@\/components\/ui\/yads-table"/);
    assert.doesNotMatch(source, /className="(?:flex|grid|gap-|space-)/, 'Clipboard examples carry independent layouts');
    await writeFile(join(consumer, 'src', `${filename}.tsx`), source);
    const name = `Example${imports.length}`;
    imports.push(`import ${name} from './${filename}';`);
    examples.push(`<section aria-label="${filename}"><${name} /></section>`);
  }
  for (const suffix of ['playground', 'spans', 'native', 'customization']) await copySection(`table-${suffix}`, `table-${suffix}`);
  const playground = page.locator('#table-playground');
  for (const dataset of ['invoices', 'long', 'empty']) {
    await choosePlaygroundOption(playground, 'Data', dataset);
    for (const footer of [false, true]) {
      await playground.getByRole('checkbox', { name: 'Footer total' }).setChecked(footer);
      await copySection('table-playground', `state-${dataset}-${footer}`);
    }
  }
  const escaped = 'Invoices "quoted" <draft> \\ path {expression}';
  await playground.getByRole('textbox', { name: 'Caption' }).fill(escaped);
  await copySection('table-playground', 'escaped-caption');
  const typeChecks = await readFile('tests/table-props.typecheck.tsx', 'utf8');
  await writeFile(join(consumer, 'src/table-props.typecheck.tsx'), typeChecks.replace('../src/components/ui/table', '@/components/ui/yads-table'));
  await cp(join(consumer, 'src/table-contract.tsx.template'), join(consumer, 'src/table-contract.tsx'));
  await rm(join(consumer, 'src/table-contract.tsx.template'));
  await writeFile(join(consumer, 'src/main.tsx'), `import { createRoot } from 'react-dom/client';
import TableContract from './table-contract';
${imports.join('\n')}
import './styles.css';
createRoot(document.getElementById('root')!).render(<main><TableContract />${examples.join('\n')}</main>);
`);
  const payload = join(scratch, 'registry');
  await command('pnpm', ['exec', 'shadcn', 'build', '--output', payload], process.cwd());
  const item = JSON.parse(await readFile(join(payload, 'table.json'), 'utf8'));
  assert.deepEqual(item.files.map(file => file.target), ['@ui/yads-table.tsx', '@ui/table.module.css']);
  assert.deepEqual(item.dependencies, ['@fontsource-variable/jetbrains-mono@5.3.0']);
  registry = await serveInputArtifact(payload);
  await command('pnpm', ['install', '--ignore-scripts'], consumer);
  const shadcn = join(process.cwd(), 'node_modules/.bin/shadcn');
  await command(shadcn, ['add', `${registry.url}/table.json`, '--yes', '--cwd', consumer], consumer);
  assert.deepEqual((await readdir(join(consumer, 'src/components/ui'))).sort(), ['table.module.css', 'yads-table.tsx']);
  const pkg = JSON.parse(await readFile(join(consumer, 'package.json'), 'utf8'));
  assert.deepEqual(Object.keys(pkg.dependencies).sort(), ['@fontsource-variable/jetbrains-mono', 'react', 'react-dom']);
  assert.equal(pkg.dependencies['@fontsource-variable/jetbrains-mono'], '5.3.0');
  assert.ok(!pkg.devDependencies.tailwindcss);
  assert.doesNotMatch(await readFile(join(consumer, 'src/styles.css'), 'utf8'), /@import|@tailwind/);
  await command('pnpm', ['exec', 'tsc', '--noEmit'], consumer);
  await command('pnpm', ['exec', 'vite', 'build'], consumer);
  preview = await serveInputArtifact(join(consumer, 'dist'));
  console.log(`Table installed consumer: ${preview.url}`);
  const app = await context.newPage();
  await app.route('**/favicon.ico', route => route.fulfill({ status: 204 }));
  const errors = [];
  app.on('pageerror', error => errors.push(error.message));
  app.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await app.goto(preview.url);
  const contract = app.getByRole('region', { name: 'Table contract', exact: true });
  const native = contract.getByRole('table', { name: 'Native contract caption' });
  const scroll = contract.getByRole('region', { name: 'Native table scrolling' });
  assert.equal(await native.getAttribute('id'), 'contract-table');
  assert.equal(await native.getAttribute('title'), 'Table title');
  assert.ok((await native.getAttribute('class')).includes('nativeTable'));
  assert.ok((await scroll.getAttribute('class')).includes('nativeContainer'));
  assert.equal(await scroll.getAttribute('title'), 'Scroll title');
  assert.equal(await scroll.getAttribute('aria-labelledby'), 'contract-scroll-title');
  await contract.getByRole('button', { name: 'Inspect all refs' }).click();
  assert.equal(await contract.locator('[data-events]').innerText(), 'DIV,TABLE,CAPTION,THEAD,TBODY,TFOOT,TR,TH,TD');
  await contract.getByRole('button', { name: 'Focus container ref' }).click();
  assert.ok(await scroll.evaluate(el => el === document.activeElement));
  await native.getByRole('cell', { name: 'Native cell' }).dispatchEvent('pointerdown');
  assert.equal(await contract.locator('[data-events]').innerText(), 'TR:pointer');
  await native.getByRole('cell', { name: 'Native cell' }).dblclick();
  assert.equal(await contract.locator('[data-events]').innerText(), 'TD:double');
  assert.equal(await native.locator('td[headers="contract-head"]').count(), 1);
  assert.equal(await native.locator('#contract-head').getAttribute('scope'), 'col');
  assert.equal(await native.locator('[data-contract]').count(), 7);
  await native.locator('caption').click();
  assert.equal(await contract.locator('[data-events]').innerText(), 'TABLE');
  assert.equal(await contract.getByRole('table', { name: 'Callback table' }).getAttribute('data-callback'), 'TABLE');
  await contract.getByRole('button', { name: 'Unmount callback table' }).click();
  assert.equal(await contract.locator('[data-events]').innerText(), 'callback-cleanup');
  await verifyTableSpans(app.getByRole('region', { name: 'table-spans', exact: true }));
  await verifyTableNative(app, app.getByRole('region', { name: 'table-native', exact: true }));
  assert.equal(await app.getByRole('region', { name: 'escaped-caption', exact: true }).locator('caption').innerText(), escaped);
  for (const dataset of ['invoices', 'long', 'empty']) for (const footer of [false, true]) {
    const region = app.getByRole('region', { name: `state-${dataset}-${footer}`, exact: true });
    await verifyInvoiceTable(region, { dataset, footer });
    if (footer) assert.equal(await region.locator('tfoot td').innerText(), dataset === 'empty' ? '$0.00' : '$750.00');
  }
  for (const theme of ['light', 'dark']) {
    await app.evaluate(value => document.documentElement.className = value, theme);
    await verifyTableTheme(native, theme);
    for (const [name, expected] of [['Scoped dark', 'dark'], ['Nested light', 'light'], ['Nested dark', 'dark'], ['Self dark', 'dark']]) await verifyTableTheme(contract.getByRole('table', { name, exact: true }), expected);
    for (const liveTheme of ['dark', 'light', 'dark']) {
      await contract.locator('[data-live-theme]').evaluate((el, value) => el.className = value, liveTheme);
      await verifyTableTheme(contract.getByRole('table', { name: 'Live boundary' }), liveTheme);
    }
    await app.evaluate(() => document.fonts.ready);
    assert.ok(await app.evaluate(() => document.fonts.check('12px "JetBrains Mono Variable"')));
    const custom = app.getByRole('region', { name: 'table-customization', exact: true }).locator('td');
    assert.equal(await custom.evaluate(el => getComputedStyle(el).padding), '8px');
    assert.equal(await custom.evaluate(el => getComputedStyle(el).borderBottomStyle), 'dashed');
    await native.evaluate(el => el.style.setProperty('--background', '300 100% 50%'));
    await verifyTableTheme(native, theme);
    for (const width of [1440, 390, 320]) {
      await app.setViewportSize({ width, height: 900 });
      assert.ok(await app.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${theme}/${width} fits`);
      await verifyTableScroll(app, scroll, width);
      if (width <= 390) await app.waitForFunction(el => el.dataset.scrolled === 'true', await scroll.elementHandle());
      for (const dataset of ['invoices', 'long', 'empty']) {
        const region = app.getByRole('region', { name: `state-${dataset}-true`, exact: true });
        await verifyTableScroll(app, region.getByRole('region', { name: 'Invoice table scroll area' }), width);
        await verifyTableTheme(region.getByRole('table'), theme);
      }
      const long = app.getByRole('region', { name: 'state-long-true', exact: true }).locator('tbody td').nth(1);
      assert.ok(await long.evaluate(el => el.scrollWidth <= el.clientWidth), 'Unbroken long content wraps within cell');
      await app.screenshot({ path: `/tmp/yads-table-consumer-${theme}-${width}.png`, fullPage: true });
    }
  }
  await app.emulateMedia({ forcedColors: 'active' });
  await scroll.focus();
  assert.equal(await scroll.evaluate(el => getComputedStyle(el).outlineStyle), 'solid');
  assert.notEqual(await native.locator('th').evaluate(el => getComputedStyle(el).borderBottomColor), 'rgba(0, 0, 0, 0)');
  assert.deepEqual(errors, []);
  passed = true;
  console.log('Passed actual four clipboard modules, six dataset/footer states and escaped caption → real shadcn@4.23.1 add → isolated two-file font-only dependency closure → fresh tsc with expected errors/Vite build without Tailwind/reset/site CSS/provider. Verified all nine actual refs, callback cleanup, native props/events/headers/spans/caption/footer, link keyboard/focus, named keyboard scrolling, nearest nested/live/self themes, font/customization/long/empty/forced colors and light/dark 1440/390/320px layouts. Unpublished GitHub delivery is not verified.');
} finally {
  await browser?.close();
  await docs.close();
  await registry?.close();
  await preview?.close();
  if (passed && !process.env.YADS_KEEP_CONSUMER) await rm(scratch, { recursive: true, force: true });
  else console.log(`Table consumer retained: ${scratch}`);
}
