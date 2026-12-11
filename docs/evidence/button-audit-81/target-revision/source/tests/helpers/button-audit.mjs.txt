import assert from 'node:assert/strict';
import { mkdir, realpath, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
import { inspectContrastNode } from './button-contrast.mjs';
import { choosePlaygroundOption } from './playground-choice.mjs';
import { inspectHiddenMenuFocus } from './button-menu-audit.mjs';
import { inspectObscuredCopyTarget, recordCopyTargetGeometry } from './button-target-audit.mjs';

const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];

// Whole rendered pages, including portalled menus. Keep raw tool unknowns and
// resolve contrast separately by exposing and measuring the actual painted text.
export async function auditButtonPage(page, url, output, { showcase = false } = {}) {
  await mkdir(output, { recursive: true });
  for (const theme of ['light', 'dark']) for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 1000 }); // viewport coverage, NOT browser zoom
    await page.goto(url);
    if (showcase) {
      await page.getByRole('button', { name: 'Toggle theme', exact: true }).click();
      await page.getByRole('menuitem', { name: theme === 'light' ? 'Light' : 'Dark', exact: true }).click();
      await page.getByRole('menu').waitFor({ state: 'hidden' });
    } else await page.evaluate(value => { document.documentElement.className = value; }, theme);
    await page.locator(`html.${theme}`).waitFor();
    await page.evaluate(() => document.fonts.ready);
    await page.addScriptTag({ path: createRequire(import.meta.url).resolve('axe-core/axe.min.js') });
    const playground = page.getByRole('region', { name: 'Usage playground', exact: true });
    const contract = page.getByRole('region', { name: 'Native loading contract', exact: true });
    const states = showcase ? ['initial', 'changed', 'disabled', 'loading', 'reset', 'menu-open', 'completed'] : ['initial', 'busy', 'disabled', 'reset', 'completed'];
    for (const state of states) {
      if (showcase) {
        if (state === 'changed') {
          await choosePlaygroundOption(playground, 'Variant', 'outline');
          await choosePlaygroundOption(playground, 'Icon placement', 'start');
        }
        if (state === 'disabled') await playground.getByRole('checkbox', { name: 'Disabled', exact: true }).check();
        if (state === 'loading') {
          await playground.getByRole('checkbox', { name: 'Disabled', exact: true }).uncheck();
          await playground.getByRole('checkbox', { name: 'Loading', exact: true }).check();
        }
        if (state === 'reset') await playground.getByRole('button', { name: 'Reset playground', exact: true }).click();
        if (state === 'menu-open') await playground.getByRole('button', { name: 'Variant: default', exact: true }).press('Enter');
        if (state === 'completed') {
          await page.keyboard.press('Escape');
          await page.waitForFunction(element => element === document.activeElement,
            await playground.getByRole('button', { name: 'Variant: default', exact: true }).elementHandle());
        }
      } else {
        if (state === 'busy') await contract.getByRole('checkbox', { name: 'Busy', exact: true }).check();
        if (state === 'disabled') await contract.getByRole('checkbox', { name: 'Unavailable', exact: true }).check();
        if (state === 'reset') {
          await contract.getByRole('checkbox', { name: 'Busy', exact: true }).uncheck();
          await contract.getByRole('checkbox', { name: 'Unavailable', exact: true }).uncheck();
        }
      }
      if (state === 'completed') {
        const lifecycle = page.getByRole('region', { name: showcase ? 'Interactive loading' : 'Copied loading action', exact: true });
        await lifecycle.getByRole('button', { name: 'Save changes', exact: true }).press('Enter');
        await page.keyboard.press('Space');
        await lifecycle.getByRole('status').filter({ hasText: 'Changes saved. Completed saves: 1.' }).waitFor();
      }
      const directory = join(output, `${theme}-${width}-${state}`);
      await mkdir(directory, { recursive: true });
      await page.mouse.move(0, 0);
      const targetGeometry = showcase && width === 390 && state === 'completed' ? { before: await recordCopyTargetGeometry(page) } : null;
      const result = await page.evaluate(values => window.axe.run(document, { runOnly: { type: 'tag', values } }), tags);
      if (targetGeometry) targetGeometry.after = await recordCopyTargetGeometry(page);
      await writeFile(join(directory, 'axe.json'), JSON.stringify(result, null, 2) + '\n');
      await writeFile(join(directory, 'tree.yml'), await page.locator('body').ariaSnapshot());
      await page.screenshot({ path: join(directory, 'scan.png') });
      const outcomes = [], unresolved = [];
      const targetRule = result.violations.find(rule => rule.id === 'target-size');
      if (showcase && state === 'completed' && targetRule)
        outcomes.push(await inspectObscuredCopyTarget(page, targetRule, directory, targetGeometry));
      const hiddenFocusRules = [...result.violations, ...result.incomplete].filter(rule => rule.id === 'aria-hidden-focus');
      if (showcase && state === 'menu-open' && hiddenFocusRules.length)
        outcomes.push(await inspectHiddenMenuFocus(page, hiddenFocusRules, directory));
      for (const rule of result.incomplete) for (const [index, node] of rule.nodes.entries()) {
        if (rule.id === 'aria-hidden-focus' && outcomes.some(outcome => outcome.rule === rule.id)) continue;
        if (rule.id !== 'color-contrast' || node.target.length !== 1 || typeof node.target[0] !== 'string') {
          unresolved.push({ rule: rule.id, node, reason: 'Requires a separate reliable procedure' });
          continue;
        }
        try {
          const measurement = await inspectContrastNode(page, page.locator(node.target[0]), directory, `contrast-${index}`);
          outcomes.push({ rule: rule.id, target: node.target, outcome: 'pass',
            measurementContext: state === 'menu-open' ? 'Same background text exposed by real Escape dismissal of covering menu; no color/content changes' : 'Real scrolling of scanned page', measurement });
        } catch (error) { unresolved.push({ rule: rule.id, node, reason: error.message }); }
      }
      const summary = { chrome: page.context().browser().version(), axe: result.testEngine, theme, width, state,
        tags, violations: result.violations, incomplete: result.incomplete, outcomes, unresolved };
      await writeFile(join(directory, 'outcomes.json'), JSON.stringify(summary, null, 2) + '\n');
      console.log(JSON.stringify({ theme, width, state, violations: result.violations.length, incompleteNodes: result.incomplete.flatMap(rule => rule.nodes).length, contrastNodes: outcomes.filter(outcome => outcome.measurement).length, qualifiedDispositions: outcomes.filter(outcome => !outcome.measurement).length, unresolved: unresolved.length }));
      assert.deepEqual(result.violations.filter(rule => !outcomes.some(outcome => outcome.rule === rule.id &&
        (outcome.rule === 'aria-hidden-focus' || (outcome.rule === 'target-size' && outcome.disposition === 'no-exposed-pointer-region')))), [],
        `Inspect individual violations: ${directory}/axe.json`);
      assert.deepEqual(unresolved, [], `Required unknowns block audit completion: ${directory}/outcomes.json`);
    }
  }
}

// Lighthouse is installed separately at a pinned version by the documented
// procedure. Snapshot mode preserves explicit theme and user-created state.
// This runs only after the preceding Playwright browser has closed.
export async function auditButtonLighthouse(url, output, { showcase = false } = {}) {
  const entry = process.env.YADS_LIGHTHOUSE_MODULE;
  assert.ok(entry, 'Set YADS_LIGHTHOUSE_MODULE to the pinned Lighthouse core/index.js');
  const { snapshot } = await import(pathToFileURL(entry));
  const require = createRequire(await realpath(entry));
  const launcher = await import(pathToFileURL(require.resolve('chrome-launcher')));
  const { default: puppeteer } = await import(pathToFileURL(require.resolve('puppeteer-core')));
  let chrome, browser;
  try {
    chrome = await launcher.launch({ chromePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', chromeFlags: ['--headless', '--no-sandbox'] });
    browser = await puppeteer.connect({ browserURL: `http://127.0.0.1:${chrome.port}` });
    const page = await browser.newPage();
    for (const theme of ['light', 'dark']) for (const width of [1440, 390]) {
      await page.setViewport({ width, height: 1000 });
      await page.goto(url);
      if (showcase) { await page.evaluate(value => localStorage.setItem('theme', value), theme); await page.reload(); }
      else await page.evaluate(value => { document.documentElement.className = value; }, theme);
      await page.waitForFunction(value => document.documentElement.classList.contains(value), {}, theme);
      await page.evaluate(() => document.fonts.ready);
      const result = await snapshot(page, { flags: { onlyCategories: ['accessibility'], logLevel: 'error' } });
      const directory = join(output, `${theme}-${width}`);
      await mkdir(directory, { recursive: true });
      await writeFile(join(directory, 'lighthouse.json'), JSON.stringify(result.lhr, null, 2) + '\n');
      const audits = Object.values(result.lhr.audits);
      const summary = { version: result.lhr.lighthouseVersion, mode: 'snapshot', theme, width,
        environment: result.lhr.environment, score: result.lhr.categories.accessibility.score,
        failures: audits.filter(audit => audit.score === 0 || audit.errorMessage),
        manual: audits.filter(audit => audit.scoreDisplayMode === 'manual'),
        labelInName: result.lhr.audits['label-content-name-mismatch'] };
      await writeFile(join(directory, 'summary.json'), JSON.stringify(summary, null, 2) + '\n');
      console.log(JSON.stringify({ lighthouse: summary.version, theme, width, score: summary.score, failures: summary.failures.map(audit => audit.id), manual: summary.manual.map(audit => audit.id) }));
      // Individual failures are evidence, never hidden by a perfect score.
      assert.deepEqual(summary.failures, [], `Inspect Lighthouse failed audits in ${directory}`);
    }
  } finally { await browser?.disconnect(); await chrome?.kill(); }
}
