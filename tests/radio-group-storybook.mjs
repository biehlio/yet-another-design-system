import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { serveInputArtifact } from './helpers/input-static-server.mjs';

const server = await serveInputArtifact('storybook-static');
console.log(`Radio Group built Storybook: ${server.url}`);
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await page.route('**/favicon.ico', route => route.fulfill({ status: 204 }));
  const stories = ['selection', 'disabled', 'invalid', 'horizontal', 'keyboard-and-ref', 'helper-and-error', 'native-form', 'playground', 'dark'];
  for (const theme of ['light', 'dark']) {
    for (const story of stories) {
      const url = new URL('/iframe.html', server.url);
      url.searchParams.set('id', `components-radio-group--${story}`);
      url.searchParams.set('viewMode', 'story');
      url.searchParams.set('globals', `theme:${theme}`);
      await page.goto(url.href);
      await page.waitForFunction(() => ['finished', 'errored'].includes(window.__STORYBOOK_PREVIEW__?.currentRender?.phase));
      assert.equal(await page.evaluate(() => window.__STORYBOOK_PREVIEW__.currentRender.phase), 'finished', `${story}/${theme} play assertions`);
      const input = page.getByRole('radio').first();
      await input.waitFor();
      // Dark is a fixed reference; all other stories follow the toolbar theme.
      assert.equal(await input.evaluate(el => getComputedStyle(el).backgroundColor), theme === 'dark' || story === 'dark' ? 'rgb(32, 34, 29)' : 'rgb(247, 247, 239)', `${story}/${theme} scoped color`);
      for (const width of [1440, 390, 320]) {
        await page.setViewportSize({ width, height: 900 });
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${story}/${theme}/${width} overflow`);
        if (['selection', 'invalid', 'dark', 'playground'].includes(story)) await page.screenshot({ path: `/tmp/yads-radio-group-storybook-${story}-${theme}-${width}.png`, fullPage: true });
      }
    }
  }
  assert.deepEqual(errors, []);
  console.log('Passed nine Radio Group stories in both themes, all play functions, fixed Dark reference, and 1440/390/320 layouts.');
} finally { await browser.close(); await server.close(); }
