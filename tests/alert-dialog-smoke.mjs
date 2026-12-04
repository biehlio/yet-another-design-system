import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { registrySchema } from 'shadcn/schema';
import { chromium } from 'playwright-core';
import { serveInputArtifact } from './helpers/input-static-server.mjs';
import { assertAlertDialog, assertControlledAlert, assertAsyncAlert } from './helpers/alert-dialog-contract.mjs';

const item = registrySchema.parse(JSON.parse(readFileSync('registry.json', 'utf8'))).items.find(item => item.name === 'alert-dialog');
assert.deepEqual(item.dependencies, ['@radix-ui/react-alert-dialog@1.2.1', '@fontsource-variable/jetbrains-mono@5.3.0']);
assert.deepEqual(item.files.map(file => file.target), ['@ui/yads-alert-dialog.tsx', '@ui/alert-dialog.module.css']);
for (const file of item.files) {
  assert.equal(execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '--', file.path], { encoding: 'utf8' }).trim(), file.path);
  assert.ok(readFileSync(file.path).length);
}
assert.doesNotMatch(readFileSync(item.files[0].path, 'utf8'), /@\/|\.\.\/|clsx|tailwind|yads-button|react-dialog'/);
assert.doesNotMatch(readFileSync(item.files[1].path, 'utf8'), /@tailwind|var\(--(?!yads-alert-dialog-)/);
const site = await serveInputArtifact('out');
let browser;
console.log(`Alert Dialog built showcase: ${site.url}`);
try {
  browser = await chromium.launch({ channel: 'chrome' });
  const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'], reducedMotion: 'reduce' });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(site.url);
  await page.getByRole('link', { name: 'Alert Dialog', exact: true }).first().click();
  await page.waitForURL(`${site.url}/alert-dialog/`);
  await page.reload();
  const revision = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
  const command = await page.locator('[data-install-command]').innerText();
  assert.equal(command, `pnpm dlx shadcn@4.23.1 add biehlio/yet-another-design-system/alert-dialog#${revision}`);
  await page.getByRole('button', { name: 'Copy command' }).click();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), command);
  const resources = page.getByRole('navigation', { name: 'Alert Dialog resources' });
  for (const [name, path] of [['Storybook setup', '/README.md#storybook-reference'], ['Component source', '/src/components/ui/alert-dialog.tsx'], ['Style source', '/src/components/ui/alert-dialog.module.css']]) assert.equal(await resources.getByRole('link', { name }).getAttribute('href'), `https://github.com/biehlio/yet-another-design-system/blob/${revision}${path}`);
  const ids = ['introduction', 'playground', 'installation', 'controlled', 'async', 'customization', 'accessibility', 'api'];
  for (const id of ids) {
    const section = page.locator(`#alert-dialog-${id}`);
    assert.equal(await section.getAttribute('tabindex'), '-1');
    assert.equal(await section.getByRole('heading').first().getByRole('link').getAttribute('href'), `#alert-dialog-${id}`);
  }
  const playground = page.locator('#alert-dialog-playground');
  await playground.getByRole('textbox', { name: 'Title', exact: true }).fill('Delete these notes?');
  await playground.getByRole('textbox', { name: 'Description', exact: true }).fill('These notes cannot be restored.');
  await assertAlertDialog(page, { title: 'Delete these notes?', description: 'These notes cannot be restored.' });
  for (const field of ['Title', 'Description']) await playground.getByRole('textbox', { name: field, exact: true }).fill(' ');
  await assertAlertDialog(page); // Empty edits retain an accessible fallback.
  await playground.getByRole('button', { name: 'Reset playground' }).click();
  for (const id of ['playground', 'controlled', 'async', 'customization']) {
    const section = page.locator(`#alert-dialog-${id}`);
    assert.equal(await section.getByRole('button', { name: 'Expand sample' }).getAttribute('aria-expanded'), 'false');
    await section.getByRole('button', { name: 'Copy sample' }).click();
    const source = await page.evaluate(() => navigator.clipboard.readText());
    assert.match(source, /from "@\/components\/ui\/yads-alert-dialog"/);
    assert.match(source, /export default function/);
    assert.ok(source.startsWith('"use client";'));
    await section.getByRole('button', { name: 'Expand sample' }).click();
    await section.getByRole('button', { name: 'Collapse sample' }).click();
  }
  for (const theme of ['light', 'dark']) {
    await page.evaluate(value => document.documentElement.className = value, theme);
    for (const width of [1440, 1024, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      await assertAlertDialog(page, { theme });
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${theme}/${width} fits`);
      await page.getByRole('button', { name: 'Delete workspace', exact: true }).click();
      await page.screenshot({ path: `/tmp/yads-alert-dialog-${theme}-${width}.png`, fullPage: true });
      await page.keyboard.press('Escape');
      await page.getByRole('alertdialog').waitFor({ state: 'detached' });
      await page.waitForFunction(() => document.activeElement?.textContent === 'Delete workspace');
      await page.getByRole('region', { name: 'Alert Dialog API', exact: true }).focus();
      assert.ok(await page.getByRole('region', { name: 'Alert Dialog API', exact: true }).evaluate(el => el === document.activeElement));
    }
    await assertControlledAlert(page, page.locator('#alert-dialog-controlled'));
  }
  await assertAsyncAlert(page, page.locator('#alert-dialog-async'));
  await page.getByRole('button', { name: 'Delete workspace', exact: true }).click();
  await page.evaluate(() => document.documentElement.className = 'light');
  await page.waitForFunction(() => document.querySelector('[role="alertdialog"]')?.getAttribute('data-yads-alert-dialog-theme') === 'light');
  await page.keyboard.press('Escape');
  const nav = page.getByRole('navigation', { name: 'Page sections', exact: true });
  await nav.locator('summary').click();
  await nav.getByRole('link', { name: 'Accessibility', exact: true }).click();
  assert.equal(await page.evaluate(() => document.activeElement.id), 'alert-dialog-accessibility');
  assert.equal(await nav.locator('details').getAttribute('open'), null);
  await nav.locator('summary').click();
  await page.keyboard.press('Escape');
  assert.ok(await nav.locator('summary').evaluate(el => el === document.activeElement));
  await page.setViewportSize({ width: 1440, height: 900 });
  const rail = page.getByRole('navigation', { name: 'On this page', exact: true });
  assert.deepEqual(await rail.getByRole('link').evaluateAll(links => links.map(link => link.getAttribute('href'))), ids.map(id => `#alert-dialog-${id}`));
  await rail.getByRole('link', { name: 'API reference' }).click();
  await page.waitForFunction(() => document.querySelector('nav[aria-label="On this page"] a[href="#alert-dialog-api"]').getAttribute('aria-current') === 'location');
  await page.goto(`${site.url}/alert-dialog/#alert-dialog-async`);
  await page.waitForFunction(() => Math.abs(document.querySelector('#alert-dialog-async').getBoundingClientRect().top - parseFloat(getComputedStyle(document.querySelector('#alert-dialog-async')).scrollMarginTop)) < 5);
  assert.deepEqual(errors, []);
  console.log('Passed Alert Dialog isolated manifest, discovery/resources/pinned command/complete source frames, editable/fallback playground, associations/safe cancel/trap/return/Escape/outside persistence, controlled confirm/cancel, async failure/retry/stale cancellation, live portal theme, reduced motion, navigation/fragments/API and both-theme 1440/1024/768/390/320 layouts.');
} finally { await browser?.close(); await site.close(); }
