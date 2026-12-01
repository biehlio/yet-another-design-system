import assert from 'node:assert/strict';
import catalog from '../src/lib/catalog.json' with { type: 'json' };
import { chromium } from 'playwright-core';

const [demo, stories] = process.argv.slice(2);
if (!demo || !stories) throw new Error('Pass the demo and Storybook base URLs');
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const page = await browser.newPage();
  await page.goto(new URL('/', demo).href);
  for (const group of ['Design Tokens', 'Components']) {
    const nav = page.getByRole('navigation', { name: group, exact: true });
    await nav.waitFor();
    const links = await nav.getByRole('link').evaluateAll(nodes => nodes.map(node => ({
      name: node.textContent.trim(), path: node.pathname.replace(/\/$/, ''),
    })));
    assert.deepEqual(links, catalog.filter(entry => entry.group === group)
      .map(entry => ({ name: entry.name, path: `/${entry.slug}` })));
  }
  for (const { slug } of catalog) {
    const response = await page.goto(new URL(`/${slug}/`, demo).href);
    assert.equal(response.status(), 200, `Direct navigation to /${slug}/`);
    await page.getByText(`page for ${slug}`, { exact: true }).waitFor();
  }
  if (catalog.length) {
    const first = catalog[0];
    await page.goto(new URL('/', demo).href);
    await page.getByRole('navigation', { name: first.group, exact: true })
      .locator(`a[href="/${first.slug}/"], a[href="/${first.slug}"]`).click();
    await page.waitForURL(new URL(`/${first.slug}/`, demo).href);
    await page.getByRole('button', { name: 'Mark all as read' }).waitFor();
    const toggle = page.getByRole('switch');
    assert.equal(await toggle.getAttribute('aria-checked'), 'false');
    await toggle.click();
    assert.equal(await toggle.getAttribute('aria-checked'), 'true');
  }
  for (const theme of ['Dark', 'Light']) {
    await page.getByRole('button', { name: 'Toggle theme' }).click();
    await page.getByRole('menuitem', { name: theme, exact: true }).click();
    await page.locator(`html.${theme.toLowerCase()}`).waitFor();
  }
  await page.goto(new URL('/iframe.html?id=components-button--primary&viewMode=story', stories).href);
  await page.getByRole('button', { name: 'Primary button' }).waitFor();
  console.log(`Passed: ${catalog.length} catalog routes, theme selection and primary Button story`);
} finally {
  await browser.close();
}
