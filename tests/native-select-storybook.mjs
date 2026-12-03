import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { serveNativeSelectArtifact } from './helpers/native-select-static-server.mjs';

const server = await serveNativeSelectArtifact('storybook-static');
console.log(`Native Select built Storybook: ${server.url}`);
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await page.route('**/favicon.ico', route => route.fulfill({ status: 204 }));
  const stories = ['status', 'disabled', 'invalid', 'keyboard-and-ref', 'groups-and-disabled-options', 'helper-and-error', 'native-form', 'native-size-and-multiple', 'playground', 'dark'];
  for (const theme of ['light', 'dark']) {
    for (const story of stories) {
      const url = new URL('/iframe.html', server.url);
      url.searchParams.set('id', `components-native-select--${story}`);
      url.searchParams.set('viewMode', 'story');
      url.searchParams.set('globals', `theme:${theme}`);
      await page.goto(url.href);
      await page.waitForFunction(() => ['finished', 'errored'].includes(window.__STORYBOOK_PREVIEW__?.currentRender?.phase));
      assert.equal(await page.evaluate(() => window.__STORYBOOK_PREVIEW__.currentRender.phase), 'finished', `${story}/${theme} play assertions`);
      const select = page.locator('select').first();
      await select.waitFor();
      // Dark is a fixed reference; all other stories follow the toolbar theme.
      assert.equal(await select.evaluate(el => getComputedStyle(el).backgroundColor), theme === 'dark' || story === 'dark' ? 'rgb(32, 34, 29)' : 'rgb(247, 247, 239)', `${story}/${theme} scoped color`);
      for (const width of [1440, 390, 320]) {
        await page.setViewportSize({ width, height: 900 });
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${story}/${theme}/${width} overflow`);
        if (['status', 'invalid', 'dark'].includes(story)) await page.screenshot({ path: `/tmp/yads-native-select-storybook-${story}-${theme}-${width}.png`, fullPage: true });
      }
    }
  }
  assert.deepEqual(errors, []);
  console.log('Passed Native Select stories in both themes, all play functions, fixed Dark reference, and 1440/390/320 layouts.');
} finally { await browser.close(); await server.close(); }
