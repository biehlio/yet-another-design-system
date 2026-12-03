import { choosePlaygroundOption } from './helpers/playground-choice.mjs';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { cp, mkdtemp, readFile, rm, writeFile, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { chromium } from 'playwright-core';
import { serveNativeSelectArtifact } from './helpers/native-select-static-server.mjs';
import { prepareDocumentationConsumer } from './helpers/documentation-consumer.mjs';

const run = promisify(execFile);
const scratch = await mkdtemp(join(tmpdir(), 'yads-native-select-consumer-'));
const consumer = join(scratch, 'consumer');
let passed = false;
let registry, preview;
const docs = await serveNativeSelectArtifact('out');
const browser = await chromium.launch({ channel: 'chrome' });
async function command(executable, args, cwd) {
  console.log(`> ${executable} ${args.join(' ')} (cwd: ${cwd})`);
  const result = await run(executable, args, { cwd, timeout: 180_000, maxBuffer: 5_000_000 });
  console.log(result.stdout, result.stderr);
}
try {
  await cp(new URL('./fixtures/native-select-registry/', import.meta.url), consumer, { recursive: true });
  const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'], reducedMotion: 'reduce' });
  const page = await context.newPage();
  await cp(join(consumer, 'src/native-contract.tsx.template'), join(consumer, 'src/native-contract.tsx'));
  await rm(join(consumer, 'src/native-contract.tsx.template'));
  const nativeMain = `import { createRoot } from 'react-dom/client';
import NativeContract from './native-contract';
import './styles.css';
createRoot(document.getElementById('root')!).render(<main><NativeContract /></main>);
`;
  await writeFile(join(consumer, 'src/main.tsx'), nativeMain);
  const payload = join(scratch, 'registry');
  await command('pnpm', ['exec', 'shadcn', 'build', '--output', payload], process.cwd());
  const item = JSON.parse(await readFile(join(payload, 'native-select.json'), 'utf8'));
  assert.deepEqual(item.files.map(file => file.target), ['@ui/yads-native-select.tsx', '@ui/native-select.module.css']);
  registry = await serveNativeSelectArtifact(payload);
  await command('pnpm', ['install', '--ignore-scripts'], consumer);
  await command(join(process.cwd(), 'node_modules/.bin/shadcn'), ['add', `${registry.url}/native-select.json`, '--yes', '--cwd', consumer], consumer);
  assert.deepEqual((await readdir(join(consumer, 'src/components/ui'))).sort(), ['native-select.module.css', 'yads-native-select.tsx']);
  const pkg = JSON.parse(await readFile(join(consumer, 'package.json'), 'utf8'));
  assert.equal(pkg.dependencies['@fontsource-variable/jetbrains-mono'], '5.3.0');
  assert.deepEqual(Object.keys(pkg.dependencies).sort(), ['@fontsource-variable/jetbrains-mono', 'react', 'react-dom']);
  assert.doesNotMatch(await readFile(join(consumer, 'src/styles.css'), 'utf8'), /@import|@tailwind/);
  await command('pnpm', ['exec', 'tsc', '--noEmit'], consumer);
  await command('pnpm', ['exec', 'vite', 'build'], consumer);
  preview = await serveNativeSelectArtifact(join(consumer, 'dist'));
  console.log(`Native Select standalone installed consumer (NO Tailwind/reset/site styles): ${preview.url}`);
  const app = await context.newPage();
  const errors = [];
  app.on('pageerror', error => errors.push(error.message));
  await app.goto(preview.url);
  const native = app.getByRole('region', { name: 'Native contract', exact: true });
  const editable = native.getByRole('combobox', { name: 'Editable native', exact: true });
  const external = native.getByRole('combobox', { name: 'External native', exact: true });
  const sized = native.getByRole('listbox', { name: 'Sized native', exact: true });
  const topics = native.getByRole('listbox', { name: 'Multiple native', exact: true });
  await native.getByRole('button', { name: 'Focus forwarded ref' }).click();
  assert.ok(await editable.evaluate(el => el === document.activeElement));
  assert.equal(await native.locator('[data-events]').innerText(), 'focused');
  assert.equal(await editable.getAttribute('data-contract'), 'forwarded');
  assert.equal(await editable.getAttribute('autocomplete'), 'off');
  assert.ok((await editable.getAttribute('class')).includes('consumer-class'));
  assert.equal(await editable.evaluate(el => getComputedStyle(el).borderTopWidth), '3px');
  await editable.selectOption('changed');
  assert.equal(await native.locator('[data-events]').innerText(), 'changed');
  await editable.focus();
  await editable.press('Tab');
  assert.equal(await native.locator('[data-events]').innerText(), 'blurred');
  assert.ok(await sized.evaluate(el => el === document.activeElement), 'Tab skips disabled select');
  assert.equal(await sized.getAttribute('size'), '3');
  assert.equal(await sized.evaluate(el => el.multiple), false);
  assert.equal(await sized.evaluate(el => getComputedStyle(el).backgroundImage), 'none');
  assert.equal(await topics.getAttribute('size'), '4');
  assert.equal(await topics.evaluate(el => el.multiple), true);
  assert.equal(await topics.evaluate(el => getComputedStyle(el).backgroundImage), 'none');
  assert.ok(await topics.locator('option[value=security]').isDisabled());
  assert.ok(await topics.locator('option[value=finance]').isDisabled(), 'Native disabled optgroup disables options');
  await topics.selectOption(['design', 'engineering']);
  await sized.focus();
  await sized.press('ArrowDown');
  assert.equal(await sized.inputValue(), 'two', 'Native listbox arrow-key navigation');
  await external.selectOption('outside');
  await native.getByRole('button', { name: 'Submit native contract' }).click();
  assert.deepEqual(JSON.parse(await native.locator('[data-submitted]').innerText()), {
    entries: { editable: 'changed', sized: 'two', topics: 'engineering', external: 'outside' }, topics: ['design', 'engineering'],
  });
  await native.getByRole('button', { name: 'Reset native contract' }).click();
  assert.equal(await editable.inputValue(), 'original');
  assert.equal(await external.inputValue(), 'associated', 'External form-associated select resets');
  assert.equal(await sized.inputValue(), 'one');
  assert.deepEqual(await topics.evaluate(el => [...el.selectedOptions].map(option => option.value)), ['design']);
  await editable.selectOption('');
  await native.getByRole('button', { name: 'Submit native contract' }).click();
  assert.equal(await native.locator('[data-submitted]').innerText(), '');
  assert.equal(await editable.evaluate(el => el.validity.valueMissing), true);
  // Native invalid dispatch precedes browser focus, which can replace the event status.
  assert.ok(await editable.evaluate(el => !el.checkValidity()));
  assert.equal(await native.locator('[data-events]').innerText(), 'invalid');
  await native.getByRole('button', { name: 'Reset native contract' }).click();
  for (const theme of ['light', 'dark']) {
    await app.evaluate(value => document.documentElement.className = value, theme);
    await editable.focus();
    await editable.press('Tab');
    await app.keyboard.press('Shift+Tab');
    assert.ok(await editable.evaluate(el => el.matches(':focus-visible')));
    assert.equal(await editable.evaluate(el => getComputedStyle(el).outlineWidth), '2px');
    assert.equal(await editable.evaluate(el => getComputedStyle(el).backgroundColor), theme === 'dark' ? 'rgb(32, 34, 29)' : 'rgb(247, 247, 239)');
    assert.match(await editable.evaluate(el => getComputedStyle(el).fontFamily), /JetBrains Mono/);
    assert.notEqual(await editable.evaluate(el => getComputedStyle(el).backgroundImage), 'none');
    await editable.evaluate(el => el.style.setProperty('--background', '300 100% 50%'));
    assert.equal(await editable.evaluate(el => getComputedStyle(el).backgroundColor), theme === 'dark' ? 'rgb(32, 34, 29)' : 'rgb(247, 247, 239)');
    for (const width of [1440, 390, 320]) {
      await app.setViewportSize({ width, height: 900 });
      assert.ok(await app.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      await app.evaluate(async () => { await document.fonts.ready; scrollTo(0, 0); });
      await app.screenshot({ animations: 'disabled', path: `/tmp/yads-native-select-standalone-${theme}-${width}.png`, fullPage: true });
    }
  }
  await app.emulateMedia({ forcedColors: 'active' });
  assert.equal(await editable.evaluate(el => getComputedStyle(el).backgroundImage), 'none');
  assert.equal(await editable.evaluate(el => getComputedStyle(el).appearance), 'auto');
  await app.emulateMedia({ forcedColors: 'none' });
  await preview.close(); preview = undefined;

  // Copy exactly what the documentation clipboard provides, not hand-recreated samples.
  await page.goto(`${docs.url}/native-select/`);
  const imports = [], examples = [];
  async function copySection(id, filename) {
    await page.locator(`#${id}`).getByRole('button', { name: 'Copy sample' }).click();
    const source = await page.evaluate(() => navigator.clipboard.readText());
    assert.match(source, /from "@\/components\/ui\/yads-native-select"/);
    assert.match(source, /^'use client';/);
    await writeFile(join(consumer, 'src', `${filename}.tsx`), source);
    const name = `Example${imports.length}`;
    imports.push(`import ${name} from './${filename}';`);
    examples.push(`<section aria-label="${filename}"><${name} /></section>`);
  }
  for (const id of ['playground', 'groups', 'helper', 'form', 'multiple', 'customization']) await copySection(`native-select-${id}`, `native-select-${id}`);
  const playground = page.locator('#native-select-playground');
  await playground.getByRole('combobox').selectOption('done');
  await copySection('native-select-playground', 'changed-value');
  for (const state of ['disabled', 'invalid']) {
    await choosePlaygroundOption(playground, 'Field state', state);
    await copySection('native-select-playground', `state-${state}`);
  }
  await writeFile(join(consumer, 'src/main.tsx'), `import { createRoot } from 'react-dom/client';
${imports.join('\n')}
import './styles.css';
createRoot(document.getElementById('root')!).render(<main>${examples.join('\n')}</main>);
`);
  await prepareDocumentationConsumer(consumer, payload);
  await command('pnpm', ['exec', 'tsc', '--noEmit'], consumer);
  await command('pnpm', ['exec', 'vite', 'build'], consumer);
  preview = await serveNativeSelectArtifact(join(consumer, 'dist'));
  console.log(`Native Select copied-sample consumer (consumer utilities, no site CSS): ${preview.url}`);
  await app.goto(preview.url);
  const first = app.getByRole('region', { name: 'native-select-playground', exact: true });
  const status = first.getByRole('combobox', { name: 'Status', exact: true });
  await status.selectOption('doing');
  assert.equal(await status.inputValue(), 'doing');
  assert.equal(await app.getByRole('region', { name: 'changed-value', exact: true }).getByRole('combobox').inputValue(), 'done');
  assert.ok(await app.getByRole('region', { name: 'state-disabled', exact: true }).getByRole('combobox').isDisabled());
  const invalid = app.getByRole('region', { name: 'state-invalid', exact: true }).getByRole('combobox');
  assert.equal(await invalid.getAttribute('aria-invalid'), 'true');
  assert.equal(await invalid.evaluate(el => document.getElementById(el.getAttribute('aria-describedby')).textContent), 'Choose an available status.');
  const groups = app.getByRole('region', { name: 'native-select-groups', exact: true });
  assert.ok(await groups.locator('option[value=security]').isDisabled());
  assert.ok(await groups.locator('option[value=finance]').isDisabled());
  const helper = app.getByRole('region', { name: 'native-select-helper', exact: true }).getByRole('combobox');
  assert.equal(await helper.getAttribute('aria-invalid'), 'true');
  await helper.selectOption('editor');
  assert.equal(await helper.getAttribute('aria-invalid'), null);
  const form = app.getByRole('region', { name: 'native-select-form', exact: true });
  const priority = form.getByRole('combobox');
  await priority.selectOption('');
  await form.getByRole('button', { name: 'Save priority' }).click();
  assert.equal(await form.getByRole('status').innerText(), '');
  await priority.selectOption('high');
  await form.getByRole('button', { name: 'Save priority' }).click();
  await form.getByText('Submitted locally: high').waitFor();
  await form.getByRole('button', { name: 'Reset form' }).click();
  assert.equal(await priority.inputValue(), 'normal');
  const multi = app.getByRole('region', { name: 'native-select-multiple', exact: true });
  await multi.getByRole('listbox').selectOption(['engineering', 'research']);
  await multi.getByRole('button', { name: 'Show topics' }).click();
  assert.equal(await multi.getByRole('status').innerText(), 'engineering, research');
  await multi.getByRole('button', { name: 'Reset topics' }).click();
  assert.deepEqual(await multi.getByRole('listbox').evaluate(el => [...el.selectedOptions].map(option => option.value)), ['design']);
  const custom = app.getByRole('region', { name: 'native-select-customization', exact: true }).getByRole('combobox');
  for (const theme of ['light', 'dark']) {
    await app.evaluate(value => document.documentElement.className = value, theme);
    await custom.focus();
    assert.equal(await custom.evaluate(el => getComputedStyle(el).borderTopStyle), 'dashed');
    assert.equal(await custom.evaluate(el => getComputedStyle(el).outlineWidth), '2px');
    assert.equal(await custom.evaluate(el => getComputedStyle(el).backgroundColor), theme === 'dark' ? 'rgb(32, 34, 29)' : 'rgb(247, 247, 239)');
    for (const width of [1440, 390, 320]) {
      await app.setViewportSize({ width, height: 900 });
      assert.ok(await app.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      await app.evaluate(async () => { await document.fonts.ready; scrollTo(0, 0); });
      await app.screenshot({ animations: 'disabled', path: `/tmp/yads-native-select-consumer-${theme}-${width}.png`, fullPage: true });
    }
  }
  assert.deepEqual(errors, []);
  passed = true;
  console.log('Passed real shadcn@4.23.1 local install, exact files/pinned font/minimal dependencies, NO-Tailwind standalone tsc/production build and native ref/label/events/props/disabled/required/FormData/external form/reset/size/multiple/forced colors; all actual clipboard modules and playground states with companion installs tsc/production build and light/dark desktop/390/320 layouts. Unpublished GitHub delivery not verified.');
} finally {
  await browser.close();
  await docs.close();
  await registry?.close();
  await preview?.close();
  if (passed && !process.env.YADS_KEEP_CONSUMER) await rm(scratch, { recursive: true, force: true });
  else console.log(`Native Select consumer retained: ${scratch}`);
}
