import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import {
  assertGalleryPreviews,
  gallerySections,
} from './button-gallery-assertions.mjs';

const base = process.argv[2];
if (!base) throw new Error('Pass the current candidate documentation base URL');
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const context = await browser.newContext({
    permissions: ['clipboard-read', 'clipboard-write'],
    reducedMotion: 'reduce',
  });
  const page = await context.newPage();
  page.setDefaultTimeout(5000);
  await page.goto(new URL('/button/', base).href);
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await assertGalleryPreviews(page);
  for (const [id, name] of gallerySections) {
    const section = page.getByRole('region', { name, exact: true });
    await section
      .getByRole('heading', { name, exact: true })
      .getByRole('link')
      .click();
    assert.equal(new URL(page.url()).hash, `#${id}`);
    assert.ok(
      await section.evaluate((el) => el.getBoundingClientRect().top >= 0),
      'Heading target is not above the viewport',
    );
    const expand = section.getByRole('button', { name: 'Expand source' });
    assert.equal(await expand.getAttribute('aria-expanded'), 'false');
    await section.getByRole('button', { name: 'Copy source' }).focus();
    await page.keyboard.press('Enter');
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    assert.match(copied, /from "@\/components\/ui\/yads-button"/);
    assert.match(copied, /export default function Example\(\)/);
    assert.match(copied, /\n}\n$/);
    const source = section.getByRole('region', { name: 'React source' });
    assert.notEqual(
      (await source.innerText()).trim(),
      copied.trim(),
      'Collapsed excerpt is shorter than the complete copy',
    );
    await expand.focus();
    await page.keyboard.press('Space');
    assert.equal(
      (await source.innerText()).trim(),
      copied.trim(),
      'Expanded source matches the complete clipboard module',
    );
    const other = page.getByRole('region', {
      name: name === 'Variants' ? 'Sizes' : 'Variants',
      exact: true,
    });
    assert.equal(
      await other
        .getByRole('button', { name: 'Expand source' })
        .getAttribute('aria-expanded'),
      'false',
      'Frames expand independently',
    );
    await section.getByRole('button', { name: 'Collapse source' }).click();
    await page.goto(new URL(`/button/#${id}`, base).href);
    await page.getByRole('heading', { name, exact: true }).waitFor();
    assert.ok(
      await section.evaluate((el) => el.getBoundingClientRect().top >= 0),
      'Direct fragment navigation exposes the heading',
    );
  }
  for (const theme of ['Light', 'Dark']) {
    await page.getByRole('button', { name: 'Toggle theme' }).click();
    await page.getByRole('menuitem', { name: theme, exact: true }).click();
    await page.locator(`html.${theme.toLowerCase()}`).waitFor();
    await page.getByRole('menu').waitFor({ state: 'hidden' });
    await assertGalleryPreviews(page, theme.toLowerCase());
    for (const width of [1440, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        `${theme} gallery document overflow at ${width}`,
      );
      for (const [, name] of gallerySections) {
        const section = page.getByRole('region', { name, exact: true });
        const preview = section.getByRole('region', { name: 'Live preview' });
        assert.ok(
          await preview.evaluate((el) => el.scrollWidth <= el.clientWidth),
          `${name} preview group wraps at ${width}`,
        );
        const source = section.getByRole('region', { name: 'React source' });
        const colors = await source
          .locator('span')
          .evaluateAll((nodes) => [
            ...new Set(nodes.map((node) => getComputedStyle(node).color)),
          ]);
        assert.ok(
          colors.length >= 3,
          `${name} syntax highlighting remains readable in ${theme}`,
        );
      }
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.evaluate(
        () =>
          new Promise((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(resolve)),
          ),
      );
      await page.screenshot({
        path: `/tmp/yads-button-gallery-${theme}-${width}.png`,
        fullPage: true,
      });
    }
    await page.setViewportSize({ width: 1440, height: 900 });
  }
  assert.deepEqual(errors, []);
  console.log(
    'Passed: gallery comparisons, icons, width, disabled and meaningful className/buttonVariants overrides',
  );
} finally {
  await browser.close();
}
