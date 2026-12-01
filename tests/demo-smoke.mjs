import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const [demo, stories] = process.argv.slice(2);
if (!demo || !stories) throw new Error('Pass the demo and Storybook base URLs');
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const page = await browser.newPage();
  await page.goto(new URL('/', demo).href);
  await page.getByRole('link', { name: 'Colors', exact: true }).waitFor();
  await page.getByRole('link', { name: 'Button', exact: true }).click();
  await page.waitForURL(new URL('/button', demo).href);
  await page.getByRole('button', { name: 'Mark all as read' }).waitFor();
  const toggle = page.getByRole('switch');
  assert.equal(await toggle.getAttribute('aria-checked'), 'false');
  await toggle.click();
  assert.equal(await toggle.getAttribute('aria-checked'), 'true');
  for (const theme of ['Dark', 'Light']) {
    await page.getByRole('button', { name: 'Toggle theme' }).click();
    await page.getByRole('menuitem', { name: theme, exact: true }).click();
    await page.locator(`html.${theme.toLowerCase()}`).waitFor();
  }
  await page.goto(new URL('/iframe.html?id=components-button--primary&viewMode=story', stories).href);
  await page.getByRole('button', { name: 'Primary button' }).waitFor();
  console.log('Passed: notification demo, Switch, theme selection and primary Button story');
} finally {
  await browser.close();
}
