import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { withLabelStaticSite } from './helpers/label-static-server.mjs';

await withLabelStaticSite('storybook-static', async base => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const page = await browser.newPage({ reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    for (const theme of ['light', 'dark']) {
      for (const story of ['usage', 'required-and-helper-text', 'customization', 'native-props-and-ref', 'dark']) {
        const url = new URL('/iframe.html', base);
        url.searchParams.set('id', `components-label--${story}`);
        url.searchParams.set('viewMode', 'story');
        url.searchParams.set('globals', `theme:${theme}`);
        await page.goto(url.href);
        await page.waitForFunction(() => ['finished', 'errored'].includes(window.__STORYBOOK_PREVIEW__?.currentRender?.phase));
        assert.equal(await page.evaluate(() => window.__STORYBOOK_PREVIEW__.currentRender.phase), 'finished', `${theme}/${story} play assertions pass`);
        const actualTheme = story === 'dark' ? 'dark' : theme;
        const label = page.locator('#storybook-root label').first();
        assert.equal(await label.evaluate(el => getComputedStyle(el).color), actualTheme === 'dark' ? 'rgb(238, 238, 226)' : 'rgb(18, 18, 18)');
        for (const width of [1440, 390, 320]) {
          await page.setViewportSize({ width, height: 900 });
          assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${theme}/${story}/${width} overflow`);
          await page.screenshot({ path: `/tmp/yads-label-storybook-${theme}-${story}-${width}.png`, fullPage: true });
        }
      }
    }
    assert.deepEqual(errors, []);
    console.log('Passed: five Label stories in both themes, completed play assertions, scoped styles and 1440/390/320 layouts.');
  } finally {
    await browser.close();
  }
});
