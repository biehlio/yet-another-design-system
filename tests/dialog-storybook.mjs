import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const base = process.argv[2];
if (!base) throw new Error('Pass the current built Storybook URL');
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await page.route('**/favicon.ico', route => route.fulfill({ status: 204 }));
  for (const story of ['information', 'keyboard', 'controlled-confirmation', 'dark', 'long-content', 'initially-open']) {
    const url = new URL('/iframe.html', base);
    url.searchParams.set('id', `components-dialog--${story}`);
    url.searchParams.set('viewMode', 'story');
    await page.goto(url.href);
    await page.waitForFunction(() => ['finished', 'errored'].includes(window.__STORYBOOK_PREVIEW__?.currentRender?.phase));
    assert.equal(await page.evaluate(() => window.__STORYBOOK_PREVIEW__.currentRender.phase), 'finished', `${story} play assertions`);
    if (['information', 'dark'].includes(story)) await page.getByRole('button', { name: 'About workspace' }).click();
    if (story === 'long-content') await page.getByRole('button', { name: 'Read project notes' }).click();
    if (['information', 'dark', 'long-content', 'initially-open'].includes(story)) {
      const dialog = page.getByRole('dialog');
      await dialog.waitFor();
      const theme = story === 'dark' ? 'dark' : 'light';
      assert.equal(await dialog.getAttribute('data-yads-dialog-theme'), theme);
      assert.equal(await dialog.evaluate(el => el.parentElement === document.body), true);
      assert.equal(await dialog.evaluate(el => getComputedStyle(el).backgroundColor), theme === 'dark' ? 'rgb(32, 34, 29)' : 'rgb(247, 247, 239)');
      for (const width of [1280, 390, 320]) {
        await page.setViewportSize({ width, height: 720 });
        const box = await dialog.boundingBox();
        assert.ok(box.x >= 15 && box.x + box.width <= width - 15);
        assert.ok(box.y >= 15 && box.y + box.height <= 705);
        if (story === 'long-content') assert.ok(await dialog.evaluate(el => el.scrollHeight > el.clientHeight));
        await page.screenshot({ path: `/tmp/yads-dialog-storybook-${story}-${width}.png`, fullPage: true });
      }
      await page.keyboard.press('Escape');
    }
  }
  assert.deepEqual(errors, []);
  console.log('Passed: six Dialog stories, keyboard/controlled play assertions, scoped dark body portal, initially-open/long-content and mobile/reduced-motion boundaries.');
} finally { await browser.close(); }
