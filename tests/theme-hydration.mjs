import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const demo = process.argv[2];
if (!demo) throw new Error('Pass the showcase dev-server URL (development React reports hydration warnings)');
const browser = await chromium.launch({ channel: 'chrome' });
try {
  for (const [saved, system] of [['dark', 'light'], ['light', 'dark'], ['system', 'dark'], ['system', 'light']]) {
    const context = await browser.newContext({ colorScheme: system });
    try {
      await context.addInitScript(theme => localStorage.setItem('theme', theme), saved);
      const page = await context.newPage();
      const errors = [];
      page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
      page.on('pageerror', error => errors.push(error.message));
      await page.goto(demo);
      const theme = saved === 'system' ? system : saved;
      await page.locator(`html.${theme}`).waitFor();
      assert.equal(await page.locator('html').evaluate(el => el.style.colorScheme), theme);
      // Opening and selecting the Radix menu waits for actual hydration, not just
      // next-themes' early inline script, before inspecting captured errors.
      await page.getByRole('button', { name: 'Toggle theme' }).click();
      const next = theme === 'dark' ? 'Light' : 'Dark';
      await page.getByRole('menuitem', { name: next, exact: true }).click();
      await page.locator(`html.${next.toLowerCase()}`).waitFor();
      assert.deepEqual(errors, [], `saved=${saved}, system=${system}`);
    } finally {
      await context.close();
    }
  }
  console.log('Passed: stored light/dark and system themes hydrate without errors and remain switchable.');
} finally {
  await browser.close();
}
