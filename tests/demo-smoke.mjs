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
  for (const { name, slug } of catalog) {
    const response = await page.goto(new URL(`/${slug}/`, demo).href);
    assert.equal(response.status(), 200, `Direct navigation to /${slug}/`);
    await page.getByRole('heading', { level: 1, name, exact: true }).waitFor();
  }
  if (catalog.length) {
    const first = catalog[0];
    await page.goto(new URL('/', demo).href);
    await page.getByRole('navigation', { name: first.group, exact: true })
      .locator(`a[href="/${first.slug}/"], a[href="/${first.slug}"]`).click();
    await page.waitForURL(new URL(`/${first.slug}/`, demo).href);
    await page.getByRole('heading', { name: first.name, level: 1, exact: true }).waitFor();
  }
  await page.goto(new URL('/', demo).href);
  const toggle = page.getByRole('switch', { name: 'Push notifications' });
  assert.equal(await toggle.getAttribute('aria-checked'), 'false');
  await toggle.click();
  assert.equal(await toggle.getAttribute('aria-checked'), 'true');
  await page.getByRole('button', { name: 'Mark all as read' }).click();
  assert.ok(await page.getByRole('button', { name: 'All messages read' }).isDisabled());
  const cardPublished = catalog.some(entry => entry.group === 'Components' && entry.slug === 'card');
  const cardSection = page.getByRole('region', { name: 'Card', exact: true });
  if (cardPublished) {
    await page.goto(new URL('/card/', demo).href);
    await cardSection.waitFor({ timeout: 3000 });
    assert.match(await cardSection.locator('[data-install-command]').innerText(), /\/card#[a-f0-9]{40}$/);
    await cardSection.getByRole('heading', { name: 'Type specimen' }).waitFor();
    for (const text of ['JetBrains Mono', 'Aa Bb Cc', 'Weight 500']) await cardSection.getByText(text, { exact: true }).waitFor();
  }
  for (const theme of ['Dark', 'Light']) {
    await page.getByRole('button', { name: 'Toggle theme' }).click();
    await page.getByRole('menuitem', { name: theme, exact: true }).click();
    await page.locator(`html.${theme.toLowerCase()}`).waitFor();
    if (cardPublished) {
      const surface = cardSection.locator('[data-card-preview]');
      assert.equal(await surface.evaluate(el => getComputedStyle(el).backgroundColor), theme === 'Dark' ? 'rgb(32, 34, 29)' : 'rgb(247, 247, 239)');
    }
  }
  await page.goto(new URL('/iframe.html?id=components-button--primary&viewMode=story', stories).href);
  await page.getByRole('button', { name: 'Primary button' }).waitFor();
  console.log(`Passed: ${catalog.length} catalog routes, theme selection and primary Button story`);
} finally {
  await browser.close();
}
