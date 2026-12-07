import { choosePlaygroundOption } from './helpers/playground-choice.mjs';
import { assertHomepageInstallCommand, createHomepageSmokeTarget } from './helpers/homepage-smoke-target.mjs';
import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import catalog from '../src/lib/catalog.json' with { type: 'json' };
import { chromium } from 'playwright-core';

const evidence = process.env.YADS_HOMEPAGE_EVIDENCE || '/tmp/yads-homepage-discovery-evidence';
await mkdir(evidence, { recursive: true });
const products = catalog.filter(entry => entry.group === 'Components').sort((a, b) => a.name.localeCompare(b.name, 'en'));
const memberships = [
  ['All', products.map(product => product.name)],
  ['Forms', ['Button', 'Checkbox', 'Field', 'Input', 'Input Group', 'Label', 'Native Select', 'Radio Group', 'Select', 'Slider', 'Switch', 'Textarea']],
  ['Actions', ['Button', 'Dropdown Menu', 'Toggle', 'Toggle Group']],
  ['Layout & content', ['Aspect Ratio', 'Avatar', 'Badge', 'Breadcrumb', 'Card', 'Pagination', 'Separator', 'Table']],
  ['Tabs & accordions', ['Accordion', 'Collapsible', 'Tabs']],
  ['Dialogs & popups', ['Alert Dialog', 'Dialog', 'Dropdown Menu', 'Popover', 'Tooltip']],
  ['Feedback', ['Alert', 'Badge', 'Progress', 'Skeleton']],
];
const server = await createHomepageSmokeTarget();
const revision = server.expectedRevision ?? `preview-${server.homepageSha256.slice(0, 12)}`;
console.log(JSON.stringify({ ...server, evidence }));
let browser;
try {
  browser = await chromium.launch({ channel: 'chrome' });
  // The static production HTML itself contains the complete, usable default directory.
  const staticContext = await browser.newContext({ javaScriptEnabled: false });
  const staticPage = await staticContext.newPage();
  await staticPage.goto(server.url);
  assert.equal(await staticPage.getByRole('navigation', { name: 'Component directory' }).getByRole('link').count(), products.length);
  await staticContext.close();

  const context = await browser.newContext({ reducedMotion: 'reduce', permissions: ['clipboard-read', 'clipboard-write'] });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  const directory = page.getByRole('navigation', { name: 'Component directory', exact: true });
  const filters = page.getByRole('group', { name: 'Filter components by purpose' });
  const membershipCount = name => memberships.find(([label]) => label === name)[1].length;
  const all = filters.getByRole('button', { name: `All ${products.length}`, exact: true });
  const search = page.getByRole('searchbox', { name: 'Search components', exact: true });
  const clear = page.getByRole('button', { name: 'Clear filters', exact: true });
  const status = page.locator('#components').getByRole('status');
  const empty = page.getByText(/^No components match these filters\./);

  async function checkResults(names) {
    assert.equal(await status.innerText(), `${names.length} ${names.length === 1 ? 'component' : 'components'}`);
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

  async function checkSearch(theme, width) {
    const originalUrl = page.url();
    await clear.click();
    assert.equal(await search.inputValue(), '');
    assert.equal(await all.getAttribute('aria-pressed'), 'true');
    assert.equal(await page.locator('#components [role=status]').count(), 1, 'One count status, not a live results list');
    assert.equal(await status.getAttribute('aria-live'), 'polite');
    assert.equal(await status.getAttribute('aria-atomic'), 'true');
    assert.equal(await directory.getAttribute('aria-live'), null);
    const label = page.locator('label[for=homepage-component-search]');
    assert.ok(await label.isVisible(), 'Search has a visible native label');
    await label.click();
    assert.ok(await search.evaluate(el => el === document.activeElement), 'Native label focuses search');
    await page.keyboard.press('Home');
    assert.equal(await search.evaluate(el => getComputedStyle(el).outlineWidth), '2px');
    await search.pressSequentially('iNpUt');
    await checkResults(['Input', 'Input Group']);
    assert.ok(await search.evaluate(el => el === document.activeElement));
    assert.equal(await search.inputValue(), 'iNpUt', 'Typing with an existing fragment must not reset the query');
    // Case-only changes with the same count do not mutate/reannounce the status.
    await status.evaluate(el => {
      window.homepageStatusMutations = 0;
      window.homepageStatusObserver = new MutationObserver(records => { window.homepageStatusMutations += records.length; });
      window.homepageStatusObserver.observe(el, { childList: true, subtree: true, characterData: true });
    });
    await search.fill('INPUT');
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    assert.equal(await page.evaluate(() => window.homepageStatusMutations), 0, 'Unchanged counts are not announced again');
    await page.evaluate(() => window.homepageStatusObserver.disconnect());
    await filters.getByRole('button', { name: `Actions ${membershipCount('Actions')}`, exact: true }).click();
    await checkResults([]);
    await all.click();
    await checkResults(['Input', 'Input Group']);
    assert.equal(await search.inputValue(), 'INPUT', 'All removes only the category restriction');

    const cases = [
      ['Forms', 12, 'tExT', ['Input', 'Textarea']],
      ['Actions', membershipCount('Actions'), 'TRIGGER', ['Button', 'Dropdown Menu']],
      ['Layout & content', memberships.find(([name]) => name === 'Layout & content')[1].length, 'content', ['Card', 'Separator']],
      ['Tabs & accordions', 3, 'CONTENT', ['Accordion', 'Collapsible', 'Tabs']],
      ['Dialogs & popups', 5, 'focus', ['Dialog', 'Tooltip']],
      ['Feedback', 4, 'STATUS', ['Badge']],
      ['All', products.length, 'choose', ['Checkbox', 'Native Select', 'Radio Group', 'Select']],
      ['All', products.length, 'content', ['Accordion', 'Card', 'Collapsible', 'Popover', 'Separator', 'Skeleton', 'Tabs']],
    ];
    for (const [name, count, query, expected] of cases) {
      await search.fill(query);
      assert.ok(await search.evaluate(el => el === document.activeElement), 'Search focus stays on search');
      const button = filters.getByRole('button', { name: `${name} ${count}`, exact: true });
      await button.focus();
      await page.keyboard.press('Enter');
      await checkResults(expected);
      assert.equal(await search.inputValue(), query, 'Changing category retains the query');
      assert.ok(await button.evaluate(el => el === document.activeElement), 'Category focus stays on its button');
      assert.deepEqual(await filters.getByRole('button').allTextContents(), memberships.map(([label, entries]) => `${label}${entries.length}`));
    }
    for (const [query, categories] of [['Button', ['Forms 12', `Actions ${membershipCount('Actions')}`]], ['Dropdown Menu', [`Actions ${membershipCount('Actions')}`, 'Dialogs & popups 5']], ['Badge', ['Feedback 4', `Layout & content ${memberships.find(([name]) => name === 'Layout & content')[1].length}`]]]) {
      await search.fill(query);
      for (const category of [`All ${products.length}`, ...categories]) {
        await filters.getByRole('button', { name: category, exact: true }).click();
        await checkResults([query]);
      }
    }
    await search.fill('   ');
    await all.click();
    await checkResults(products.map(product => product.name));
    await filters.getByRole('button', { name: 'Forms 12', exact: true }).click();
    await checkResults(memberships[1][1]);
    assert.equal(await search.inputValue(), '   ', 'Whitespace-only queries behave as no search without rewriting input');
    await search.fill('  iNpUt  ');
    await checkResults(['Input', 'Input Group']);
    await page.locator('#components').evaluate(el => el.scrollIntoView({ block: 'start' }));
    await page.screenshot({ path: `${evidence}/final-after-${revision}-${theme.toLowerCase()}-${width}-search.png` });
    await checkFilterLayout();
    const searchBox = await search.boundingBox();
    assert.ok(searchBox.x >= 4 && searchBox.x + searchBox.width <= width - 4 && searchBox.height >= 44, 'Search/focus ring fits the viewport');
    await filters.getByRole('button', { name: 'Feedback 4', exact: true }).click();
    await search.fill('zz-no-match-'.repeat(12));
    await checkResults([]);
    await empty.waitFor();
    assert.equal(await search.inputValue(), 'zz-no-match-'.repeat(12));
    assert.equal(await filters.getByRole('button', { name: 'Feedback 4', exact: true }).getAttribute('aria-pressed'), 'true');
    assert.equal(await clear.count(), 1, 'One persistent reset is offered in empty and nonempty states');
    await page.locator('#components').evaluate(el => el.scrollIntoView({ block: 'start' }));
    await page.screenshot({ path: `${evidence}/final-after-${revision}-${theme.toLowerCase()}-${width}-empty.png` });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'Empty state and long query fit');
    await clear.focus();
    await page.keyboard.press('Enter');
    await checkResults(products.map(product => product.name));
    assert.equal(await search.inputValue(), '');
    assert.equal(await all.getAttribute('aria-pressed'), 'true');
    assert.equal(await empty.count(), 0);
    assert.ok(await clear.evaluate(el => el === document.activeElement), 'Reset keeps focus on the persistent reset control');
    assert.equal(await clear.evaluate(el => getComputedStyle(el).outlineWidth), '2px');
    assert.equal(page.url(), originalUrl, 'Reset restores the default URL while preserving its fragment and unrelated parameters');
    await search.focus();
    await page.keyboard.press('Tab');
    assert.ok(await all.evaluate(el => el === document.activeElement), 'Search precedes categories in keyboard order');

    // Only actual fragment navigation reveals a target; an existing hash must not reset ordinary edits.
    for (const slug of ['button', 'card', 'switch']) {
      await page.evaluate(() => { window.location.hash = 'components'; });
      await filters.getByRole('button', { name: 'Feedback 4', exact: true }).click();
      await search.fill('zz-no-match');
      await page.evaluate(slug => { window.location.hash = slug; }, slug);
      await page.waitForFunction(slug => {
        const box = document.getElementById(slug)?.getBoundingClientRect();
        return box && box.top >= 64 && box.top < innerHeight;
      }, slug);
      assert.equal(await search.inputValue(), '', 'Fragment navigation clears a query that excluded its target');
      assert.equal(await all.getAttribute('aria-pressed'), 'true');
      await filters.getByRole('button', { name: 'Forms 12', exact: true }).click();
      await search.pressSequentially('input');
      await checkResults(['Input', 'Input Group']);
      assert.equal(await search.inputValue(), 'input', 'Typing does not repeatedly reset against the existing fragment');
      assert.equal(new URL(page.url()).hash, `#${slug}`);
      await page.evaluate(() => { window.location.hash = 'components'; });
      await checkResults(['Input', 'Input Group']);
      assert.equal(await search.inputValue(), 'input', 'Directory navigation does not clear restrictions');
    }
    await clear.click();
  }

  for (const theme of ['Light', 'Dark']) {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(server.url);
    await page.getByRole('heading', { level: 1, name: 'React components with a shared style.' }).waitFor();
    assert.equal(await page.locator('[data-install-command]').count(), 0, 'Homepage is not an installable product');
    assert.ok((await page.locator('#landing-title + p').innerText()).startsWith(`${products.length} components`));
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
    assert.equal(await page.locator('#components [role=tab], #components [role=tabpanel]').count(), 0, 'Category browsing is buttons, not tabs');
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
    await checkSearch(theme, 1440);

    for (const width of [1440, 1024, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      await all.click();
      await checkFilterLayout();
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `No horizontal overflow at ${theme}/${width}`);
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: `${evidence}/final-after-${revision}-${theme.toLowerCase()}-${width}-hero.png` });
      await page.locator('#components').evaluate(el => el.scrollIntoView({ block: 'start' }));
      await page.screenshot({ path: `${evidence}/final-after-${revision}-${theme.toLowerCase()}-${width}-directory.png` });
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.screenshot({ path: `${evidence}/final-after-${revision}-${theme.toLowerCase()}-${width}-full.png`, fullPage: true });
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
          await page.screenshot({ path: `${evidence}/final-after-${revision}-${theme.toLowerCase()}-320-${name.split(' ')[0].toLowerCase()}.png` });
        }
        await all.click();
        await checkSearch(theme, width);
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
      assertHomepageInstallCommand(command, slug, server.expectedRevision);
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
  console.log(`Passed at ${revision}: static All inventory, all ${products.length} destination reloads/pins (${server.expectedRevision ?? 'full-SHA shape'}), exact category memberships/counts/overlaps/A–Z, case-insensitive name/purpose search, whitespace, fixed/matching counts, All/query retention, reset/empty state, polite nonredundant status, keyboard/focus/fragment-only resets, hero/demo, separate Colors, mobile navigation and light/dark 1440/1024/768/390/320 layouts.`);
} finally {
  await browser?.close();
  await server.close();
}
