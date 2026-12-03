import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { serveInputArtifact } from './helpers/input-static-server.mjs';

const server = await serveInputArtifact('storybook-static');
console.log(`Slider built Storybook: ${server.url}`);
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await page.route('**/favicon.ico', route => route.fulfill({ status: 204 }));
  for (const theme of ['light', 'dark']) {
    for (const story of ['single', 'range', 'disabled', 'vertical', 'keyboard-and-ref', 'native-form', 'playground', 'help-and-error', 'dark']) {
      const url = new URL('/iframe.html', server.url);
      url.searchParams.set('id', `components-slider--${story}`);
      url.searchParams.set('viewMode', 'story');
      url.searchParams.set('globals', `theme:${theme}`);
      await page.goto(url.href);
      await page.waitForFunction(() => ['finished', 'errored'].includes(window.__STORYBOOK_PREVIEW__?.currentRender?.phase));
      assert.equal(await page.evaluate(() => window.__STORYBOOK_PREVIEW__.currentRender.phase), 'finished', `${story}/${theme} play assertions`);
      const thumb = page.getByRole('slider').first();
      await thumb.waitFor();
      assert.equal(await thumb.evaluate(el => getComputedStyle(el).backgroundColor), theme === 'dark' || story === 'dark' ? 'rgb(32, 34, 29)' : 'rgb(247, 247, 239)');
      for (const width of [1440, 390, 320]) {
        await page.setViewportSize({ width, height: 900 });
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${story}/${theme}/${width} overflow`);
        if (['single', 'range', 'dark', 'playground'].includes(story)) await page.screenshot({ path: `/tmp/yads-slider-storybook-${story}-${theme}-${width}.png`, fullPage: true });
      }
    }
  }
  assert.deepEqual(errors, []);
  console.log('Passed nine Slider stories in both themes, play functions, fixed Dark reference, 1440/390/320 layouts.');
} finally { await browser.close(); await server.close(); }
