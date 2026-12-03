import { choosePlaygroundOption } from './helpers/playground-choice.mjs';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { cp, mkdtemp, readFile, rm, writeFile, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { chromium } from 'playwright-core';
import { serveInputArtifact } from './helpers/input-static-server.mjs';

const run = promisify(execFile);
const scratch = await mkdtemp(join(tmpdir(), 'yads-field-consumer-'));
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
  await cp(new URL('./fixtures/field-registry/', import.meta.url), consumer, { recursive: true });
  const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'], reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto(`${docs.url}/field/`);
  const imports = [], examples = [];
  async function copySection(id, filename) {
    await page.locator(`#field-${id}`).getByRole('button', { name: 'Copy sample' }).click();
    const source = await page.evaluate(() => navigator.clipboard.readText());
    assert.match(source, /from '@\/components\/ui\/yads-field'/);
    assert.match(source, /export default function/);
    await writeFile(join(consumer, 'src', `${filename}.tsx`), source);
    const name = `Example${imports.length}`;
    imports.push(`import ${name} from './${filename}';`);
    examples.push(`<section aria-label="${filename}"><${name} /></section>`);
  }
  for (const id of ['playground', 'helper', 'form', 'customization']) await copySection(id, id);
  const playground = page.locator('#field-playground');
  await playground.getByRole('textbox').fill('quotes"<&>{\\@example.com');
  await copySection('playground', 'escaped-value');
  for (const orientation of ['vertical', 'horizontal', 'responsive']) {
    await choosePlaygroundOption(playground, 'Orientation', orientation);
    await copySection('playground', `layout-${orientation}`);
    await playground.getByRole('button', { name: 'Show error' }).click();
    await copySection('playground', `error-${orientation}`);
    await playground.getByRole('button', { name: 'Show error' }).click();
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
  const item = JSON.parse(await readFile(join(payload, 'field.json'), 'utf8'));
  assert.equal(item.files.length, 2);
  assert.deepEqual(item.files.map(file => file.target), ['@ui/yads-field.tsx', '@ui/field.module.css']);
  registry = await serveInputArtifact(payload);
  await command('pnpm', ['install', '--ignore-scripts'], consumer);
  async function install(item) {
    await command(join(process.cwd(), 'node_modules/.bin/shadcn'), ['add', `${registry.url}/${item}.json`, '--yes', '--cwd', consumer], consumer);
  }
  await install('field');
  assert.deepEqual((await readdir(join(consumer, 'src/components/ui'))).sort(), ['field.module.css', 'yads-field.tsx']);
  let pkg = JSON.parse(await readFile(join(consumer, 'package.json'), 'utf8'));
  assert.equal(pkg.dependencies['@fontsource-variable/jetbrains-mono'], '5.3.0');
  assert.deepEqual(Object.keys(pkg.dependencies).sort(), ['@fontsource-variable/jetbrains-mono', 'react', 'react-dom']);
  // Companions are explicitly imported by copied examples, not Field dependencies.
  for (const item of ['input', 'textarea', 'checkbox', 'button']) await install(item);
  pkg = JSON.parse(await readFile(join(consumer, 'package.json'), 'utf8'));
  assert.deepEqual(Object.keys(pkg.dependencies).sort(), ['@fontsource-variable/jetbrains-mono', '@radix-ui/react-checkbox', '@radix-ui/react-slot', 'class-variance-authority', 'clsx', 'react', 'react-dom']);
  assert.ok(!Object.keys({ ...pkg.dependencies, ...pkg.devDependencies }).some(name => /tailwind|postcss|next/.test(name)));
  assert.doesNotMatch(await readFile(join(consumer, 'src/styles.css'), 'utf8'), /@import|@tailwind/);
  await command('pnpm', ['exec', 'tsc', '--noEmit'], consumer);
  await command('pnpm', ['exec', 'vite', 'build'], consumer);
  preview = await serveInputArtifact(join(consumer, 'dist'));
  console.log(`Field fresh shadcn consumer (no Tailwind/reset/site styles): ${preview.url}`);
  const app = await context.newPage();
  const errors = [];
  app.on('pageerror', error => errors.push(error.message));
  await app.goto(preview.url);
  const first = app.getByRole('region', { name: 'playground', exact: true });
  const email = first.getByRole('textbox', { name: 'Email (required)' });
  await first.locator('label').click();
  assert.ok(await email.evaluate(el => el === document.activeElement));
  await email.fill('consumer@example.com');
  assert.equal(await email.inputValue(), 'consumer@example.com');
  assert.match(await app.getByRole('region', { name: 'escaped-value', exact: true }).getByRole('textbox').inputValue(), /quotes"<&>/);
  for (const orientation of ['vertical', 'horizontal', 'responsive']) {
    const section = app.getByRole('region', { name: `error-${orientation}`, exact: true });
    const input = section.getByRole('textbox');
    assert.equal(await input.getAttribute('aria-invalid'), 'true');
    assert.deepEqual(await input.evaluate(el => el.getAttribute('aria-describedby').split(' ').map(id => document.getElementById(id)?.textContent)), ['We send only account updates.', 'Enter a valid email address.']);
    assert.equal(await section.locator('[data-orientation]').getAttribute('data-orientation'), orientation);
  }
  const helper = app.getByRole('region', { name: 'helper', exact: true }).getByRole('textbox');
  assert.equal(await helper.getAttribute('aria-invalid'), 'true');
  await helper.fill('valid@example.com');
  assert.equal(await helper.getAttribute('aria-invalid'), null);
  const form = app.getByRole('region', { name: 'form', exact: true });
  assert.equal(await form.getByRole('group', { name: 'Profile', exact: true }).evaluate(el => document.getElementById(el.getAttribute('aria-describedby')).textContent), 'Your public name and a short introduction.');
  const name = form.getByRole('textbox', { name: 'Display name (required)' });
  await name.fill('');
  await form.getByRole('button', { name: 'Save profile' }).click();
  assert.equal(await form.getByRole('status').innerText(), '');
  assert.equal(await name.evaluate(el => el.validity.valid), false);
  await form.locator('label').filter({ hasText: 'Product updates' }).click();
  const checkbox = form.getByRole('checkbox', { name: 'Product updates' });
    assert.equal(await checkbox.evaluate(el => document.getElementById(el.getAttribute('aria-describedby')).textContent), 'Occasional release notes. Uncheck to opt out.');
  assert.equal(await checkbox.isChecked(), false);
  await checkbox.focus(); await app.keyboard.press('Space');
  assert.ok(await checkbox.isChecked());
  await name.fill('Installed'); await name.press('Enter');
  await form.getByText('Saved locally: Installed; updates on; Hello there', { exact: true }).waitFor();
  await form.getByRole('button', { name: 'Reset form' }).click();
  assert.equal(await name.inputValue(), 'Alex');
  assert.ok(await checkbox.isChecked());
  const native = app.getByRole('region', { name: 'Native contract', exact: true });
  const editable = native.getByRole('textbox', { name: 'Editable native' });
  await native.getByRole('button', { name: 'Check forwarded refs' }).click();
  assert.equal(await native.locator('[data-refs]').innerText(), 'DIV,DIV,DIV,FIELDSET,LEGEND,LABEL,P,P,HR');
  assert.ok(await editable.evaluate(el => el === document.activeElement));
  assert.equal(await native.locator('[data-events]').innerText(), 'focused');
  assert.equal(await native.locator('[data-contract]').getAttribute('data-contract'), 'forwarded');
  assert.ok((await native.locator('[data-contract]').getAttribute('class')).includes('contractField'));
  assert.equal(await native.locator('[data-contract]').evaluate(el => getComputedStyle(el).gap), '13px');
  assert.equal(await native.locator('[data-empty-error]').evaluate(el => getComputedStyle(el).display), 'none');
  await editable.fill('changed'); await editable.press('Tab');
  assert.equal(await native.locator('[data-events]').innerText(), 'blurred');
  const readonly = native.getByRole('textbox', { name: 'Read only native' });
  assert.ok(await readonly.evaluate(el => el === document.activeElement));
  assert.ok(await native.getByRole('textbox', { name: 'Disabled native' }).isDisabled());
  await readonly.press('Tab');
  assert.ok(await native.getByRole('button', { name: 'Submit native contract' }).evaluate(el => el === document.activeElement), 'Tab skips disabled fieldset');
  await native.getByRole('button', { name: 'Submit native contract' }).click();
  assert.deepEqual(JSON.parse(await native.locator('[data-submitted]').innerText()), { editable: 'changed', readonly: 'retained', external: 'associated' });
  await native.getByRole('button', { name: 'Reset native contract' }).click();
  assert.equal(await editable.inputValue(), 'original');
  for (const theme of ['light', 'dark']) {
    await app.evaluate(value => document.documentElement.className = value, theme);
    const label = first.locator('label');
    assert.equal(await label.evaluate(el => getComputedStyle(el).color), theme === 'dark' ? 'rgb(238, 238, 226)' : 'rgb(18, 18, 18)');
    assert.match(await label.evaluate(el => getComputedStyle(el).fontFamily), /JetBrains Mono/);
    await app.evaluate(() => document.fonts.ready);
    assert.ok(await label.evaluate(() => document.fonts.check('16px "JetBrains Mono Variable"')));
    await email.focus(); await email.press('Tab'); await app.keyboard.press('Shift+Tab');
    assert.equal(await email.evaluate(el => getComputedStyle(el).outlineWidth), '2px');
    const custom = app.getByRole('region', { name: 'customization', exact: true });
    assert.equal(await custom.locator('label').evaluate(el => getComputedStyle(el).textDecorationLine), 'underline');
    for (const width of [1440, 390, 320]) {
      await app.setViewportSize({ width, height: 900 });
      assert.ok(await app.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `Consumer fits ${theme}/${width}`);
      const responsive = form.locator('[data-orientation="responsive"]').first();
      assert.equal(await responsive.evaluate(el => getComputedStyle(el).flexDirection), width >= 1440 ? 'row' : 'column');
      const horizontal = form.locator('[data-orientation="horizontal"]');
      assert.equal(await horizontal.evaluate(el => getComputedStyle(el).flexDirection), 'row');
      await app.screenshot({ path: `/tmp/yads-field-consumer-${theme}-${width}.png`, fullPage: true });
    }
    // Container responsiveness must also work in a narrow parent on a wide viewport.
    await app.setViewportSize({ width: 1440, height: 900 });
    await form.evaluate(el => el.style.width = '280px');
    assert.equal(await form.locator('[data-orientation="responsive"]').first().evaluate(el => getComputedStyle(el).flexDirection), 'column');
    await form.evaluate(el => el.style.removeProperty('width'));
  }
  assert.deepEqual(errors, []);
  passed = true;
  console.log('Passed actual clipboard modules + all orientations/errors + escaped text → real shadcn@4.23.1 add, independent two-file Field/dependency audit, companion closure, fresh tsc/Vite build without Tailwind/reset/site styles, all nine native refs/events/attributes, associations/fieldset disabled/keyboard/forms/reset, container responsiveness and light/dark 1440/390/320 layouts. GitHub unpublished delivery is not verified.');
} finally {
  await browser.close(); await docs.close(); await registry?.close(); await preview?.close();
  if (passed && !process.env.YADS_KEEP_CONSUMER) await rm(scratch, { recursive: true, force: true });
  else console.log(`Field consumer retained: ${scratch}`);
}
