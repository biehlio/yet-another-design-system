import { choosePlaygroundOption } from './helpers/playground-choice.mjs';
import { serveInputArtifact } from './helpers/input-static-server.mjs';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdir, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import catalog from '../src/lib/catalog.json' with { type: 'json' };
import { chromium } from 'playwright-core';

const revision = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
const evidence = process.env.YADS_HOMEPAGE_EVIDENCE || '/tmp/yads-homepage-discovery-evidence';
await mkdir(evidence, { recursive: true });
const products = catalog.filter(entry => entry.group === 'Components').sort((a, b) => a.name.localeCompare(b.name, 'en'));
const memberships = [
  ['All', products.map(product => product.name)],
  ['Forms', ['Button', 'Checkbox', 'Field', 'Input', 'Input Group', 'Label', 'Native Select', 'Radio Group', 'Select', 'Slider', 'Switch', 'Textarea']],
  ['Actions', ['Button', 'Dropdown Menu']],
  ['Layout & content', ['Avatar', 'Badge', 'Card', 'Separator', 'Table']],
  ['Tabs & accordions', ['Accordion', 'Tabs']],
  ['Dialogs & popups', ['Alert Dialog', 'Dialog', 'Dropdown Menu', 'Popover', 'Tooltip']],
  ['Feedback', ['Alert', 'Badge', 'Progress', 'Skeleton']],
];
const html = await readFile('out/index.html');
const server = await serveInputArtifact('out');
console.log(JSON.stringify({ revision, artifact: resolve('out'), homepageSha256: createHash('sha256').update(html).digest('hex'), url: server.url, evidence }));
let browser;
try {
  browser = await chromium.launch({ channel: 'chrome' });
  // The static production HTML itself contains the complete, usable default directory.
  const staticContext = await browser.newContext({ javaScriptEnabled: false });
  const staticPage = await staticContext.newPage();
  await staticPage.goto(server.url);
  assert.equal(await staticPage.getByRole('navigation', { name: 'Component directory' }).getByRole('link').count(), 27);
  await staticContext.close();

  const context = await browser.newContext({ reducedMotion: 'reduce', permissions: ['clipboard-read', 'clipboard-write'] });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  const directory = page.getByRole('navigation', { name: 'Component directory', exact: true });
  const filters = page.getByRole('group', { name: 'Filter components by purpose' });
  const all = filters.getByRole('button', { name: 'All 27', exact: true });

  async function checkResults(names) {
    const links = directory.getByRole('link');
    assert.deepEqual(await links.locator('span.font-medium > span:first-child').allTextContents(), names);
    const hrefs = await links.evaluateAll(links => links.map(link => link.getAttribute('href')));
    assert.equal(new Set(hrefs).size, names.length, 'No duplicate results, including category overlaps');
    for (const name of names) {
      const product = products.find(product => product.name === name);
      const link = directory.locator(`#${product.slug}`);
      assert.equal(await link.getAttribute('href'), `/${product.slug}/`);
      assert.ok((await link.locator(':scope > span:last-child').innerText()).length > 15, `${name} has a useful purpose`);
    }
  }
  async function checkFilterLayout() {
    const boxes = await filters.getByRole('button').evaluateAll(buttons => buttons.map(button => {
      const box = button.getBoundingClientRect();
      return { x: box.x, right: box.right, top: box.top, bottom: box.bottom, height: box.height, clipped: button.scrollWidth > button.clientWidth };
    }));
    for (const box of boxes) {
      assert.ok(box.x >= 0 && box.right <= page.viewportSize().width, 'Every category stays within the viewport');
      assert.ok(box.height >= 44 && !box.clipped, 'Category label/count is not clipped and target is at least 44px tall');
      for (const other of boxes) {
        if (other === box) continue;
        assert.ok(box.right <= other.x || other.right <= box.x || box.bottom <= other.top || other.bottom <= box.top, 'Chips do not collide');
      }
    }
    if (page.viewportSize().width === 320) assert.ok(new Set(boxes.map(box => box.top)).size > 1, 'Mobile categories wrap into visible rows');
  }

  for (const theme of ['Light', 'Dark']) {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(server.url);
    await page.getByRole('heading', { level: 1, name: 'React components with a shared style.' }).waitFor();
    assert.equal(await page.locator('[data-install-command]').count(), 0, 'Homepage is not an installable product');
    assert.ok((await page.locator('#landing-title + p').innerText()).startsWith('27 components'));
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
    await toggle.click();
    await read.click();
    assert.ok(await card.getByRole('button', { name: 'All messages read' }).isDisabled());
    await card.getByRole('button', { name: 'Reset demo' }).click();
    await card.getByText('You have 3 unread messages.', { exact: true }).waitFor();

    assert.equal(await all.getAttribute('aria-pressed'), 'true');
    await checkResults(products.map(product => product.name));
    assert.deepEqual(await filters.getByRole('button').allTextContents(), memberships.map(([name, members]) => `${name}${members.length}`));
    assert.equal(await page.locator('#components [role=tab], #components [role=tabpanel], #components input').count(), 0, 'Category browsing is buttons, not tabs or search');
    await page.getByRole('link', { name: 'View components', exact: true }).click();
    assert.equal(new URL(page.url()).hash, '#components');
    assert.ok(await page.locator('#components').evaluate(el => el.getBoundingClientRect().top >= 0));
    for (const [name, members] of memberships) {
      const button = filters.getByRole('button', { name: `${name} ${members.length}`, exact: true });
      await button.focus();
      await page.keyboard.press('Enter');
      assert.ok(await button.evaluate(el => el === document.activeElement), 'Selection keeps focus on its control');
      assert.equal(await button.evaluate(el => getComputedStyle(el).outlineWidth), '2px');
      assert.equal(await button.getAttribute('aria-pressed'), 'true');
      assert.equal(await filters.locator('[aria-pressed=true]').count(), 1);
      await checkResults(members);
      // Fixed category counts never change as the results narrow.
      assert.deepEqual(await filters.getByRole('button').allTextContents(), memberships.map(([label, entries]) => `${label}${entries.length}`));
    }
    await all.focus();
    await page.keyboard.press('Space');
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => document.activeElement.textContent), 'Forms12');
    await page.keyboard.press('Space');
    await checkResults(memberships[1][1]);
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    await checkResults(memberships[2][1]);
    await page.keyboard.press('Shift+Tab');
    assert.equal(await page.evaluate(() => document.activeElement.textContent), 'Forms12');
    // A legacy hash change reveals an otherwise excluded component without changing its destination.
    await page.evaluate(() => { window.location.hash = 'card'; });
    await page.waitForFunction(() => document.querySelector('#card')?.getBoundingClientRect().top >= 0 && document.querySelector('#card')?.getBoundingClientRect().top < innerHeight);
    assert.equal(await all.getAttribute('aria-pressed'), 'true');
    await checkResults(products.map(product => product.name));

    for (const width of [1440, 1024, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      await all.click();
      await checkFilterLayout();
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `No horizontal overflow at ${theme}/${width}`);
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: `${evidence}/after-${revision}-${theme.toLowerCase()}-${width}-hero.png` });
      await page.locator('#components').evaluate(el => el.scrollIntoView({ block: 'start' }));
      await page.screenshot({ path: `${evidence}/after-${revision}-${theme.toLowerCase()}-${width}-directory.png` });
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: `${evidence}/after-${revision}-${theme.toLowerCase()}-${width}-full.png`, fullPage: true });
      for (const link of await directory.getByRole('link').all()) {
        assert.ok(await link.evaluate(el => {
          const box = el.getBoundingClientRect();
          return box.x >= 4 && box.right <= innerWidth - 4 && el.scrollWidth <= el.clientWidth;
        }), 'Links and their focus outline have horizontal breathing room');
      }
      if (width === 320) {
        for (const [name, members] of memberships) {
          const button = filters.getByRole('button', { name: `${name} ${members.length}`, exact: true });
          await button.click();
          await checkResults(members);
          await checkFilterLayout();
          await button.focus();
          assert.ok(await button.evaluate(el => el === document.activeElement));
          assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
          await filters.evaluate(el => el.scrollIntoView({ block: 'start' }));
          await page.screenshot({ path: `${evidence}/after-${revision}-${theme.toLowerCase()}-320-${name.split(' ')[0].toLowerCase()}.png` });
        }
        await all.click();
      }
    }
    for (const slug of ['button', 'card', 'switch']) {
      await page.goto(`${server.url}/#${slug}`);
      await page.waitForFunction(slug => {
        const box = document.getElementById(slug)?.getBoundingClientRect();
        return box && box.top >= 64 && box.top < innerHeight;
      }, slug);
    }
    // Mobile sidebar and separate token resource still navigate normally.
    await page.getByRole('button', { name: 'Open navigation' }).click();
    const sidebar = page.getByRole('navigation', { name: 'Components', exact: true });
    assert.deepEqual(await sidebar.getByRole('link').allTextContents(), catalog.filter(entry => entry.group === 'Components').map(entry => entry.name));
    await page.getByRole('button', { name: 'Close navigation' }).click();
    const colors = page.locator('#components').getByRole('link', { name: 'Colors', exact: true });
    await colors.click();
    await page.waitForURL(`${server.url}/colors/`);
    await page.reload();
    await page.getByRole('heading', { level: 1, name: 'Colors', exact: true }).waitFor();
    await page.setViewportSize({ width: 1440, height: 900 });

    // Every ordinary component link reaches its existing production page and survives reload.
    for (const { name, slug } of products) {
      await page.goto(`${server.url}/#${slug}`);
      const link = directory.locator(`#${slug}`);
      await link.waitFor();
      await link.click();
      await page.waitForURL(`${server.url}/${slug}/`);
      await page.reload();
      await page.getByRole('heading', { level: 1, name, exact: true }).waitFor();
      assert.equal(await page.locator('[data-notification-demo]').count(), 0);
      const command = await page.locator('[data-install-command]').innerText();
      assert.ok(command.endsWith(`/${slug}#${revision}`), `${slug} command is pinned to tested HEAD`);
      if (['button', 'card', 'switch'].includes(slug)) {
        const section = page.getByRole('region', { name, exact: true });
        await section.getByRole('button', { name: 'Copy command' }).click();
        assert.equal(await page.evaluate(() => navigator.clipboard.readText()), command);
        await section.getByRole('heading', { name: slug !== 'card' ? 'Usage playground' : 'Use in React' }).waitFor();
        const example = slug !== 'card' ? section.getByRole('region', { name: 'Usage playground' }) : section;
        const source = slug !== 'card' ? example.getByRole('region', { name: 'React sample' }).locator('pre') : example.locator('pre');
        assert.match(await source.innerText(), new RegExp(`@/components/ui/yads-${slug}`));
        if (slug === 'button') {
          await choosePlaygroundOption(example, 'Variant', 'outline');
          await choosePlaygroundOption(example, 'Size', 'icon');
          await example.getByRole('button', { name: 'Expand sample' }).click();
          assert.match(await source.innerText(), /variant="outline"[\s\S]*size="icon"/);
          await example.getByRole('checkbox', { name: 'Disabled' }).check();
          assert.ok(await example.getByRole('button', { name: 'Add item' }).isDisabled());
        }
      }
    }
  }
  assert.deepEqual(errors, []);
  console.log(`Passed at ${revision}: static All inventory, all 27 destination reloads/pins, exact category memberships/counts/overlaps/A–Z, keyboard/focus/anchors, hero/demo, separate Colors, mobile navigation and light/dark 1440/1024/768/390/320 layouts.`);
} finally {
  await browser?.close();
  await server.close();
}
