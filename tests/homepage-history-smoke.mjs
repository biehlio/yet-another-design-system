import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdir, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { chromium } from 'playwright-core';
import catalog from '../src/lib/catalog.json' with { type: 'json' };
import { serveInputArtifact } from './helpers/input-static-server.mjs';

const revision = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
const evidence = process.env.YADS_HOMEPAGE_EVIDENCE || '/tmp/yads-homepage-discovery-evidence';
await mkdir(evidence, { recursive: true });
const products = catalog.filter(entry => entry.group === 'Components').sort((a, b) => a.name.localeCompare(b.name, 'en'));
const forms = ['Button', 'Checkbox', 'Field', 'Input', 'Input Group', 'Label', 'Native Select', 'Radio Group', 'Select', 'Slider', 'Switch', 'Textarea'];
const labels = { all: 'All27', forms: 'Forms12', actions: 'Actions2', 'layout-content': 'Layout & content5', 'tabs-accordions': 'Tabs & accordions2', 'dialogs-popups': 'Dialogs & popups5', feedback: 'Feedback4' };
const server = await serveInputArtifact('out');
console.log(JSON.stringify({ revision, artifact: resolve('out'), homepageSha256: createHash('sha256').update(await readFile('out/index.html')).digest('hex'), url: server.url, evidence }));
let browser;
try {
  browser = await chromium.launch({ channel: 'chrome' });
  for (const theme of ['light', 'dark']) for (const width of [1440, 320]) {
    const context = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: 'reduce' });
    try {
      await context.addInitScript(theme => localStorage.setItem('theme', theme), theme);
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
      const search = page.getByRole('searchbox', { name: 'Search components', exact: true });
      const clear = page.getByRole('button', { name: 'Clear filters', exact: true });
      const filters = page.getByRole('group', { name: 'Filter components by purpose' });
      const all = filters.getByRole('button', { name: 'All 27', exact: true });
      const actions = filters.getByRole('button', { name: 'Actions 2', exact: true });
      const formsButton = filters.getByRole('button', { name: 'Forms 12', exact: true });
      const historyLength = () => page.evaluate(() => history.length);
      async function state(category, query, names) {
        await page.waitForFunction(({ label, query, slugs }) => {
          const input = document.getElementById('homepage-component-search');
          const selected = document.querySelector('[aria-label="Filter components by purpose"] [aria-pressed=true]');
          const links = [...document.querySelectorAll('nav[aria-label="Component directory"] a')];
          return input?.value === query && selected?.textContent === label && JSON.stringify(links.map(link => link.id)) === JSON.stringify(slugs);
        }, { label: labels[category], query, slugs: names.map(name => products.find(product => product.name === name).slug) });
        assert.equal(await page.locator('#components [role=status]').innerText(), `${names.length} ${names.length === 1 ? 'component' : 'components'}`);
        assert.equal(await filters.locator('[aria-pressed=true]').count(), 1);
        assert.deepEqual(await filters.getByRole('button').allTextContents(), Object.values(labels));
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${theme}/${width} has no page overflow`);
      }
      function urlState(category, query, hash = '#components') {
        const url = new URL(page.url());
        assert.equal(url.searchParams.get('category'), category === 'all' ? null : category);
        assert.equal(url.searchParams.get('q'), query === '' ? null : query);
        assert.equal(url.hash, hash);
        assert.equal(url.searchParams.get('utm'), 'a b');
        assert.deepEqual(url.searchParams.getAll('tag'), ['one', 'two']);
      }
      async function focused(control) {
        assert.ok(await control.evaluate(el => el === document.activeElement), 'Same-document updates retain the control focus');
      }
      async function target(slug) {
        await page.waitForFunction(slug => {
          const box = document.getElementById(slug)?.getBoundingClientRect();
          return box && box.top >= 64 && box.top < innerHeight;
        }, slug);
      }

      await page.goto(`${server.url}/?category=forms&q=input&utm=a%20b&tag=one&tag=two#components`);
      await state('forms', 'input', ['Input', 'Input Group']);
      await page.locator(`html.${theme}`).waitFor();
      await page.reload();
      await state('forms', 'input', ['Input', 'Input Group']);
      await page.evaluate(() => {
        window.homepageHistoryDocument = 'same-document';
        history.replaceState({ ...history.state, homepageTestSentinel: 'retained' }, '', location.href);
      });
      const initialLength = await historyLength();
      await search.fill('');
      await search.pressSequentially('trigger');
      await state('forms', 'trigger', ['Button']);
      assert.equal(await historyLength(), initialLength, 'Typing replaces rather than adding one entry per character');
      await focused(search);
      urlState('forms', 'trigger');
      await actions.click();
      await state('actions', 'trigger', ['Button', 'Dropdown Menu']);
      assert.equal(await historyLength(), initialLength + 1, 'Category change pushes one entry');
      const actionsUrl = page.url();
      await actions.click();
      assert.equal(await historyLength(), initialLength + 1, 'Selecting the active category is a no-op');
      assert.equal(page.url(), actionsUrl);
      await search.fill('');
      await search.pressSequentially('menu');
      await state('actions', 'menu', ['Dropdown Menu']);
      assert.equal(await historyLength(), initialLength + 1);
      await all.click();
      await state('all', 'menu', ['Dropdown Menu']);
      await focused(all);
      urlState('all', 'menu');
      assert.equal(await historyLength(), initialLength + 2, 'All retains query and pushes its category change');
      await clear.click();
      await state('all', '', products.map(product => product.name));
      await focused(clear);
      urlState('all', '');
      assert.equal(await historyLength(), initialLength + 3, 'Reset pushes exactly one entry');
      await clear.click();
      await all.click();
      assert.equal(await historyLength(), initialLength + 3, 'Default reset and category selection do not add entries');
      await clear.focus();
      for (const [direction, category, query, names] of [
        ['back', 'all', 'menu', ['Dropdown Menu']],
        ['back', 'actions', 'menu', ['Dropdown Menu']],
        ['back', 'forms', 'trigger', ['Button']],
        ['forward', 'actions', 'menu', ['Dropdown Menu']],
        ['forward', 'all', 'menu', ['Dropdown Menu']],
        ['forward', 'all', '', products.map(product => product.name)],
      ]) {
        await page.evaluate(direction => history[direction](), direction);
        await state(category, query, names);
        urlState(category, query);
        await focused(clear);
        assert.equal(await historyLength(), initialLength + 3, 'History restoration creates no loops or extra entries');
      }
      assert.equal(await page.evaluate(() => window.homepageHistoryDocument), 'same-document');
      assert.equal(await page.evaluate(() => history.state.homepageTestSentinel), 'retained', 'Owned URL updates preserve existing history state');
      // Replacing after Back must preserve Forward, not truncate it like pushState.
      await page.evaluate(() => history.back());
      await state('all', 'menu', ['Dropdown Menu']);
      await search.fill('input');
      await state('all', 'input', ['Input', 'Input Group']);
      await page.evaluate(() => history.forward());
      await state('all', '', products.map(product => product.name));
      await focused(search);
      await page.evaluate(() => history.back());
      await state('all', 'input', ['Input', 'Input Group']);
      assert.equal(await historyLength(), initialLength + 3);

      const encoded = 'café ☕ + & = # ? % /';
      const encodedUrl = new URL(server.url);
      encodedUrl.searchParams.set('category', 'forms');
      encodedUrl.searchParams.set('q', encoded);
      encodedUrl.hash = 'components';
      await page.goto(encodedUrl.href);
      await state('forms', encoded, []);
      await page.reload();
      await state('forms', encoded, []);
      await page.getByText(/^No components match these filters\./).waitFor();
      assert.equal(new URL(page.url()).searchParams.get('q'), encoded, 'Valid encoded no-match text is not discarded');
      const invalidCases = [
        ['?category=unknown&q=INPUT', 'all', 'INPUT', ['Input', 'Input Group']],
        ['?category=forms&category=actions&q=input', 'all', 'input', ['Input', 'Input Group']],
        ['?category=forms&q=input&%71=button', 'forms', '', forms],
        ['?category=%zz&q=input', 'all', 'input', ['Input', 'Input Group']],
        ['?category=forms&q=%zz', 'forms', '', forms],
        ['?category=forms&q=%C3%28', 'forms', '', forms],
        ['?category=%zz&q=%E0%A4%A', 'all', '', products.map(product => product.name)],
        ['?category=forms&q=+++', 'forms', '   ', forms],
        ['?category=feedback&q=status&other=%zz', 'feedback', 'status', ['Badge']],
      ];
      for (const [params, category, query, names] of invalidCases) {
        await page.goto(`${server.url}/${params}#components`);
        await state(category, query, names);
        await page.reload();
        await state(category, query, names);
      }

      // Compatible shared anchors keep filters; excluded anchors replace defaults without an extra entry.
      const beforeCompatibleLength = await historyLength();
      await page.goto(`${server.url}/?category=forms&q=input#input`);
      const compatibleLength = beforeCompatibleLength + 1;
      await state('forms', 'input', ['Input', 'Input Group']);
      await target('input');
      assert.equal(await historyLength(), compatibleLength);
      await page.reload();
      await state('forms', 'input', ['Input', 'Input Group']);
      await target('input');
      const beforeAnchorLength = await historyLength();
      const excludedAnchorUrl = `${server.url}/?category=feedback&q=zz-no-match&utm=a%20b&tag=one&tag=two#%62utton`;
      await page.goto(excludedAnchorUrl);
      const anchorLength = beforeAnchorLength + 1;
      await state('all', '', products.map(product => product.name));
      await target('button');
      urlState('all', '', '#%62utton');
      assert.equal(await historyLength(), anchorLength, 'Anchor correction replaces, never pushes');
      await page.evaluate(url => history.replaceState(history.state, '', url), excludedAnchorUrl);
      await page.reload();
      await state('all', '', products.map(product => product.name));
      await target('button');
      urlState('all', '', '#%62utton');
      assert.equal(await historyLength(), anchorLength, 'Reload of an excluded anchor also corrects without adding history');
      await search.fill('input');
      await formsButton.click();
      await search.fill('textarea');
      await state('forms', 'textarea', ['Textarea']);
      await actions.click();
      await state('actions', 'textarea', []);
      const sameHashLength = await historyLength();
      await search.focus();
      await page.evaluate(() => history.back());
      await state('forms', 'textarea', ['Textarea']);
      await focused(search);
      urlState('forms', 'textarea', '#%62utton');
      await page.evaluate(() => history.forward());
      await state('actions', 'textarea', []);
      await focused(search);
      assert.equal(await historyLength(), sameHashLength, 'Same-hash popstate restores filters instead of repeatedly revealing an old anchor');
      await page.evaluate(() => { location.hash = 'card'; });
      await state('all', '', products.map(product => product.name));
      await target('card');
      assert.equal(await historyLength(), sameHashLength + 1, 'Changed-fragment correction adds no entry beyond native anchor navigation');
      urlState('all', '', '#card');
      await formsButton.click();
      await search.pressSequentially('input');
      await state('forms', 'input', ['Input', 'Input Group']);
      await page.evaluate(() => { location.hash = 'components'; });
      await state('forms', 'input', ['Input', 'Input Group']);
      await page.waitForURL(url => url.hash === '#components');
      const fragmentLength = await historyLength();
      await page.evaluate(() => history.back());
      await state('all', '', products.map(product => product.name));
      await target('card');
      await page.evaluate(() => history.forward());
      await state('forms', 'input', ['Input', 'Input Group']);
      assert.equal(await historyLength(), fragmentLength);
      for (const hash of ['#unknown', '#%E0%A4%A']) {
        await page.goto(`${server.url}/?category=forms&q=input${hash}`);
        await state('forms', 'input', ['Input', 'Input Group']);
        assert.equal(new URL(page.url()).hash, hash, 'Unknown/malformed fragments are safe and do not reset filters');
      }
      await page.locator('#components').evaluate(el => el.scrollIntoView({ block: 'start' }));
      await page.screenshot({ path: `${evidence}/final-history-${revision}-${theme}-${width}-shared.png` });
      assert.deepEqual(errors, []);
      console.log(`Passed ${theme}/${width}: share/reload, encoded/invalid/duplicate state, push/replace/no-op history lengths, same-document Back/Forward/focus, unrelated parameters, compatible/excluded/changed/same/unknown fragments.`);
    } finally { await context.close(); }
  }
  console.log(`Passed homepage URL/history production acceptance at ${revision}.`);
} finally {
  await browser?.close();
  await server.close();
}
