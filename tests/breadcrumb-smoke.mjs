import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { registrySchema } from 'shadcn/schema';
import { chromium } from 'playwright-core';
import { serveInputArtifact } from './helpers/input-static-server.mjs';
import { choosePlaygroundOption } from './helpers/playground-choice.mjs';
import { verifyBreadcrumb, verifyBreadcrumbTheme, verifyBreadcrumbKeyboard } from './helpers/breadcrumb-contract.mjs';

const item = registrySchema.parse(JSON.parse(readFileSync('registry.json', 'utf8'))).items.find(item => item.name === 'breadcrumb');
assert.deepEqual(item.dependencies, ['@fontsource-variable/jetbrains-mono@5.3.0']);
assert.deepEqual(item.files.map(file => file.target), ['@ui/yads-breadcrumb.tsx', '@ui/breadcrumb.module.css']);
assert.ok(!item.registryDependencies?.length);
for (const file of item.files) {
  assert.equal(execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '--', file.path], { encoding: 'utf8' }).trim(), file.path);
  assert.ok(readFileSync(file.path).length);
}
assert.doesNotMatch(readFileSync(item.files[0].path, 'utf8'), /@\/|\.\.\/|clsx|tailwind|next\/|@radix/);
assert.doesNotMatch(readFileSync(item.files[1].path, 'utf8'), /@tailwind|var\(--(?!yads-breadcrumb-)/);
const site = await serveInputArtifact('out');
let browser;
console.log(`Breadcrumb built showcase: ${site.url}`);
try {
  browser = await chromium.launch({ channel: 'chrome' });
  const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'], reducedMotion: 'reduce' });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(site.url);
  await page.getByRole('link', { name: 'Breadcrumb', exact: true }).first().click();
  await page.waitForURL(`${site.url}/breadcrumb/`);
  await page.reload();
  const revision = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
  const command = `pnpm dlx shadcn@4.23.1 add biehlio/yet-another-design-system/breadcrumb#${revision}`;
  assert.equal(await page.locator('[data-install-command]').innerText(), command);
  await page.getByRole('button', { name: 'Copy command' }).click();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), command);
  for (const [name, path] of [['Storybook setup', '/README.md#storybook-reference'], ['Component source', '/src/components/ui/breadcrumb.tsx'], ['Style source', '/src/components/ui/breadcrumb.module.css']]) {
    assert.equal(await page.getByRole('link', { name, exact: true }).getAttribute('href'), `https://github.com/biehlio/yet-another-design-system/blob/${revision}${path}`);
  }
  assert.equal(await page.getByRole('link', { name: 'shadcn reference' }).getAttribute('href'), 'https://ui.shadcn.com/docs/components/breadcrumb');
  for (const suffix of ['introduction', 'playground', 'installation', 'wrapping', 'ellipsis', 'customization', 'accessibility', 'api']) {
    const section = page.locator(`#breadcrumb-${suffix}`);
    assert.equal(await section.getAttribute('tabindex'), '-1');
    assert.equal(await section.getByRole('heading').first().getByRole('link').getAttribute('href'), `#breadcrumb-${suffix}`);
  }
  const playground = page.locator('#breadcrumb-playground');
  const nav = playground.getByRole('navigation', { name: 'Documentation path' });
  for (const theme of ['Light', 'Dark']) {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.getByRole('button', { name: 'Toggle theme' }).click();
    await page.getByRole('menuitem', { name: theme, exact: true }).click();
    await playground.getByRole('button', { name: 'Reset playground' }).click();
    await verifyBreadcrumb(nav);
    assert.equal(await nav.getByRole('listitem').count(), 3, 'Decorative separators are absent from accessible list items');
    await verifyBreadcrumbTheme(nav, theme.toLowerCase());
    await verifyBreadcrumbKeyboard(page, nav, page.locator('#breadcrumb-root'));
    for (const glyph of ['›', '/']) {
      await choosePlaygroundOption(playground, 'Separator', glyph);
      assert.deepEqual(await nav.locator('li[aria-hidden=true]').allTextContents(), [glyph, glyph]);
      await playground.getByRole('button', { name: 'Copy sample' }).click();
      const source = await page.evaluate(() => navigator.clipboard.readText());
      assert.ok(source.includes(`{${JSON.stringify(glyph)}}`));
    }
    const input = playground.getByRole('textbox', { name: 'Current page', exact: true });
    const escaped = 'Review "quoted" <draft> \\ path {expression}';
    await input.fill(escaped);
    await playground.getByRole('button', { name: 'Copy sample' }).click();
    assert.ok((await page.evaluate(() => navigator.clipboard.readText())).includes(JSON.stringify(escaped)));
    assert.equal(await nav.locator('[aria-current]').innerText(), escaped);
    await input.fill('UnbrokenCurrentPage'.repeat(15));
    assert.ok(await nav.evaluate(el => el.scrollWidth <= el.clientWidth));
    await playground.getByRole('button', { name: 'Reset playground' }).click();
    await verifyBreadcrumb(nav);
    await verifyBreadcrumb(page.locator('#breadcrumb-wrapping').getByRole('navigation'), { links: ['Guides and implementation notes'], current: 'InternationalizationAndAccessibleNavigationAcrossApplications' });
    await verifyBreadcrumb(page.locator('#breadcrumb-ellipsis').getByRole('navigation'), { links: ['Archive'], current: 'Release notes', ellipsis: true });
    assert.equal(await page.locator('#breadcrumb-customization .spacedPath').evaluate(el => getComputedStyle(el).columnGap), '16px');
    for (const suffix of ['playground', 'wrapping', 'ellipsis', 'customization']) {
      const section = page.locator(`#breadcrumb-${suffix}`);
      assert.equal(await section.getByRole('button', { name: 'Expand sample' }).getAttribute('aria-expanded'), 'false');
      await section.getByRole('button', { name: 'Copy sample' }).click();
      const source = await page.evaluate(() => navigator.clipboard.readText());
      assert.match(source, /from "@\/components\/ui\/yads-breadcrumb"/);
      assert.match(source, /export default function/);
      assert.doesNotMatch(source, /className="(?:flex|grid|gap-|space-)/);
      await section.getByRole('button', { name: 'Expand sample' }).click();
      await section.getByRole('button', { name: 'Collapse sample' }).click();
    }
    for (const width of [1440, 1024, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${theme}/${width} fits`);
      for (const preview of await page.getByRole('region', { name: 'Live preview', exact: true }).all()) {
        assert.ok(await preview.evaluate(el => el.scrollWidth <= el.clientWidth), `${theme}/${width} preview wraps without scrolling`);
      }
      await page.screenshot({ path: `/tmp/yads-breadcrumb-${theme}-${width}.png`, fullPage: true });
      await page.getByRole('region', { name: 'Breadcrumb parts and props', exact: true }).focus();
      assert.ok(await page.getByRole('region', { name: 'Breadcrumb parts and props', exact: true }).evaluate(el => el === document.activeElement));
      if (width === 390) {
        const navigation = page.getByRole('navigation', { name: 'Page sections', exact: true });
        await navigation.locator('summary').click();
        await navigation.getByRole('link', { name: 'Long paths and wrapping', exact: true }).click();
        assert.equal(await page.evaluate(() => document.activeElement.id), 'breadcrumb-wrapping');
        assert.equal(await navigation.locator('details').getAttribute('open'), null);
        await navigation.locator('summary').click();
        await page.keyboard.press('Escape');
        assert.equal(await navigation.locator('details').getAttribute('open'), null);
        assert.ok(await navigation.locator('summary').evaluate(el => el === document.activeElement));
      }
    }
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.getByRole('navigation', { name: 'On this page', exact: true }).getByRole('link', { name: 'API reference' }).click();
    await page.waitForFunction(() => document.querySelector('nav[aria-label="On this page"] a[href="#breadcrumb-api"]').getAttribute('aria-current') === 'location');
  }
  await page.goto(`${site.url}/breadcrumb/#breadcrumb-wrapping`);
  await page.waitForFunction(() => Math.abs(document.querySelector('#breadcrumb-wrapping').getBoundingClientRect().top - parseFloat(getComputedStyle(document.querySelector('#breadcrumb-wrapping')).scrollMarginTop)) < 5);
  assert.deepEqual(errors, []);
  console.log('Passed Breadcrumb registry isolation, discovery, pinned install/resources, four complete clipboard modules, nav/ordered-list/current-page/decorative semantics, native link keyboard/focus, long content, customization, navigation/fragments/API and light/dark 1440/1024/768/390/320px layouts.');
} finally { await browser?.close(); await site.close(); }
