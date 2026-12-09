import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { chromium } from 'playwright-core';
import { serveInputArtifact } from './helpers/input-static-server.mjs';
import { choosePlaygroundOption } from './helpers/playground-choice.mjs';

const output = process.argv[2];
assert.ok(output, 'Pass an evidence output directory');
await mkdir(output, { recursive: true });
const site = await serveInputArtifact('out');
let browser;
try {
  browser = await chromium.launch({ channel: 'chrome' });
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  for (const theme of ['Light', 'Dark']) {
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(`${site.url}/button/`);
      await page.getByRole('button', { name: 'Toggle theme', exact: true }).click();
      await page.getByRole('menuitem', { name: theme, exact: true }).click();
      await page.locator(`html.${theme.toLowerCase()}`).waitFor();
      await page.getByRole('menu').waitFor({ state: 'hidden' });
      await page.addScriptTag({ path: createRequire(import.meta.url).resolve('axe-core/axe.min.js') });
      const baseline = process.argv.includes('--baseline');
      const playground = page.getByRole('region', { name: 'Usage playground', exact: true });
      for (const state of baseline ? ['initial'] : ['initial', 'changed', 'disabled', 'reset', 'open']) {
        if (state === 'changed') {
          await choosePlaygroundOption(playground, 'Variant', 'outline');
          await choosePlaygroundOption(playground, 'Icon placement', 'start');
        }
        if (state === 'disabled') await choosePlaygroundOption(playground, 'Size', 'icon');
        if (state === 'reset') await playground.getByRole('button', { name: 'Reset playground', exact: true }).click();
        if (state === 'open') await playground.getByRole('button', { name: /(?=.*\bIcon placement\b)(?=.*\bNone\b)/ }).click();
        const results = await page.evaluate(async (open) => window.axe.run(open
          ? { include: ['#button-playground', '[role="menu"]'] } : '#button-playground', {
          runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] },
        }), state === 'open');
        const evidence = { chrome: browser.version(), theme, width, state, tree: await (state === 'open' ? page.getByRole('menu') : playground).ariaSnapshot(), ...results };
        if (state === 'initial' || state === 'disabled') {
          await playground.screenshot({ path: join(output, `${theme}-${width}-${state}.png`) });
        }
        await writeFile(join(output, `${theme}-${width}-${state}.json`), JSON.stringify(evidence, null, 2) + '\n');
        console.log(JSON.stringify({ theme, width, state, violations: results.violations.map(({ id, nodes }) => ({ id, nodes })), incomplete: results.incomplete.map(({ id, nodes }) => ({ id, nodes })) }));
        if (!baseline) assert.deepEqual(results.violations, [], `${theme}/${width}/${state}: inspect individual axe results in ${output}`);
      }
    }
  }
} finally {
  await browser?.close();
  await site.close();
}
