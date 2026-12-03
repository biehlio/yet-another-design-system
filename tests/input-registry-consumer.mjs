import { choosePlaygroundOption } from './helpers/playground-choice.mjs';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { cp, mkdtemp, readFile, rm, writeFile, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { chromium } from 'playwright-core';
import { serveInputArtifact } from './helpers/input-static-server.mjs';

import { prepareDocumentationConsumer } from './helpers/documentation-consumer.mjs';

const run = promisify(execFile);
const scratch = await mkdtemp(join(tmpdir(), 'yads-input-consumer-'));
const consumer = join(scratch, 'consumer');
let passed = false;
let registry, preview;
const docs = await serveInputArtifact('out');
const browser = await chromium.launch({ channel: 'chrome' });
async function command(executable, args, cwd) {
  console.log(`> ${executable} ${args.join(' ')} (cwd: ${cwd})`);
  const result = await run(executable, args, { cwd, timeout: 180_000, maxBuffer: 5_000_000 });
  console.log(result.stdout, result.stderr);
}
try {
  await cp(new URL('./fixtures/input-registry/', import.meta.url), consumer, { recursive: true });
  const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'], reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto(`${docs.url}/input/`);
  const imports = [];
  const examples = [];
  async function copySection(id, filename) {
    const section = page.locator(`#${id}`);
    await section.getByRole('button', { name: 'Copy sample' }).click();
    const source = await page.evaluate(() => navigator.clipboard.readText());
    assert.match(source, /from "@\/components\/ui\/yads-input"/);
    await writeFile(join(consumer, 'src', `${filename}.tsx`), source);
    const name = `Example${imports.length}`;
    imports.push(`import ${name} from './${filename}';`);
    examples.push(`<section aria-label="${filename}"><${name} /></section>`);
  }
  for (const id of ['input-playground', 'input-helper', 'input-form', 'input-customization']) await copySection(id, id);
  const playground = page.locator('#input-playground');
  // User-controlled source escaping and each native state must remain complete compilable modules.
  await playground.getByRole('textbox').fill('quotes"<&>{\\\n@example.com');
  await copySection('input-playground', 'escaped-value');
  for (const state of ['disabled', 'readOnly', 'invalid']) {
    await choosePlaygroundOption(playground, 'Field state', state);
    await copySection('input-playground', `state-${state}`);
  }
  await cp(join(consumer, 'src/native-contract.tsx.template'), join(consumer, 'src/native-contract.tsx'));
  await rm(join(consumer, 'src/native-contract.tsx.template'));
  await writeFile(join(consumer, 'src/main.tsx'), `import { createRoot } from 'react-dom/client';
import NativeContract from './native-contract';
${imports.join('\n')}
import './styles.css';
createRoot(document.getElementById('root')!).render(<main>${examples.join('\n')}<NativeContract /></main>);
`);
  const payload = join(scratch, 'registry');
  await command('pnpm', ['exec', 'shadcn', 'build', '--output', payload], process.cwd());
  const item = JSON.parse(await readFile(join(payload, 'input.json'), 'utf8'));
  assert.deepEqual(item.files.map(file => file.target), ['@ui/yads-input.tsx', '@ui/input.module.css']);
  assert.equal(item.files.length, 2);
  registry = await serveInputArtifact(payload);
  await command('pnpm', ['install', '--ignore-scripts'], consumer);
  await command(join(process.cwd(), 'node_modules/.bin/shadcn'), ['add', `${registry.url}/input.json`, '--yes', '--cwd', consumer], consumer);
  const installed = await readdir(join(consumer, 'src/components/ui'));
  assert.deepEqual(installed.sort(), ['input.module.css', 'yads-input.tsx']);
  const pkg = JSON.parse(await readFile(join(consumer, 'package.json'), 'utf8'));
  assert.equal(pkg.dependencies['@fontsource-variable/jetbrains-mono'], '5.3.0');
  assert.deepEqual(Object.keys(pkg.dependencies).sort(), ['@fontsource-variable/jetbrains-mono', 'react', 'react-dom']);
  assert.doesNotMatch(await readFile(join(consumer, 'src/styles.css'), 'utf8'), /@import|@tailwind/);
  await prepareDocumentationConsumer(consumer, payload);
  await command('pnpm', ['exec', 'tsc', '--noEmit'], consumer);
  await command('pnpm', ['exec', 'vite', 'build'], consumer);
  preview = await serveInputArtifact(join(consumer, 'dist'));
  console.log(`Input installed consumer: ${preview.url}`);
  const app = await context.newPage();
  const errors = [];
  app.on('pageerror', error => errors.push(error.message));
  await app.goto(preview.url);
  const first = app.getByRole('region', { name: 'input-playground', exact: true });
  const email = first.getByRole('textbox', { name: 'Email', exact: true });
  await email.fill('installed@example.com');
  assert.equal(await email.inputValue(), 'installed@example.com');
  const escaped = app.getByRole('region', { name: 'escaped-value', exact: true }).getByRole('textbox');
  assert.match(await escaped.inputValue(), /quotes"<&>/);
  const disabled = app.getByRole('region', { name: 'state-disabled', exact: true }).getByRole('textbox');
  assert.ok(await disabled.isDisabled());
  const readOnly = app.getByRole('region', { name: 'state-readOnly', exact: true }).getByRole('textbox');
  const value = await readOnly.inputValue();
  await readOnly.focus();
  await app.keyboard.type('ignored');
  assert.equal(await readOnly.inputValue(), value);
  const invalid = app.getByRole('region', { name: 'state-invalid', exact: true }).getByRole('textbox');
  assert.equal(await invalid.getAttribute('aria-invalid'), 'true');
  const helper = app.getByRole('region', { name: 'input-helper', exact: true }).getByRole('textbox');
  assert.equal(await helper.getAttribute('aria-invalid'), 'true');
  await helper.fill('valid@example.com');
  assert.equal(await helper.getAttribute('aria-invalid'), null);
  const form = app.getByRole('region', { name: 'input-form', exact: true });
  const newsletter = form.getByRole('textbox');
  await newsletter.fill('invalid');
  await form.getByRole('button', { name: 'Subscribe' }).click();
  assert.equal(await form.getByRole('status').innerText(), '');
  await newsletter.fill('installed@example.com');
  await newsletter.press('Enter');
  await form.getByText('Submitted locally: installed@example.com').waitFor();
  await form.getByRole('button', { name: 'Reset form' }).click();
  assert.equal(await newsletter.inputValue(), 'reader@example.com');
  const native = app.getByRole('region', { name: 'Native contract', exact: true });
  const editable = native.getByRole('textbox', { name: 'Editable native', exact: true });
  await native.getByRole('button', { name: 'Focus forwarded ref' }).click();
  assert.ok(await editable.evaluate(el => el === document.activeElement));
  await native.locator('[data-events]').filter({ hasText: 'focused' }).waitFor();
  assert.equal(await editable.getAttribute('data-contract'), 'forwarded');
  assert.equal(await editable.getAttribute('maxlength'), '40');
  await editable.fill('changed');
  await native.locator('[data-events]').filter({ hasText: 'changed' }).waitFor();
  await editable.press('Tab');
  await native.locator('[data-events]').filter({ hasText: 'blurred' }).waitFor();
  const nativeReadOnly = native.getByRole('textbox', { name: 'Read only native', exact: true });
  assert.ok(await nativeReadOnly.evaluate(el => el === document.activeElement));
  await nativeReadOnly.press('Tab');
  assert.ok(await native.getByRole('button', { name: 'Submit native contract' }).evaluate(el => el === document.activeElement), 'Tab skips disabled input');
  await native.getByRole('button', { name: 'Submit native contract' }).click();
  assert.deepEqual(JSON.parse(await native.locator('[data-submitted]').innerText()), { editable: 'changed', readonly: 'retained', external: 'associated' });
  await native.getByRole('button', { name: 'Reset native contract' }).click();
  assert.equal(await editable.inputValue(), 'original');
  for (const theme of ['light', 'dark']) {
    await app.evaluate(value => document.documentElement.className = value, theme);
    await email.focus();
    await email.press('Tab');
    await app.keyboard.press('Shift+Tab');
    assert.ok(await email.evaluate(el => el.matches(':focus-visible')));
    assert.equal(await email.evaluate(el => getComputedStyle(el).outlineWidth), '2px');
    assert.equal(await email.evaluate(el => getComputedStyle(el).backgroundColor), theme === 'dark' ? 'rgb(32, 34, 29)' : 'rgb(247, 247, 239)');
    assert.match(await email.evaluate(el => getComputedStyle(el).fontFamily), /JetBrains Mono/);
    await email.evaluate(el => el.style.setProperty('--background', '300 100% 50%'));
    assert.equal(await email.evaluate(el => getComputedStyle(el).backgroundColor), theme === 'dark' ? 'rgb(32, 34, 29)' : 'rgb(247, 247, 239)');
    const custom = app.getByRole('region', { name: 'input-customization', exact: true }).getByRole('textbox');
    await custom.focus();
    assert.equal(await custom.evaluate(el => getComputedStyle(el).borderTopStyle), 'dashed');
    assert.equal(await custom.evaluate(el => getComputedStyle(el).outlineWidth), '2px');
    for (const width of [1440, 390, 320]) {
      await app.setViewportSize({ width, height: 900 });
      assert.ok(await app.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      await app.screenshot({ path: `/tmp/yads-input-consumer-${theme}-${width}.png`, fullPage: true });
    }
  }
  assert.deepEqual(errors, []);
  passed = true;
  console.log('Passed actual collapsed clipboard modules and all playground states → shadcn@4.23.1 LOCAL registry add → isolated with consumer Tailwind utilities (no site stylesheet) tsc/Vite build, label/ref/events/native attributes/FormData/constraints/reset and light/dark desktop/mobile styles. Unpublished GitHub-pinned delivery is not verified.');
} finally {
  await browser.close();
  await docs.close();
  await registry?.close();
  await preview?.close();
  if (passed && !process.env.YADS_KEEP_CONSUMER) await rm(scratch, { recursive: true, force: true });
  else console.log(`Input consumer retained: ${scratch}`);
}
