import assert from 'node:assert/strict';
import { mkdir, readFile } from 'node:fs/promises';
import { chromium } from 'playwright-core';
import { serveInputArtifact } from './helpers/input-static-server.mjs';
import { assertRatio, verifyContent, verifyComposition } from './helpers/aspect-ratio-contract.mjs';
const stories = ['default', 'square', 'wide', 'portrait', 'custom', 'dynamic', 'decorative-media', 'interactive-content', 'composition', 'playground', 'dark'];
const index = JSON.parse(await readFile('storybook-static/index.json', 'utf8'));
for (const story of stories) assert.ok(index.entries[`components-aspect-ratio--${story}`]);
await mkdir('/tmp/yads-aspect-ratio-evidence', { recursive: true });
const site = await serveInputArtifact('storybook-static');
let browser;
console.log(`Aspect Ratio built Storybook: ${site.url}`);
try {
  browser = await chromium.launch({ channel: 'chrome' });
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await page.route('**/favicon.ico', route => route.fulfill({ status: 204 }));
  for (const theme of ['light', 'dark']) for (const story of stories) {
    await page.goto(`${site.url}/iframe.html?id=components-aspect-ratio--${story}&viewMode=story&globals=theme:${theme}`);
    await page.waitForFunction(() => ['finished', 'errored'].includes(window.__STORYBOOK_PREVIEW__?.currentRender?.phase));
    assert.equal(await page.evaluate(() => window.__STORYBOOK_PREVIEW__.currentRender.phase), 'finished', `${story}/${theme} play assertions`);
    for (const width of [1440, 1024, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      const basic = page.locator('[data-story-ratio]');
      if (await basic.count()) await assertRatio(basic, Number(await basic.getAttribute('data-story-ratio')));
      if (story === 'interactive-content') await verifyContent(page.locator('#storybook-root'));
      if (story === 'composition') await verifyComposition(page.locator('#storybook-root'));
      if (story === 'decorative-media') await assertRatio(page.locator('[data-default-preview]'), 1);
      if (story === 'playground') await assertRatio(page.locator('[data-ratio-preview]'), 16 / 9);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${story}/${theme}/${width} fits`);
      if ([1440, 320].includes(width)) await page.screenshot({ path: `/tmp/yads-aspect-ratio-evidence/story-${story}-${theme}-${width}.png`, fullPage: true });
    }
  }
  assert.deepEqual(errors, []);
  console.log('Passed 11 Aspect Ratio stories in both themes with completed play assertions, ratio measurements, dynamic width/ratio, keyboard/ref/composition/focus and 1440/1024/768/390/320px layouts.');
} finally { await browser?.close(); await site.close(); }
