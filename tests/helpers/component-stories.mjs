import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { serveInputArtifact } from './input-static-server.mjs';

/** One lifecycle boundary for built component stories and their play assertions. */
export async function verifyComponentStories({ component, stories, verify, screenshots = [] }) {
  const index = JSON.parse(await readFile('storybook-static/index.json', 'utf8'));
  for (const story of stories) assert.ok(index.entries[`components-${component}--${story}`], `Published ${component} story: ${story}`);
  const site = await serveInputArtifact('storybook-static');
  let browser;
  try {
    browser = await chromium.launch({ channel: 'chrome' });
    const page = await browser.newPage({ reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    await page.route('**/favicon.ico', route => route.fulfill({ status: 204 }));
    for (const theme of ['light', 'dark']) for (const story of stories) {
      const url = new URL('/iframe.html', site.url);
      url.searchParams.set('id', `components-${component}--${story}`);
      url.searchParams.set('viewMode', 'story');
      url.searchParams.set('globals', `theme:${theme}`);
      await page.goto(url.href);
      await page.waitForFunction(() => ['finished', 'errored'].includes(window.__STORYBOOK_PREVIEW__?.currentRender?.phase));
      assert.equal(await page.evaluate(() => window.__STORYBOOK_PREVIEW__.currentRender.phase), 'finished', `${component}/${story}/${theme} play assertions`);
      await verify(page, story, theme);
      for (const width of [1440, 390, 320]) {
        await page.setViewportSize({ width, height: 900 });
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${component}/${story}/${theme}/${width} fits`);
        if (screenshots.includes(story)) await page.screenshot({ path: `/tmp/yads-${component}-storybook-${story}-${theme}-${width}.png`, fullPage: true });
      }
    }
    assert.deepEqual(errors, []);
  } finally { await browser?.close(); await site.close(); }
}
