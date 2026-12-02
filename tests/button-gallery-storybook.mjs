import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { assertGalleryPreviews } from './button-gallery-assertions.mjs';

const base = process.argv[2];
if (!base)
  throw new Error('Pass the current candidate built Storybook base URL');
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.route('**/favicon.ico', (route) => route.fulfill({ status: 204 }));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text());
  });
  for (const [story, theme] of [
    ['gallery', 'light'],
    ['dark', 'dark'],
  ]) {
    const url = new URL('/iframe.html', base);
    url.searchParams.set('id', `components-button-gallery--${story}`);
    url.searchParams.set('viewMode', 'story');
    await page.goto(url.href);
    await page.waitForFunction(() =>
      ['finished', 'errored'].includes(
        window.__STORYBOOK_PREVIEW__?.currentRender?.phase,
      ),
    );
    assert.equal(
      await page.evaluate(
        () => window.__STORYBOOK_PREVIEW__.currentRender.phase,
      ),
      'finished',
      `${story} play assertions pass`,
    );
    await assertGalleryPreviews(page, theme);
    for (const width of [1280, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        `${story} overflow at ${width}`,
      );
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.evaluate(
        () =>
          new Promise((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(resolve)),
          ),
      );
      await page.screenshot({
        path: `/tmp/yads-button-gallery-storybook-${theme}-${width}.png`,
        fullPage: true,
      });
    }
  }
  assert.deepEqual(errors, []);
  console.log(
    'Passed: gallery light/dark Storybook play functions, previews and desktop/narrow layouts',
  );
} finally {
  await browser.close();
}
