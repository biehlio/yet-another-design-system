import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const base = process.argv[2];
if (!base) throw new Error('Pass the current built Storybook URL');
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.route('**/favicon.ico', (route) => route.fulfill({ status: 204 }));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  for (const theme of ['light', 'dark']) {
    await page.goto(new URL(`/iframe.html?id=components-button-links--${theme === 'light' ? 'contract' : 'dark'}&viewMode=story`, base).href);
    await page.waitForFunction(() => ['finished', 'errored'].includes(window.__STORYBOOK_PREVIEW__?.currentRender?.phase));
    assert.equal(await page.evaluate(() => window.__STORYBOOK_PREVIEW__.currentRender.phase), 'finished', `${theme} link play assertions`);
    const output = page.getByLabel('Activations');
    const baseline = Number(await output.innerText());
    assert.equal(baseline, 2, 'Play verified suppressed child handlers and one enabled composed click');
    assert.equal(await page.locator('[data-story-theme]').getAttribute('data-story-theme'), theme);
    const disabled = page.getByRole('link', { name: 'Disabled link' });
    const pending = page.getByRole('link', { name: 'Pending link', exact: true });
    const disabledPending = page.getByRole('link', { name: 'Disabled pending link' });
    for (const link of [disabled, pending, disabledPending]) {
      await page.evaluate(() => { location.hash = ''; });
      await link.click({ force: true });
      await link.click({ button: 'middle', force: true });
      await link.focus();
      await page.keyboard.press('Enter');
      await page.keyboard.press('Space');
      await link.evaluate((el) => el.click());
      assert.equal(new URL(page.url()).hash, '');
      assert.equal(Number(await output.innerText()), baseline);
    }
    await page.getByRole('link', { name: 'Enabled link' }).focus();
    await page.keyboard.press('Tab');
    assert.equal(await pending.evaluate((el) => el === document.activeElement), true, 'Disabled skipped, pending retained in tab order');
    await page.getByRole('button', { name: 'Toggle pending' }).click();
    await pending.focus();
    await page.keyboard.press('Enter');
    assert.equal(new URL(page.url()).hash, '#pending-target');
    assert.equal(Number(await output.innerText()), baseline + 4, 'Enabled child capture, key and click handlers restored');
    const enabled = page.getByRole('link', { name: 'Enabled link' });
    await enabled.click();
    assert.equal(new URL(page.url()).hash, '#link-target');
    await page.evaluate(() => { location.hash = ''; });
    await enabled.focus();
    await page.keyboard.press('Enter');
    assert.equal(new URL(page.url()).hash, '#link-target');
    await page.getByRole('button', { name: 'Native enabled' }).click();
    assert.equal(Number(await output.innerText()), baseline + 9);
    assert.equal(await page.getByRole('button', { name: 'Native disabled' }).isDisabled(), true);
    for (const width of [1280, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      await page.screenshot({ path: `/tmp/yads-button-links-storybook-${theme}-${width}.png`, fullPage: true });
    }
  }
  assert.deepEqual(errors, []);
  console.log('Passed: link Slot/child handlers, semantics, pointer/keyboard navigation, pending restoration and native buttons in Storybook');
} finally {
  await browser.close();
}
