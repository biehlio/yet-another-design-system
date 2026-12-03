import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { assertButtonLinks, linkSections } from './button-links-assertions.mjs';

const base = process.argv[2];
if (!base) throw new Error('Pass the current candidate documentation URL');
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'], reducedMotion: 'reduce' });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(new URL('/button/', base).href);
  for (const [id, name] of linkSections) {
    const section = page.getByRole('region', { name, exact: true });
    await section.getByRole('button', { name: 'Copy sample' }).click();
    const copied = await page.evaluate(() => navigator.clipboard.readText());
    assert.match(copied, /from "@\/components\/ui\/yads-button"/);
    await section.getByRole('button', { name: 'Expand sample' }).focus();
    await page.keyboard.press('Enter');
    assert.equal((await section.getByRole('region', { name: 'React sample' }).innerText()).trim(), copied.trim());
    assert.ok(await section.locator('[class*="token"]').count());
    await section.getByRole('button', { name: 'Collapse sample' }).click();
    await section.getByRole('heading').getByRole('link').click();
    assert.equal(new URL(page.url()).hash, `#${id}`);
  }
  for (const theme of ['Light', 'Dark']) {
    await page.getByRole('button', { name: 'Toggle theme' }).click();
    await page.getByRole('menuitem', { name: theme, exact: true }).click();
    await page.locator(`html.${theme.toLowerCase()}`).waitFor();
    await page.getByRole('menu').waitFor({ state: 'hidden' });
    await assertButtonLinks(page);
    for (const width of [1440, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      await page.locator('#button-links').scrollIntoViewIfNeeded();
      await page.screenshot({ path: `/tmp/yads-button-links-${theme}-${width}.png`, fullPage: true });
    }
  }
  assert.deepEqual(errors, []);
  console.log('Passed: copied/highlighted link modules, fragments, enabled/disabled/pending pointer and keyboard behavior, focus/name/dimensions and themes/layouts');
} finally { await browser.close(); }
