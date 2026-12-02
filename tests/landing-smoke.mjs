import assert from 'node:assert/strict';
import catalog from '../src/lib/catalog.json' with { type: 'json' };
import { chromium } from 'playwright-core';

const demo = process.argv[2];
if (!demo) throw new Error('Pass the showcase base URL');
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const context = await browser.newContext({ reducedMotion: 'reduce', permissions: ['clipboard-read', 'clipboard-write'] });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  for (const theme of ['Light', 'Dark']) {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(demo);
    await page.getByRole('heading', { level: 1, name: 'React components with a shared style.' }).waitFor();
    assert.equal(await page.locator('[data-install-command]').count(), 0, 'homepage has no fourth installable item');
    await page.getByRole('button', { name: 'Toggle theme' }).click();
    await page.getByRole('menuitem', { name: theme, exact: true }).click();
    await page.locator(`html.${theme.toLowerCase()}`).waitFor();
    const card = page.locator('[data-notification-demo]');
    assert.equal(await card.evaluate(el => getComputedStyle(el).backgroundColor), theme === 'Dark' ? 'rgb(32, 34, 29)' : 'rgb(247, 247, 239)');
    const toggle = card.getByRole('switch', { name: 'Push notifications' });
    await toggle.focus();
    await page.keyboard.press('Space');
    assert.equal(await toggle.getAttribute('aria-checked'), 'true');
    assert.equal(await toggle.evaluate(el => getComputedStyle(el).outlineWidth), '2px');
    await card.getByText('Push notifications are on.', { exact: true }).waitFor();
    const read = card.getByRole('button', { name: 'Mark all as read' });
    await read.focus();
    await page.keyboard.press('Enter');
    await card.getByText('You have no unread messages.', { exact: true }).waitFor();
    assert.ok(await card.getByRole('button', { name: 'All messages read' }).isDisabled());
    await card.getByRole('button', { name: 'Reset demo' }).click();
    assert.equal(await toggle.getAttribute('aria-checked'), 'false');
    await card.getByText('You have 3 unread messages.', { exact: true }).waitFor();
    await toggle.click();
    await read.click();
    assert.ok(await card.getByRole('button', { name: 'All messages read' }).isDisabled());
    await card.getByRole('button', { name: 'Reset demo' }).click();
    for (const width of [1440, 1024, 768, 390]) {
      await page.setViewportSize({ width, height: 900 });
      await page.screenshot({ path: `/tmp/yads-home-${theme.toLowerCase()}-${width}.png`, fullPage: true });
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `No horizontal overflow at ${width}`);
      assert.ok(await card.isVisible());
    }
    // The mobile navigation is usable and theme controls remain available.
    await page.getByRole('button', { name: 'Toggle theme' }).waitFor();
    await page.getByRole('button', { name: 'Open navigation' }).click();
    await page.getByRole('button', { name: 'Close navigation' }).click();
    await page.setViewportSize({ width: 1440, height: 900 });
    const published = catalog.filter(entry => entry.group === 'Components' && ['button', 'card', 'switch'].includes(entry.slug));
    for (const { name, slug } of published) {
      await page.goto(new URL(`/#${slug}`, demo).href);
      await page.getByRole('navigation', { name: 'Demo components' }).getByRole('link', { name: new RegExp(name) }).click();
      await page.waitForURL(new URL(`/${slug}/`, demo).href);
      await page.reload();
      const section = page.getByRole('region', { name, exact: true });
      await section.getByRole('heading', { level: 1, name, exact: true }).waitFor();
      assert.equal(await page.locator('[data-notification-demo]').count(), 0);
      assert.match(await section.locator('[data-install-command]').innerText(), new RegExp(`/${slug}#[a-f0-9]{40}$`));
      await section.getByRole('button', { name: 'Copy command' }).click();
      assert.equal(await page.evaluate(() => navigator.clipboard.readText()), await section.locator('[data-install-command]').innerText());
      await section.getByRole('heading', { name: slug === 'button' ? 'Usage playground' : 'Use in React' }).waitFor();
      const example = slug === 'button' ? section.getByRole('region', { name: 'Usage playground' }) : section;
      const source = slug === 'button' ? example.getByRole('region', { name: 'React source' }).locator('pre') : example.locator('pre');
      assert.match(await source.innerText(), new RegExp(`@/components/ui/yads-${slug}`));
      if (slug === 'button') {
        await example.getByRole('combobox', { name: 'Variant', exact: true }).selectOption('outline');
        await example.getByRole('combobox', { name: 'Size', exact: true }).selectOption('icon');
        await example.getByRole('button', { name: 'Expand source' }).click();
        assert.match(await source.innerText(), /variant="outline"[\s\S]*size="icon"/);
        await example.getByRole('checkbox', { name: 'Disabled' }).check();
        assert.ok(await example.getByRole('button', { name: 'Add item' }).isDisabled());
      }
      await page.setViewportSize({ width: 390, height: 844 });
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      await page.screenshot({ path: `/tmp/yads-${slug}-${theme.toLowerCase()}-390.png`, fullPage: true });
      await page.setViewportSize({ width: 1440, height: 900 });
    }
  }
  assert.deepEqual(errors, []);
  console.log('Passed: live landing demo, keyboard/pointer/reset, light/dark, mobile navigation, dedicated component pages, copied commands and matching snippets.');
} finally {
  await browser.close();
}
