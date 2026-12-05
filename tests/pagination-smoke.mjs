import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { registrySchema } from 'shadcn/schema';
import { chromium } from 'playwright-core';
import { serveInputArtifact } from './helpers/input-static-server.mjs';
import { verifyLocalPagination, verifyPaginationAnchors, verifyPaginationTheme } from './helpers/pagination-contract.mjs';

const item = registrySchema.parse(JSON.parse(readFileSync('registry.json', 'utf8'))).items.find(item => item.name === 'pagination');
assert.deepEqual(item.dependencies, ['@fontsource-variable/jetbrains-mono@5.3.0']);
assert.deepEqual(item.files.map(file => file.target), ['@ui/yads-pagination.tsx', '@ui/pagination.module.css']);
assert.ok(!item.registryDependencies?.length);
for (const file of item.files) {
  assert.equal(execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '--', file.path], { encoding: 'utf8' }).trim(), file.path);
  assert.ok(readFileSync(file.path).length);
}
assert.doesNotMatch(readFileSync(item.files[0].path, 'utf8'), /@\/|\.\.\/|clsx|tailwind|button|radix/i);
assert.doesNotMatch(readFileSync(item.files[1].path, 'utf8'), /@tailwind|var\(--(?!yads-pagination-)/);
const site = await serveInputArtifact('out');
let browser;
console.log(`Pagination built showcase: ${site.url}`);
try {
  browser = await chromium.launch({ channel: 'chrome' });
  const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'], reducedMotion: 'reduce' });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(site.url);
  await page.getByRole('link', { name: 'Pagination', exact: true }).first().click();
  await page.waitForURL(`${site.url}/pagination/`);
  await page.reload();
  const revision = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
  const command = `pnpm dlx shadcn@4.23.1 add biehlio/yet-another-design-system/pagination#${revision}`;
  assert.equal(await page.locator('[data-install-command]').innerText(), command);
  await page.getByRole('button', { name: 'Copy command' }).click();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), command);
  for (const [name, path] of [['Storybook setup', '/README.md#storybook-reference'], ['Component source', '/src/components/ui/pagination.tsx'], ['Style source', '/src/components/ui/pagination.module.css']]) {
    assert.equal(await page.getByRole('link', { name, exact: true }).getAttribute('href'), `https://github.com/biehlio/yet-another-design-system/blob/${revision}${path}`);
  }
  assert.equal(await page.getByRole('link', { name: 'shadcn reference' }).getAttribute('href'), 'https://ui.shadcn.com/docs/components/pagination');
  for (const suffix of ['introduction', 'playground', 'installation', 'anchors', 'customization', 'accessibility', 'api']) {
    const section = page.locator(`#pagination-${suffix}`);
    assert.equal(await section.getAttribute('tabindex'), '-1');
    assert.equal(await section.getByRole('heading').first().getByRole('link').getAttribute('href'), `#pagination-${suffix}`);
  }
  const playground = page.locator('#pagination-playground');
  for (const theme of ['Light', 'Dark']) {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.getByRole('button', { name: 'Toggle theme' }).click();
    await page.getByRole('menuitem', { name: theme, exact: true }).click();
    await playground.getByRole('button', { name: 'Reset playground' }).click();
    await verifyPaginationTheme(playground.getByRole('navigation'), theme.toLowerCase());
    await verifyLocalPagination(page, playground);
    await verifyPaginationAnchors(page, page.locator('#pagination-anchors').getByRole('region', { name: 'Live preview', exact: true }));
    for (const initial of ['1', '2', '3']) {
      await playground.getByLabel('Initial page').selectOption(initial);
      await playground.getByRole('heading', { name: `Review notes — page ${initial} of 3` }).waitFor();
      await playground.getByRole('button', { name: 'Copy sample' }).click();
      assert.ok((await page.evaluate(() => navigator.clipboard.readText())).includes(`useState(${initial})`));
    }
    const label = playground.getByRole('textbox', { name: 'Navigation label' });
    const escaped = 'Notes "quoted" <draft> \\ path {expression}';
    await label.fill(escaped);
    await playground.getByRole('button', { name: 'Copy sample' }).click();
    assert.ok((await page.evaluate(() => navigator.clipboard.readText())).includes(JSON.stringify(escaped)));
    await playground.getByRole('button', { name: 'Reset playground' }).click();
    assert.equal(await label.inputValue(), 'Review notes pages');
    assert.equal(await playground.getByLabel('Initial page').inputValue(), '2');
    for (const suffix of ['playground', 'anchors', 'customization']) {
      const section = page.locator(`#pagination-${suffix}`);
      assert.equal(await section.getByRole('button', { name: 'Expand sample' }).getAttribute('aria-expanded'), 'false');
      await section.getByRole('button', { name: 'Copy sample' }).click();
      const source = await page.evaluate(() => navigator.clipboard.readText());
      assert.match(source, /from "@\/components\/ui\/yads-pagination"/);
      assert.match(source, /export default function/);
      assert.doesNotMatch(source, /className="(?:flex|grid|gap-|space-)|href="#"/);
      await section.getByRole('button', { name: 'Expand sample' }).click();
      await section.getByRole('button', { name: 'Collapse sample' }).click();
    }
    assert.equal(await page.locator('.reviewPagination a').first().evaluate(el => getComputedStyle(el).borderTopWidth), '2px');
    for (const width of [1440, 1024, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${theme}/${width} fits`);
      for (const preview of await page.getByRole('region', { name: 'Live preview', exact: true }).all()) assert.ok(await preview.evaluate(el => el.scrollWidth <= el.clientWidth), `${theme}/${width} preview fits`);
      await page.screenshot({ path: `/tmp/yads-navigation-disclosure-evidence/pagination/docs-${theme}-${width}.png`, fullPage: true });
      await page.getByRole('region', { name: 'Pagination props', exact: true }).focus();
      assert.ok(await page.getByRole('region', { name: 'Pagination props', exact: true }).evaluate(el => el === document.activeElement));
      if (width === 390) {
        const nav = page.getByRole('navigation', { name: 'Page sections', exact: true });
        await nav.locator('summary').click();
        await nav.getByRole('link', { name: 'Native anchors and ellipsis', exact: true }).click();
        assert.equal(await page.evaluate(() => document.activeElement.id), 'pagination-anchors');
        assert.equal(await nav.locator('details').getAttribute('open'), null);
        await nav.locator('summary').click();
        await page.keyboard.press('Escape');
        assert.equal(await nav.locator('details').getAttribute('open'), null);
        assert.ok(await nav.locator('summary').evaluate(el => el === document.activeElement));
      }
    }
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.getByRole('navigation', { name: 'On this page', exact: true }).getByRole('link', { name: 'API reference' }).click();
    await page.waitForFunction(() => document.querySelector('nav[aria-label="On this page"] a[href="#pagination-api"]').getAttribute('aria-current') === 'location');
  }
  await page.goto(`${site.url}/pagination/#pagination-accessibility`);
  await page.waitForFunction(() => document.querySelector('nav[aria-label="On this page"] a[href="#pagination-accessibility"]').getAttribute('aria-current') === 'location');
  assert.deepEqual(errors, []);
  console.log('Passed Pagination registry/docs/clipboard/playground/current/boundaries/native links/ref/ellipsis/keyboard/focus/themes/long labels/navigation and 1440/1024/768/390/320px contracts.');
} finally { await browser?.close(); await site.close(); }
