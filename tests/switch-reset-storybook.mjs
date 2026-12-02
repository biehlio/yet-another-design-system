import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const base = process.argv[2];
if (!base) throw new Error('Pass the built Storybook URL');
const index = await (await fetch(new URL('/index.json', base))).json();
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  for (const theme of ['light', 'dark']) {
    for (const example of [
      'uncontrolled-reset',
      'controlled-reset',
      'external-form',
    ]) {
      const id = `documentation-switch-forms--${example}${theme === 'dark' ? '-dark' : ''}`;
      assert.ok(index.entries[id], `Published focused story: ${id}`);
      await page.goto(
        new URL(`/iframe.html?id=${id}&viewMode=story`, base).href,
      );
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
        `${id} native form play assertions`,
      );
      for (const width of [1280, 390, 320]) {
        await page.setViewportSize({ width, height: 900 });
        assert.ok(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        );
        await page.screenshot({
          path: `/tmp/yads-switch-reset-storybook-${example}-${theme}-${width}.png`,
          fullPage: true,
        });
      }
    }
  }
  assert.deepEqual(errors, []);
  console.log(
    'Passed: focused Switch controlled/uncontrolled reset and external form Storybook plays in both themes, with real submit/invalid events and FormData',
  );
} finally {
  await browser.close();
}
