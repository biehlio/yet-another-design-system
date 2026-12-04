import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { registrySchema } from 'shadcn/schema';
import { chromium } from 'playwright-core';
import { serveInputArtifact } from './helpers/input-static-server.mjs';
import { choosePlaygroundOption } from './helpers/playground-choice.mjs';
import { verifyAlertTheme, verifyAlertLayout, verifyAlertForm } from './helpers/alert-contract.mjs';

const item = registrySchema.parse(JSON.parse(readFileSync('registry.json', 'utf8'))).items.find(item => item.name === 'alert');
assert.deepEqual(item.dependencies, ['@fontsource-variable/jetbrains-mono@5.3.0']);
assert.deepEqual(item.files.map(file => file.target), ['@ui/yads-alert.tsx', '@ui/alert.module.css']);
assert.ok(!item.registryDependencies?.length);
for (const file of item.files) {
  assert.equal(execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '--', file.path], { encoding: 'utf8' }).trim(), file.path);
  assert.ok(readFileSync(file.path).length);
}
assert.doesNotMatch(readFileSync(item.files[0].path, 'utf8'), /@\/|\.\.\/|clsx|tailwind|radix|lucide/);
assert.doesNotMatch(readFileSync(item.files[1].path, 'utf8'), /@tailwind|var\(--(?!yads-alert-)/);
const site = await serveInputArtifact('out');
let browser;
console.log(`Alert built showcase: ${site.url}`);
try {
  browser = await chromium.launch({ channel: 'chrome' });
  const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'], reducedMotion: 'reduce' });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(site.url);
  await page.getByRole('link', { name: 'Alert', exact: true }).first().click();
  await page.waitForURL(`${site.url}/alert/`);
  await page.reload();
  const revision = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
  const command = `pnpm dlx shadcn@4.23.1 add biehlio/yet-another-design-system/alert#${revision}`;
  assert.equal(await page.locator('[data-install-command]').innerText(), command);
  await page.getByRole('button', { name: 'Copy command' }).click();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), command);
  for (const [name, path] of [['Storybook setup', '/README.md#storybook-reference'], ['Component source', '/src/components/ui/alert.tsx'], ['Style source', '/src/components/ui/alert.module.css']]) {
    assert.equal(await page.getByRole('link', { name, exact: true }).getAttribute('href'), `https://github.com/biehlio/yet-another-design-system/blob/${revision}${path}`);
  }
  assert.equal(await page.getByRole('link', { name: 'shadcn reference' }).getAttribute('href'), 'https://ui.shadcn.com/docs/components/alert');
  for (const suffix of ['introduction', 'playground', 'installation', 'layouts', 'destructive', 'form', 'customization', 'accessibility', 'api']) {
    const section = page.locator(`#alert-${suffix}`);
    assert.equal(await section.getAttribute('tabindex'), '-1');
    assert.equal(await section.getByRole('heading').first().getByRole('link').getAttribute('href'), `#alert-${suffix}`);
  }
  const playground = page.locator('#alert-playground');
  const preview = playground.getByRole('region', { name: 'Live preview', exact: true });
  for (const theme of ['Light', 'Dark']) {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.getByRole('button', { name: 'Toggle theme' }).click();
    await page.getByRole('menuitem', { name: theme, exact: true }).click();
    await playground.getByRole('button', { name: 'Reset playground' }).click();
    for (const variant of ['default', 'destructive']) {
      await choosePlaygroundOption(playground, 'Variant', variant);
      for (const role of ['alert', 'status', 'region']) {
        await choosePlaygroundOption(playground, 'Semantics', role);
        for (const content of ['both', 'title', 'description']) {
          await choosePlaygroundOption(playground, 'Content', content);
          const notice = preview.getByRole(role);
          await verifyAlertTheme(notice, theme.toLowerCase(), variant === 'destructive');
          await verifyAlertLayout(notice);
          assert.equal(await notice.getAttribute('tabindex'), null);
          assert.equal(await notice.getAttribute('aria-live'), null, 'No conflicting live prop imposed');
          assert.equal(await notice.locator(':scope > div').count(), content === 'both' ? 2 : 1);
        }
      }
    }
    await playground.getByRole('checkbox', { name: 'Decorative icon' }).uncheck();
    await verifyAlertLayout(preview.getByRole('region'), false);
    await playground.getByRole('textbox', { name: 'Title', exact: true }).fill('Review "quoted" <notes> & \\ details');
    await choosePlaygroundOption(playground, 'Content', 'both');
    await playground.getByRole('button', { name: 'Copy sample' }).click();
    assert.ok((await page.evaluate(() => navigator.clipboard.readText())).includes(JSON.stringify('Review "quoted" <notes> & \\ details')));
    await playground.getByRole('textbox', { name: 'Title', exact: true }).fill('LongUnbrokenReview'.repeat(30));
    await playground.getByRole('checkbox', { name: 'Decorative icon' }).check();
    await verifyAlertForm(page.locator('#alert-form'));
    const destructive = page.locator('#alert-destructive').getByRole('alert');
    await verifyAlertTheme(destructive, theme.toLowerCase(), true);
    assert.equal(await destructive.getByRole('listitem').count(), 2);
    const custom = page.locator('#alert-customization').getByRole('region', { name: 'Review window', exact: true });
    assert.equal(await custom.evaluate(el => getComputedStyle(el).borderInlineStartWidth), '6px');
    for (const suffix of ['playground', 'layouts', 'destructive', 'form', 'customization']) {
      const section = page.locator(`#alert-${suffix}`);
      assert.equal(await section.getByRole('button', { name: 'Expand sample' }).getAttribute('aria-expanded'), 'false');
      await section.getByRole('button', { name: 'Copy sample' }).click();
      const source = await page.evaluate(() => navigator.clipboard.readText());
      assert.match(source, /from "@\/components\/ui\/yads-alert"/);
      assert.match(source, /export default function/);
      assert.ok(source.startsWith("'use client';"));
      assert.doesNotMatch(source, /from ['"](?:lucide|@\/components\/ui\/(?!yads-alert))/);
      await section.getByRole('button', { name: 'Expand sample' }).click();
      await section.getByRole('button', { name: 'Collapse sample' }).click();
    }
    for (const width of [1440, 1024, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${theme}/${width} fits`);
      await verifyAlertLayout(preview.getByRole('region'));
      await page.screenshot({ path: `/tmp/yads-alert-${theme}-${width}.png`, fullPage: true });
      const table = page.getByRole('region', { name: 'Alert props', exact: true });
      await table.focus();
      assert.ok(await table.evaluate(el => el === document.activeElement));
      if (width === 390) {
        const nav = page.getByRole('navigation', { name: 'Page sections', exact: true });
        await nav.locator('summary').click();
        await nav.getByRole('link', { name: 'Form result', exact: true }).click();
        assert.equal(await page.evaluate(() => document.activeElement.id), 'alert-form');
        assert.equal(await nav.locator('details').getAttribute('open'), null);
        await nav.locator('summary').click();
        await page.keyboard.press('Escape');
        assert.equal(await nav.locator('details').getAttribute('open'), null);
        assert.ok(await nav.locator('summary').evaluate(el => el === document.activeElement));
      }
    }
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.getByRole('navigation', { name: 'On this page', exact: true }).getByRole('link', { name: 'API reference' }).click();
    await page.waitForFunction(() => document.querySelector('nav[aria-label="On this page"] a[href="#alert-api"]').getAttribute('aria-current') === 'location');
    await playground.getByRole('button', { name: 'Reset playground' }).click();
    assert.equal(await playground.getByRole('textbox', { name: 'Title', exact: true }).inputValue(), 'Changes saved');
  }
  await page.goto(`${site.url}/alert/#alert-form`);
  await page.waitForFunction(() => Math.abs(document.querySelector('#alert-form').getBoundingClientRect().top - parseFloat(getComputedStyle(document.querySelector('#alert-form')).scrollMarginTop)) < 5);
  assert.deepEqual(errors, []);
  console.log('Passed Alert isolation/discovery, pinned install/resources/copy, all variant/role/content/icon controls, escaped/long titles, form constraints/Enter/reset, customization, navigation/API/fragments and light/dark 1440/1024/768/390/320px layouts. DOM semantics only; no screen-reader announcement claims.');
} finally { await browser?.close(); await site.close(); }
