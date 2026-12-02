import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { assertSwitchSubmission } from './switch-forms-assertions.mjs';
import { assertSwitchRequired } from './switch-required-assertions.mjs';

const base = process.argv[2];
if (!base) throw new Error('Pass the built documentation URL');
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const page = await browser.newPage({
    reducedMotion: 'reduce',
    viewport: { width: 1440, height: 900 },
  });
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  const sections = [
    ['switch-submission', 'Native form submission'],
    ['switch-required', 'Required validation'],
  ];
  for (const theme of ['Light', 'Dark']) {
    await page.goto(new URL('/switch/', base).href);
    await page.getByRole('button', { name: 'Toggle theme' }).click();
    await page.getByRole('menuitem', { name: theme, exact: true }).click();
    await page.locator(`html.${theme.toLowerCase()}`).waitFor();
    const submission = page.getByRole('region', {
      name: 'Native form submission',
      exact: true,
    });
    await assertSwitchSubmission(
      page,
      submission.getByRole('region', { name: 'Live preview', exact: true }),
    );
    const required = page.getByRole('region', {
      name: 'Required validation',
      exact: true,
    });
    const preview = required.getByRole('region', {
      name: 'Live preview',
      exact: true,
    });
    await assertSwitchRequired(page, preview);
    await preview
      .getByRole('checkbox', { name: 'Disable required setting', exact: true })
      .uncheck();
    await preview.getByRole('switch').click();
    await preview
      .getByRole('button', { name: 'Submit required setting', exact: true })
      .click();
    await preview.getByRole('alert').waitFor();
    for (const width of [1440, 1024, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      for (const [id, name] of sections) {
        const section = page.getByRole('region', { name, exact: true });
        if (width >= 1280) {
          await page
            .getByRole('navigation', { name: 'On this page', exact: true })
            .getByRole('link', { name, exact: true })
            .click();
        } else {
          const menu = page.getByRole('navigation', {
            name: 'Page sections',
            exact: true,
          });
          await menu.locator('summary').click();
          await menu.getByRole('link', { name, exact: true }).click();
          assert.equal(
            await section.evaluate((node) => node === document.activeElement),
            true,
          );
        }
        assert.equal(new URL(page.url()).hash, `#${id}`);
        assert.equal(
          await section
            .getByRole('heading')
            .getByRole('link')
            .getAttribute('href'),
          `#${id}`,
        );
        await page.waitForFunction(
          (id) =>
            document
              .querySelector(
                'nav[aria-label="On this page"] a[aria-current="location"]',
              )
              ?.getAttribute('href') === `#${id}`,
          id,
        );
        await section
          .getByRole('button', { name: 'Expand source', exact: true })
          .click();
        assert.ok(
          await page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          `${theme}/${width}/${id}: no document overflow`,
        );
        const live = section.getByRole('region', {
          name: 'Live preview',
          exact: true,
        });
        assert.ok(
          await live.evaluate((node) => node.scrollWidth <= node.clientWidth),
        );
        await section
          .getByRole('button', { name: 'Collapse source', exact: true })
          .click();
        await section.screenshot({
          path: `/tmp/yads-switch-forms-docs-${id}-${theme.toLowerCase()}-${width}.png`,
        });
      }
    }
    await page.setViewportSize({ width: 1440, height: 900 });
  }
  assert.deepEqual(errors, []);
  console.log(
    'Passed: native Switch submission/omission and required invalid/valid/disabled behavior, real submit/invalid events, focus/feedback, new desktop/mobile anchors and wrapping in both themes at 1440/1024/768/390/320',
  );
} finally {
  await browser.close();
}
