import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { assertDialog } from './dialog-assertions.mjs';

const base = process.argv[2];
if (!base) throw new Error('Pass a current built showcase URL');
const sections = [
  ['dialog-introduction', 'Introduction'],
  ['dialog-playground', 'Usage playground'],
  ['dialog-installation', 'Installation'],
  ['dialog-confirmation', 'Controlled confirmation'],
  ['dialog-customization', 'Customization'],
  ['dialog-accessibility', 'Accessibility'],
  ['dialog-api', 'API reference'],
  ['dialog-responsive', 'Responsive behavior'],
];
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'], reducedMotion: 'reduce' });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(new URL('/dialog/', base).href);
  await page.getByRole('heading', { name: 'Dialog', exact: true }).waitFor();
  for (const theme of ['light', 'dark']) {
    await page.evaluate(value => { document.documentElement.className = value; }, theme);
    for (const width of [1440, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 850 });
      await assertDialog(page, { theme });
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `No overflow at ${width}`);
      await page.getByRole('button', { name: 'About workspace' }).click();
      await page.screenshot({ path: `/tmp/yads-dialog-${theme}-${width}.png`, fullPage: true });
      await page.keyboard.press('Escape');
    }
  }
  // Live theme updates must reach an already-open body portal.
  await page.getByRole('button', { name: 'About workspace' }).click();
  await page.evaluate(() => { document.documentElement.className = 'light'; });
  await page.waitForFunction(() => document.querySelector('[role="dialog"]')?.getAttribute('data-yads-dialog-theme') === 'light');
  await page.keyboard.press('Escape');
  await page.setViewportSize({ width: 1440, height: 900 });
  const rail = page.getByRole('navigation', { name: 'On this page', exact: true });
  assert.equal(await page.locator('#dialog').getAttribute('aria-labelledby'), 'dialog-title');
  assert.equal(await page.locator('#dialog-title a').getAttribute('href'), '#dialog-introduction');
  assert.deepEqual(await rail.getByRole('link').allTextContents(), sections.map(([, label]) => label));
  assert.deepEqual(await rail.getByRole('link').evaluateAll(links => links.map(link => link.getAttribute('href'))), sections.map(([id]) => `#${id}`));
  for (const link of await rail.getByRole('link').all()) {
    const href = await link.getAttribute('href');
    assert.equal(await page.locator(href).count(), 1, `Section target ${href}`);
    await link.click();
    assert.equal(new URL(page.url()).hash, href);
  }
  await page.setViewportSize({ width: 390, height: 850 });
  const menu = page.getByRole('navigation', { name: 'Page sections' });
  const summary = menu.locator('summary');
  await summary.click();
  assert.deepEqual(await menu.getByRole('link').allTextContents(), sections.map(([, label]) => label));
  assert.deepEqual(await menu.getByRole('link').evaluateAll(links => links.map(link => link.getAttribute('href'))), sections.map(([id]) => `#${id}`));
  await menu.getByRole('link', { name: 'Accessibility', exact: true }).click();
  assert.equal(await page.locator('#dialog-accessibility').evaluate(el => el === document.activeElement), true);
  assert.equal(await menu.locator('details').getAttribute('open'), null);
  await summary.click();
  await page.keyboard.press('Escape');
  assert.equal(await summary.evaluate(el => el === document.activeElement), true);
  assert.equal(await menu.locator('details').getAttribute('open'), null);
  await page.getByRole('button', { name: 'Copy command', exact: true }).click();
  assert.match(await page.evaluate(() => navigator.clipboard.readText()), /^pnpm dlx shadcn@4\.23\.1 add biehlio\/yet-another-design-system\/dialog#[a-f0-9]{40}$/);
  const resources = page.getByRole('navigation', { name: 'Dialog resources' });
  assert.match(await resources.getByRole('link', { name: 'Component source' }).getAttribute('href'), /\/blob\/[a-f0-9]{40}\/src\/components\/ui\/yads-dialog\.tsx$/);
  assert.deepEqual(errors, []);
  console.log('Passed: Dialog documentation, name/description, modal focus trap/return, Escape/close/outside, controlled completion, live portal themes, reduced motion, responsive boundaries and section navigation.');
} finally { await browser.close(); }
