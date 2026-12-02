import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const base = process.argv[2];
if (!base) throw new Error('Pass the current built Storybook URL');
const index = await (await fetch(new URL('/index.json', base))).json();
const stories = Object.values(index.entries).filter(entry => entry.type === 'story' && entry.id.startsWith('components-checkbox--'));
assert.equal(stories.length, 12);
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.route('**/favicon.ico', route => route.fulfill({ status: 204 }));
  for (const theme of ['light', 'dark']) {
    for (const story of stories) {
      const url = new URL('/iframe.html', base);
      url.searchParams.set('id', story.id);
      url.searchParams.set('viewMode', 'story');
      url.searchParams.set('globals', `theme:${theme}`);
      await page.goto(url.href);
      await page.waitForFunction(() => ['finished', 'errored'].includes(window.__STORYBOOK_PREVIEW__?.currentRender?.phase));
      assert.equal(await page.evaluate(() => window.__STORYBOOK_PREVIEW__.currentRender.phase), 'finished', `${story.id} ${theme} play passes`);
      assert.equal(await page.locator('#storybook-root').getByRole('checkbox').count() > 0, true);
      for (const width of [1280, 390, 320]) {
        await page.setViewportSize({ width, height: 900 });
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `${story.id} ${theme} overflow at ${width}`);
        if (['components-checkbox--checked', 'components-checkbox--select-all', 'components-checkbox--forms'].includes(story.id)) await page.screenshot({ path: `/tmp/yads-checkbox-storybook-${story.id}-${theme}-${width}.png`, fullPage: true });
      }
      await page.setViewportSize({ width: 1280, height: 900 });
    }
  }
  assert.deepEqual(errors, []);
  console.log('Passed: all 12 Checkbox stories and play assertions in light/dark at 1280/390/320px.');
} finally { await browser.close(); }
