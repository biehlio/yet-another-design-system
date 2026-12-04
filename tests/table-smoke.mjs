import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { registrySchema } from 'shadcn/schema';
import { chromium } from 'playwright-core';
import { serveInputArtifact } from './helpers/input-static-server.mjs';
import { choosePlaygroundOption } from './helpers/playground-choice.mjs';
import { verifyInvoiceTable, verifyTableTheme, verifyTableScroll, verifyTableSpans, verifyTableNative } from './helpers/table-contract.mjs';

const item = registrySchema.parse(JSON.parse(readFileSync('registry.json', 'utf8'))).items.find(item => item.name === 'table');
assert.deepEqual(item.dependencies, ['@fontsource-variable/jetbrains-mono@5.3.0']);
assert.deepEqual(item.files.map(file => file.target), ['@ui/yads-table.tsx', '@ui/table.module.css']);
assert.ok(!item.registryDependencies?.length);
for (const file of item.files) {
  assert.equal(execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '--', file.path], { encoding: 'utf8' }).trim(), file.path);
  assert.ok(readFileSync(file.path).length);
}
assert.doesNotMatch(readFileSync(item.files[0].path, 'utf8'), /@\/|\.\.\/|clsx|tailwind/);
assert.doesNotMatch(readFileSync(item.files[1].path, 'utf8'), /@tailwind|var\(--(?!yads-table-)/);
const site = await serveInputArtifact('out');
let browser;
console.log(`Table built showcase: ${site.url}`);
try {
  browser = await chromium.launch({ channel: 'chrome' });
  const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'], reducedMotion: 'reduce' });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(site.url);
  await page.getByRole('link', { name: 'Table', exact: true }).first().click();
  await page.waitForURL(`${site.url}/table/`);
  await page.reload();
  const revision = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
  const command = `pnpm dlx shadcn@4.23.1 add biehlio/yet-another-design-system/table#${revision}`;
  assert.equal(await page.locator('[data-install-command]').innerText(), command);
  await page.getByRole('button', { name: 'Copy command' }).click();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), command);
  for (const [name, path] of [['Storybook setup', '/README.md#storybook-reference'], ['Component source', '/src/components/ui/table.tsx'], ['Style source', '/src/components/ui/table.module.css']]) {
    assert.equal(await page.getByRole('link', { name, exact: true }).getAttribute('href'), `https://github.com/biehlio/yet-another-design-system/blob/${revision}${path}`);
  }
  assert.equal(await page.getByRole('link', { name: 'shadcn reference' }).getAttribute('href'), 'https://ui.shadcn.com/docs/components/table');
  for (const suffix of ['introduction', 'playground', 'installation', 'spans', 'native', 'customization', 'accessibility', 'api']) {
    const section = page.locator(`#table-${suffix}`);
    assert.equal(await section.getAttribute('tabindex'), '-1');
    assert.equal(await section.getByRole('heading').first().getByRole('link').getAttribute('href'), `#table-${suffix}`);
  }
  const playground = page.locator('#table-playground');
  const table = playground.getByRole('table');
  for (const theme of ['Light', 'Dark']) {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.getByRole('button', { name: 'Toggle theme' }).click();
    await page.getByRole('menuitem', { name: theme, exact: true }).click();
    await playground.getByRole('button', { name: 'Reset playground' }).click();
    await verifyInvoiceTable(playground);
    await verifyTableTheme(table, theme.toLowerCase());
    for (const dataset of ['invoices', 'long', 'empty']) {
      await choosePlaygroundOption(playground, 'Data', dataset);
      for (const footer of [true, false]) {
        await playground.getByRole('checkbox', { name: 'Footer total' }).setChecked(footer);
        await verifyInvoiceTable(playground, { dataset, footer });
        await playground.getByRole('button', { name: 'Copy sample' }).click();
        const source = await page.evaluate(() => navigator.clipboard.readText());
        assert.equal(source.includes('<TableFooter>'), footer);
        assert.match(source, /<TableContainer aria-label=/);
      }
    }
    const caption = playground.getByRole('textbox', { name: 'Caption', exact: true });
    await caption.fill('Recent "quoted" <invoices> \\ path {expression}');
    await playground.getByRole('button', { name: 'Copy sample' }).click();
    assert.ok((await page.evaluate(() => navigator.clipboard.readText())).includes(JSON.stringify(await caption.inputValue())));
    await playground.getByRole('button', { name: 'Reset playground' }).click();
    assert.equal(await table.locator('caption').innerText(), 'A list of your recent invoices.');
    await verifyTableSpans(page.locator('#table-spans'));
    await verifyTableNative(page, page.locator('#table-native').getByRole('region', { name: 'Live preview' }));
    assert.equal(await page.locator('.compactTable td').evaluate(el => getComputedStyle(el).padding), '8px');
    assert.equal(await page.locator('.compactTable td').evaluate(el => getComputedStyle(el).borderBottomStyle), 'dashed');
    for (const suffix of ['playground', 'spans', 'native', 'customization']) {
      const section = page.locator(`#table-${suffix}`);
      assert.equal(await section.getByRole('button', { name: 'Expand sample' }).getAttribute('aria-expanded'), 'false');
      await section.getByRole('button', { name: 'Copy sample' }).click();
      const source = await page.evaluate(() => navigator.clipboard.readText());
      assert.match(source, /from "@\/components\/ui\/yads-table"/);
      assert.match(source, /export default function/);
      assert.doesNotMatch(source, /className="(?:flex|grid|gap-|space-)/);
      await section.getByRole('button', { name: 'Expand sample' }).click();
      await section.getByRole('button', { name: 'Collapse sample' }).click();
    }
    for (const width of [1440, 1024, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${theme}/${width} fits`);
      await verifyTableScroll(page, playground.getByRole('region', { name: 'Invoice table scroll area' }), width);
      await page.screenshot({ path: `/tmp/yads-table-${theme}-${width}.png`, fullPage: true });
      await page.getByRole('region', { name: 'Table parts and props', exact: true }).focus();
      assert.ok(await page.getByRole('region', { name: 'Table parts and props', exact: true }).evaluate(el => el === document.activeElement));
      if (width === 390) {
        const nav = page.getByRole('navigation', { name: 'Page sections', exact: true });
        await nav.locator('summary').click();
        await nav.getByRole('link', { name: 'Grouped headers and spans', exact: true }).click();
        assert.equal(await page.evaluate(() => document.activeElement.id), 'table-spans');
        assert.equal(await nav.locator('details').getAttribute('open'), null);
        await nav.locator('summary').click();
        await page.keyboard.press('Escape');
        assert.equal(await nav.locator('details').getAttribute('open'), null);
        assert.ok(await nav.locator('summary').evaluate(el => el === document.activeElement));
      }
    }
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.getByRole('navigation', { name: 'On this page', exact: true }).getByRole('link', { name: 'API reference' }).click();
    await page.waitForFunction(() => document.querySelector('nav[aria-label="On this page"] a[href="#table-api"]').getAttribute('aria-current') === 'location');
  }
  await page.goto(`${site.url}/table/#table-spans`);
  await page.waitForFunction(() => Math.abs(document.querySelector('#table-spans').getBoundingClientRect().top - parseFloat(getComputedStyle(document.querySelector('#table-spans')).scrollMarginTop)) < 5);
  assert.deepEqual(errors, []);
  console.log('Passed Table registry isolation, discovery, pinned install/resources, four complete clipboard modules, all data/footer states, native headers/spans/caption/footer/refs/events/link focus/scrolling, customization/navigation/fragments/API and light/dark 1440/1024/768/390/320px layouts.');
} finally { await browser?.close(); await site.close(); }
