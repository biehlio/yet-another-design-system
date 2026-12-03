import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import ts from 'typescript';
import { chromium } from 'playwright-core';

const base = process.argv[2];
if (!base) throw new Error('Pass the built documentation URL');
const browser = await chromium.launch({ channel: 'chrome' });
const samples = new Map();
try {
  const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'], reducedMotion: 'reduce' });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  for (const slug of ['button', 'switch', 'checkbox', 'input', 'textarea', 'dialog', 'label', 'dropdown-menu']) {
    await page.goto(new URL(`/${slug}/`, base).href);
    const copies = page.getByRole('button', { name: 'Copy sample', exact: true });
    assert.ok(await copies.count() > 0, `${slug} has samples`);
    for (const copy of await copies.all()) {
      const frame = copy.locator('xpath=../..');
      const sample = frame.getByRole('region', { name: 'React sample' });
      const expand = frame.getByRole('button', { name: 'Expand sample' });
      const expandable = await expand.count() > 0;
      if (expandable) assert.equal(await expand.getAttribute('aria-expanded'), 'false');
      assert.equal(await copy.innerText(), '', 'Copy is icon-only with an accessible name');
      assert.equal(await frame.getByText(/Showing \d+ of \d+ lines/).count(), 0);
      await copy.click();
      const source = await page.evaluate(() => navigator.clipboard.readText());
      assert.doesNotMatch(source, /\bstyle=/, `${slug} sample uses classes rather than inline styling`);
      assert.match(source, /export default function/);
      if (expandable) {
        await expand.focus();
        await page.keyboard.press('Enter');
        const collapse = frame.getByRole('button', { name: 'Collapse sample' });
        assert.ok(await collapse.evaluate(el => el.getBoundingClientRect().top >= document.getElementById(el.getAttribute('aria-controls')).getBoundingClientRect().bottom), 'Chevron is below the code');
        assert.equal((await sample.innerText()).trim(), source.trim());
        await collapse.click();
      } else {
        assert.equal((await sample.innerText()).trim(), source.trim());
      }
      samples.set(resolve(`tests/.virtual-sample-${samples.size}.tsx`), source);
    }
    if (await page.locator(`#${slug}-playground`).count()) {
      const playground = page.locator(`#${slug}-playground`);
      assert.equal(await playground.locator('select, input[type=checkbox]').count(), 0, 'Playground controls use YADS');
      for (const width of [1440, 390]) {
        await page.setViewportSize({ width, height: 1000 });
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${slug}/${width} fits`);
        await playground.screenshot({ path: `/tmp/yads-${slug}-playground-${width}.png` });
      }
      await page.setViewportSize({ width: 1440, height: 1000 });
    }
  }
  assert.deepEqual(errors, []);
} finally { await browser.close(); }

// Typecheck every real clipboard module against the public registry exports.
const config = ts.readConfigFile('tsconfig.json', ts.sys.readFile);
const parsed = ts.parseJsonConfigFileContent(config.config, ts.sys, process.cwd());
const registry = JSON.parse(readFileSync('registry.json', 'utf8'));
const paths = { ...parsed.options.paths };
for (const item of registry.items) for (const file of item.files) {
  if (/\.[jt]sx?$/.test(file.target)) paths[file.target.replace('@ui/', '@/components/ui/').replace(/\.[jt]sx?$/, '')] = [file.path];
}
const options = { ...parsed.options, paths, baseUrl: process.cwd(), noEmit: true, incremental: false };
const host = ts.createCompilerHost(options);
const originalSource = host.getSourceFile.bind(host);
host.getSourceFile = (file, languageVersion, onError, shouldCreateNewSourceFile) => samples.has(file)
  ? ts.createSourceFile(file, samples.get(file), languageVersion, true, ts.ScriptKind.TSX)
  : originalSource(file, languageVersion, onError, shouldCreateNewSourceFile);
const program = ts.createProgram([...samples.keys(), resolve('next-env.d.ts')], options, host);
const diagnostics = ts.getPreEmitDiagnostics(program);
assert.equal(diagnostics.length, 0, ts.formatDiagnosticsWithColorAndContext(diagnostics, {
  getCurrentDirectory: () => process.cwd(), getCanonicalFileName: file => file, getNewLine: () => '\n',
}));
console.log(`Passed: ${samples.size} complete clipboard samples typecheck; shared icon/chevron UI, no inline sample styles, YADS playground controls and desktop/mobile layouts.`);
