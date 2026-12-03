import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { cp, mkdtemp, readFile, rm, writeFile, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { chromium } from 'playwright-core';
import { serveInputArtifact } from './helpers/input-static-server.mjs';
import { assertRadioGroupContract } from './radio-group-assertions.mjs';
import { prepareDocumentationConsumer } from './helpers/documentation-consumer.mjs';
import { choosePlaygroundOption } from './helpers/playground-choice.mjs';

const manifest = JSON.parse(await readFile('registry.json', 'utf8'));
assert.ok(manifest.items.find(item => item.name === 'radio-group'), 'Radio Group registry item exists');
const run = promisify(execFile);
const scratch = await mkdtemp(join(tmpdir(), 'yads-radio-group-consumer-'));
const consumer = join(scratch, 'consumer');
let passed = false;
let registry, preview, docs;
const browser = await chromium.launch({ channel: 'chrome' });
async function command(executable, args, cwd) {
  console.log(`> ${executable} ${args.join(' ')} (cwd: ${cwd})`);
  const result = await run(executable, args, { cwd, timeout: 180_000, maxBuffer: 5_000_000 });
  console.log(result.stdout, result.stderr);
}
try {
  await cp(new URL('./fixtures/radio-group-registry/', import.meta.url), consumer, { recursive: true });
  await cp(join(consumer, 'src/native-contract.tsx.template'), join(consumer, 'src/native-contract.tsx'));
  await rm(join(consumer, 'src/native-contract.tsx.template'));
  await writeFile(join(consumer, 'src/main.tsx'), `import { createRoot } from 'react-dom/client';
import NativeContract from './native-contract';
import './styles.css';
createRoot(document.getElementById('root')!).render(<main><NativeContract /></main>);`);
  const payload = join(scratch, 'registry');
  await command('pnpm', ['exec', 'shadcn', 'build', '--output', payload], process.cwd());
  const item = JSON.parse(await readFile(join(payload, 'radio-group.json'), 'utf8'));
  assert.deepEqual(item.files.map(file => file.target), ['@ui/yads-radio-group.tsx', '@ui/radio-group.module.css']);
  registry = await serveInputArtifact(payload);
  await command('pnpm', ['install', '--ignore-scripts'], consumer);
  await command(join(process.cwd(), 'node_modules/.bin/shadcn'), ['add', `${registry.url}/radio-group.json`, '--yes', '--cwd', consumer], consumer);
  assert.deepEqual((await readdir(join(consumer, 'src/components/ui'))).sort(), ['radio-group.module.css', 'yads-radio-group.tsx']);
  const pkg = JSON.parse(await readFile(join(consumer, 'package.json'), 'utf8'));
  assert.equal(pkg.dependencies['@fontsource-variable/jetbrains-mono'], '5.3.0');
  assert.deepEqual(Object.keys(pkg.dependencies).sort(), ['@fontsource-variable/jetbrains-mono', '@radix-ui/react-radio-group', 'react', 'react-dom']);
  assert.doesNotMatch(await readFile(join(consumer, 'src/styles.css'), 'utf8'), /@import|@tailwind/);
  await command('pnpm', ['exec', 'tsc', '--noEmit'], consumer);
  await command('pnpm', ['exec', 'vite', 'build'], consumer);
  preview = await serveInputArtifact(join(consumer, 'dist'));
  console.log(`Radio Group standalone consumer: ${preview.url}`);
  const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'], reducedMotion: 'reduce' });
  const app = await context.newPage();
  const errors = [];
  app.on('pageerror', error => errors.push(error.message));
  await app.goto(preview.url);
  await assertRadioGroupContract(app);
  for (const theme of ['light', 'dark']) {
    await app.evaluate(value => document.documentElement.className = value, theme);
    const radio = app.getByRole('radio', { name: 'Alpha', exact: true });
    assert.equal(await radio.evaluate(el => getComputedStyle(el).backgroundColor), theme === 'dark' ? 'rgb(32, 34, 29)' : 'rgb(247, 247, 239)');
    assert.match(await radio.evaluate(el => getComputedStyle(el).fontFamily), /JetBrains Mono/);
    for (const width of [1440, 390, 320]) {
      await app.setViewportSize({ width, height: 900 });
      assert.ok(await app.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      await app.screenshot({ path: `/tmp/yads-radio-group-standalone-${theme}-${width}.png`, fullPage: true });
    }
  }
  // A second build verifies actual clipboard modules, with only consumer layout utilities.
  docs = await serveInputArtifact('out');
  const page = await context.newPage();
  await page.goto(`${docs.url}/radio-group/`);
  const imports = [];
  const examples = [];
  async function copySection(id, filename = id) {
    await page.locator(`#${id}`).getByRole('button', { name: 'Copy sample' }).click();
    const source = await page.evaluate(() => navigator.clipboard.readText());
    assert.match(source, /from ['"]@\/components\/ui\/yads-radio-group['"]/);
    await writeFile(join(consumer, 'src', `${filename}.tsx`), source);
    const name = `Example${imports.length}`;
    imports.push(`import ${name} from './${filename}';`);
    examples.push(`<section aria-label="${filename}"><${name} /></section>`);
  }
  for (const id of ['radio-group-playground', 'radio-group-helper', 'radio-group-form', 'radio-group-customization']) await copySection(id);
  const playground = page.locator('#radio-group-playground');
  await playground.getByRole('radio', { name: 'Express', exact: true }).click();
  await copySection('radio-group-playground', 'selected-express');
  await choosePlaygroundOption(playground, 'Orientation', 'horizontal');
  await copySection('radio-group-playground', 'horizontal');
  for (const state of ['disabled', 'invalid']) {
    await choosePlaygroundOption(playground, 'Group state', state);
    await copySection('radio-group-playground', `state-${state}`);
  }
  await writeFile(join(consumer, 'src/main.tsx'), `import { createRoot } from 'react-dom/client';
${imports.join('\n')}
import './styles.css';
createRoot(document.getElementById('root')!).render(<main>${examples.join('\n')}</main>);`);
  await prepareDocumentationConsumer(consumer, payload);
  await command('pnpm', ['exec', 'tsc', '--noEmit'], consumer);
  await command('pnpm', ['exec', 'vite', 'build'], consumer);
  await app.goto(preview.url);
  const sample = name => app.getByRole('region', { name, exact: true });
  const first = sample('radio-group-playground');
  await first.getByText('Express', { exact: true }).click();
  assert.equal(await first.getByRole('radio', { name: 'Express', exact: true }).getAttribute('aria-checked'), 'true');
  assert.equal(await sample('selected-express').getByRole('radio', { name: 'Express', exact: true }).getAttribute('aria-checked'), 'true');
  assert.equal(await sample('horizontal').getByRole('radiogroup').getAttribute('aria-orientation'), 'horizontal');
  assert.ok(await sample('state-disabled').getByRole('radio').first().isDisabled());
  assert.equal(await sample('state-invalid').getByRole('radiogroup').getAttribute('aria-invalid'), 'true');
  const helper = sample('radio-group-helper');
  assert.equal(await helper.getByRole('radiogroup').getAttribute('aria-invalid'), 'true');
  await helper.getByRole('radio', { name: 'Express', exact: true }).click();
  assert.equal(await helper.getByRole('radiogroup').getAttribute('aria-invalid'), null);
  const form = sample('radio-group-form');
  await form.getByRole('radio', { name: 'Express', exact: true }).click();
  await form.getByRole('button', { name: 'Save delivery' }).click();
  await form.getByText('Submitted locally: express', { exact: true }).waitFor();
  await form.getByRole('button', { name: 'Reset form' }).click();
  assert.equal(await form.getByRole('radio', { name: 'Standard', exact: true }).getAttribute('aria-checked'), 'true');
  for (const theme of ['light', 'dark']) {
    await app.evaluate(value => document.documentElement.className = value, theme);
    const custom = sample('radio-group-customization').getByRole('radio').first();
    await custom.focus(); await app.keyboard.press('Tab'); await app.keyboard.press('Shift+Tab');
    assert.equal(await custom.evaluate(el => getComputedStyle(el).width), '24px');
    assert.equal(await custom.evaluate(el => getComputedStyle(el).outlineWidth), '2px');
    assert.equal(await custom.evaluate(el => getComputedStyle(el).backgroundColor), theme === 'dark' ? 'rgb(32, 34, 29)' : 'rgb(247, 247, 239)');
    for (const width of [1440, 390, 320]) {
      await app.setViewportSize({ width, height: 900 });
      assert.ok(await app.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      await app.screenshot({ path: `/tmp/yads-radio-group-consumer-${theme}-${width}.png`, fullPage: true });
    }
  }
  assert.deepEqual(errors, []);
  passed = true;
  console.log('Passed real registry install, independent no-Tailwind TS/production build, browser keyboard/forms/validation/reset/asChild, actual collapsed clipboard modules and every playground state/orientation through a second TS/production build with consumer-only layout utilities.');
} finally {
  await browser.close(); await docs?.close(); await registry?.close(); await preview?.close();
  if (passed && !process.env.YADS_KEEP_CONSUMER) await rm(scratch, { recursive: true, force: true });
  else console.log(`Radio Group consumer retained: ${scratch}`);
}
