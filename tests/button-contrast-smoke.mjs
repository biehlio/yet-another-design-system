import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { chromium } from 'playwright-core';
import { serveInputArtifact } from './helpers/input-static-server.mjs';
import { inspectContrastNode, inspectButtonVariants } from './helpers/button-contrast.mjs';

const output = process.argv[2];
assert.ok(output, 'Pass an evidence output directory');
const site = await serveInputArtifact('out');
let browser;
// Map the original incomplete cells by prop/column, not a required stale count.
const affected = [
  ['variant', [2, 3, 4]], ['size', [3, 4]], ['loading', [3, 4]], ['asChild', [3, 4]],
  ['disabled', [3, 4]], ['type', [2, 3, 4]], ['className', [3, 4]], ['children', [3, 4]], ['ref', [2, 3, 4]],
];
async function matchedIncompleteTargets(locator, results) {
  const matches = [];
  for (const rule of results.incomplete) for (const node of rule.nodes) {
    assert.equal(rule.id, 'color-contrast', 'Other required unknowns need separate resolution');
    assert.equal(node.target.length, 1, 'Inspect unexpected frame/shadow targets explicitly');
    if (await locator.evaluate((element, selector) => element === document.querySelector(selector), node.target[0]))
      matches.push(node.target[0]);
  }
  return matches;
}

try {
  browser = await chromium.launch({ channel: 'chrome' });
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  for (const theme of ['Light', 'Dark']) {
    await page.setViewportSize({ width: 320, height: 1000 });
    await page.goto(`${site.url}/button/`);
    await page.getByRole('button', { name: 'Toggle theme', exact: true }).click();
    await page.getByRole('menuitem', { name: theme, exact: true }).click();
    await page.locator(`html.${theme.toLowerCase()}`).waitFor();
    await page.getByRole('menu').waitFor({ state: 'hidden' });
    await page.evaluate(() => document.fonts.ready);
    const directory = join(output, theme);
    await mkdir(directory, { recursive: true });
    await page.addScriptTag({ path: createRequire(import.meta.url).resolve('axe-core/axe.min.js') });
    const initial = await page.evaluate(() => window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } }));
    await writeFile(join(directory, 'axe-initial.json'), JSON.stringify(initial, null, 2) + '\n');
    assert.deepEqual(initial.violations, []);
    const outcomes = [];
    for (const [prop, columns] of affected) {
      const row = page.getByRole('row').filter({ has: page.getByRole('rowheader', { name: prop, exact: true }) });
      for (const column of columns) {
        const cell = row.locator(`:scope > :nth-child(${column})`);
        const node = column === 4 ? cell : cell.locator('code');
        const name = `api-${prop}-${column}`;
        const result = await inspectContrastNode(page, node, directory, name);
        assert.equal(result.raster.scale, 1, 'At unzoomed 320px, raster coordinates must map 1:1 to CSS pixels; native window width is not a scale factor');
        outcomes.push({ prop, column, ...result, scan: 'initial', axeTargets: await matchedIncompleteTargets(node, initial), outcome: 'pass' });
      }
    }
    await page.setViewportSize({ width: 1000, height: 900 });
    const loading = page.getByRole('region', { name: 'Interactive loading', exact: true });
    await loading.getByRole('button', { name: 'Save changes', exact: true }).press('Enter');
    await page.keyboard.press('Space');
    await loading.getByRole('status').filter({ hasText: 'Changes saved. Completed saves: 1.' }).waitFor();
    await page.locator('#button-variants').getByRole('button', { name: 'Default', exact: true }).focus();
    await page.keyboard.press('Tab');
    const dynamic = await page.evaluate(() => window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] } }));
    await writeFile(join(directory, 'axe-after-interaction.json'), JSON.stringify(dynamic, null, 2) + '\n');
    assert.deepEqual(dynamic.violations, []);
    // The original four post-interaction unknowns are installation paragraphs
    // and inline code, NOT Prism syntax tokens. Preserve that source mapping.
    const install = page.getByRole('region', { name: 'Installation', exact: true });
    const importing = install.locator('p').filter({ hasText: 'Run this revision-pinned GitHub command' });
    const samples = install.locator('p').filter({ hasText: 'Each example’s Copy sample' });
    for (const [name, locator] of [
      ['installation-import-paragraph', importing],
      ['installation-export-code', importing.locator('code').filter({ hasText: '{ Button, buttonVariants }' })],
      ['installation-module-code', importing.locator('code').filter({ hasText: '@/components/ui/yads-button' })],
      ['installation-copy-paragraph', samples],
    ]) outcomes.push({ name, ...await inspectContrastNode(page, locator, directory, name), scan: 'after-interaction', axeTargets: await matchedIncompleteTargets(locator, dynamic), outcome: 'pass' });
    const unresolved = [];
    for (const [scan, results] of [['initial', initial], ['after-interaction', dynamic]]) {
      const resolved = outcomes.filter(outcome => outcome.scan === scan).flatMap(outcome => outcome.axeTargets);
      for (const rule of results.incomplete) for (const node of rule.nodes)
        if (!resolved.includes(node.target[0])) unresolved.push({ scan, rule: rule.id, node });
    }
    await writeFile(join(directory, 'unresolved.json'), JSON.stringify(unresolved, null, 2) + '\n');
    assert.deepEqual(unresolved, [], 'A required contrast unknown cannot be silently counted as passed');
    await writeFile(join(directory, 'outcomes.json'), JSON.stringify(outcomes, null, 2) + '\n');
    await page.setViewportSize({ width: 1280, height: 1000 });
    await inspectButtonVariants(page, variant => page.locator('#button-variants').getByRole('button', { name: variant[0].toUpperCase() + variant.slice(1), exact: true }), join(directory, 'variants'),
      page.locator('#button-icon-only').getByRole('button', { name: 'Add item', exact: true }));
    console.log(`${theme}: resolved ${outcomes.length} original incomplete content nodes through scrolling and rendered measurement`);
  }
} finally { await browser?.close(); await site.close(); }
