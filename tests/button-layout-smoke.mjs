import assert from 'node:assert/strict';
import { mkdtemp, mkdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium } from 'playwright-core';
import { serveInputArtifact } from './helpers/input-static-server.mjs';
import { choosePlaygroundOption } from './helpers/playground-choice.mjs';
import { applyTextSpacing, assertReadableButtonLabels, buttonLayoutCases, captureButtonLayout, recordButtonLayout, setChromeTextSettings } from './helpers/button-layout.mjs';

const output = process.argv[2];
assert.ok(output, 'Pass an evidence output directory');
await mkdir(output, { recursive: true });
const profile = await mkdtemp(join(tmpdir(), 'yads-button-layout-'));
const site = await serveInputArtifact('out');
let context;
try {
  context = await chromium.launchPersistentContext(profile, {
    channel: 'chrome', viewport: null, reducedMotion: 'reduce',
    permissions: ['clipboard-read', 'clipboard-write'], args: ['--window-size=1280,1000'],
  });
  const settings = context.pages()[0];
  await settings.goto('chrome://settings/appearance');
  const page = await context.newPage();
  for (const testCase of buttonLayoutCases) {
    await setChromeTextSettings(settings, testCase);
    await captureButtonLayout(settings, join(output, `settings-${testCase.name}.png`));
    for (const theme of ['Light', 'Dark']) {
      const directory = join(output, `${theme}-${testCase.name}`);
      await mkdir(directory, { recursive: true });
      try {
        await page.goto(`${site.url}/button/`);
        await page.evaluate(() => document.fonts.ready);
        await page.getByRole('button', { name: 'Toggle theme', exact: true }).click();
        await page.getByRole('menuitem', { name: theme, exact: true }).click();
        await page.locator(`html.${theme.toLowerCase()}`).waitFor();
        await page.getByRole('menu').waitFor({ state: 'hidden' });
        const spacing = testCase.spacing ? await applyTextSpacing(page) : null;
        await captureButtonLayout(page, join(directory, 'opening.png'));
        const main = page.getByRole('main');
        await assertReadableButtonLabels(main);
        if (testCase.name === 'text-200') {
          const link = page.getByRole('link', { name: 'Dropdown Menu', exact: true }).filter({ visible: true });
          await link.scrollIntoViewIfNeeded();
          const bounds = await link.evaluate(element => {
            const range = document.createRange(); range.selectNodeContents(element);
            const text = range.getBoundingClientRect(); const box = element.getBoundingClientRect();
            return { textRight: text.right, boxRight: box.right, textLeft: text.left, boxLeft: box.left };
          });
          await writeFile(join(directory, 'sidebar.json'), JSON.stringify(bounds, null, 2) + '\n');
          await captureButtonLayout(page, join(directory, 'text-resize-sidebar.png'));
          assert.ok(bounds.textRight <= bounds.boxRight + 1 && bounds.textLeft >= bounds.boxLeft - 1,
            `At 200% Chrome text size the full Dropdown Menu label must fit its navigation control: ${JSON.stringify(bounds)}`);
        }
        const navigation = page.getByRole('navigation', { name: 'Page sections', exact: true });
        if (await navigation.isVisible()) {
          await navigation.locator('summary').press('Enter');
          await navigation.getByRole('link', { name: 'Usage playground', exact: true }).press('Enter');
          assert.equal(await navigation.locator('details').getAttribute('open'), null);
        }
        const playground = page.getByRole('region', { name: 'Usage playground', exact: true });
        await playground.getByLabel('Label', { exact: true }).fill('Publish changes');
        await choosePlaygroundOption(playground, 'Variant', 'outline');
        await choosePlaygroundOption(playground, 'Icon placement', 'start');
        assert.equal(await playground.getByRole('button', { name: 'Variant: outline', exact: true }).count(), 1);
        await captureButtonLayout(page, join(directory, 'controls.png'));
        await playground.getByRole('button', { name: 'Expand sample', exact: true }).press('Enter');
        await playground.getByRole('button', { name: 'Copy sample', exact: true }).press('Enter');
        assert.match(await page.evaluate(() => navigator.clipboard.readText()), /Publish changes/);
        const sample = playground.getByRole('region', { name: 'React sample', exact: true });
        await sample.focus();
        const codeScroll = await sample.evaluate(element => ({ width: element.clientWidth, scrollWidth: element.scrollWidth }));
        if (codeScroll.scrollWidth > codeScroll.width) {
          await sample.press('ArrowRight');
          await page.waitForFunction(element => element.scrollLeft > 0, await sample.elementHandle());
        }
        await playground.getByRole('button', { name: 'Reset playground', exact: true }).press('Enter');
        assert.equal(await playground.getByRole('button', { name: 'Variant: default', exact: true }).count(), 1);
        const loading = page.getByRole('region', { name: 'Interactive loading', exact: true });
        const save = loading.getByRole('button', { name: 'Save changes', exact: true });
        await save.press('Enter');
        assert.equal(await save.getAttribute('aria-busy'), 'true');
        await save.press('Space');
        await loading.getByRole('status').filter({ hasText: 'Changes saved. Completed saves: 1.' }).waitFor();
        await captureButtonLayout(page, join(directory, 'loading-complete.png'));
        const api = page.getByRole('region', { name: 'Button props', exact: true });
        await api.focus();
        const tableScroll = await api.evaluate(element => ({ width: element.clientWidth, scrollWidth: element.scrollWidth }));
        // Frame the first row rather than the empty middle of a very tall row.
        // This is real scrolling for evidence, not a style change or focus claim.
        await api.evaluate(element => { element.scrollIntoView({ block: 'start' }); window.scrollBy(0, -100); });
        await captureButtonLayout(page, join(directory, 'api-left.png'));
        if (tableScroll.scrollWidth > tableScroll.width) {
          for (let step = 0; step < 40; step++) await api.press('ArrowRight');
          await page.waitForFunction(element => element.scrollLeft >= element.scrollWidth - element.clientWidth - 1, await api.elementHandle());
        }
        tableScroll.keyboardScrollLeft = await api.evaluate(element => element.scrollLeft);
        await captureButtonLayout(page, join(directory, 'api-local-scroll.png'));
        await assertReadableButtonLabels(main);
        await writeFile(join(directory, 'tree.yml'), await main.ariaSnapshot());
        await recordButtonLayout(page, settings, testCase, directory, {
          theme, spacing, codeScroll, tableScroll,
          checks: ['readable control labels', 'shared choice selection/name/restored focus', 'label edit/reset', 'expand/copy complete source', 'local code/table keyboard scrolling when needed', 'loading single activation/completion', 'page-section disclosure when present', '200% sidebar text fit when applicable'],
        });
      } catch (error) {
        await captureButtonLayout(page, join(directory, 'failure.png'));
        throw error;
      }
    }
  }
} finally {
  await context?.close();
  await site.close();
  await rm(profile, { recursive: true, force: true });
}
