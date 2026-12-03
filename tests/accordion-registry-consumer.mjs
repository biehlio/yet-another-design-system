import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { cp, mkdtemp, readFile, rm, writeFile, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { chromium } from 'playwright-core';
import { serveInputArtifact } from './helpers/input-static-server.mjs';
import { choosePlaygroundOption } from './helpers/playground-choice.mjs';
import { verifyAccordionSingle, verifyAccordionExamples } from './helpers/accordion-contract.mjs';

const run = promisify(execFile);
const scratch = await mkdtemp(join(tmpdir(), 'yads-accordion-consumer-'));
const consumer = join(scratch, 'consumer');
let passed = false;
let registry, preview, browser;
const docs = await serveInputArtifact('out');
async function command(executable, args, cwd) {
  console.log(`> ${executable} ${args.join(' ')} (cwd: ${cwd})`);
  const result = await run(executable, args, { cwd, timeout: 180_000, maxBuffer: 5_000_000 });
  console.log(result.stdout, result.stderr);
}
try {
  browser = await chromium.launch({ channel: 'chrome' });
  await cp(new URL('./fixtures/accordion-registry/', import.meta.url), consumer, { recursive: true });
  const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'], reducedMotion: 'reduce', colorScheme: 'dark' });
  const page = await context.newPage();
  await page.goto(`${docs.url}/accordion/`);
  const imports = [], examples = [];
  async function copySection(id, filename = id) {
    await page.locator(`#${id}`).getByRole('button', { name: 'Copy sample' }).click();
    const source = await page.evaluate(() => navigator.clipboard.readText());
    assert.match(source, /from "@\/components\/ui\/yads-accordion"/);
    assert.doesNotMatch(source, /className="(?:grid|flex|gap-|w-)|@tailwind/);
    await writeFile(join(consumer, 'src', `${filename}.tsx`), source);
    const name = `Example${imports.length}`;
    imports.push(`import ${name} from './${filename}';`);
    examples.push(`<section aria-label="${filename}"><${name} /></section>`);
  }
  for (const id of ['accordion-playground', 'accordion-multiple', 'accordion-required', 'accordion-focus', 'accordion-customization']) await copySection(id);
  const playground = page.locator('#accordion-playground');
  await playground.getByRole('button', { name: 'What is included?' }).click();
  await copySection('accordion-playground', 'empty-single');
  await choosePlaygroundOption(playground, 'Single collapse', 'required');
  await copySection('accordion-playground', 'required-single');
  for (const availability of ['disabled-item', 'disabled-all']) {
    await choosePlaygroundOption(playground, 'Availability', availability);
    await copySection('accordion-playground', `single-${availability}`);
  }
  await playground.getByRole('button', { name: 'Reset playground' }).click();
  await choosePlaygroundOption(playground, 'Expansion mode', 'multiple');
  await playground.getByRole('button', { name: 'When will my order ship?' }).click();
  await copySection('accordion-playground', 'controlled-multiple');
  for (const availability of ['disabled-item', 'disabled-all']) {
    await choosePlaygroundOption(playground, 'Availability', availability);
    await copySection('accordion-playground', `multiple-${availability}`);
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
  const item = JSON.parse(await readFile(join(payload, 'accordion.json'), 'utf8'));
  assert.deepEqual(item.files.map(file => file.target), ['@ui/yads-accordion.tsx', '@ui/accordion.module.css']);
  assert.deepEqual(item.dependencies, ['@radix-ui/react-accordion@1.3.1', '@fontsource-variable/jetbrains-mono@5.3.0']);
  registry = await serveInputArtifact(payload);
  await command('pnpm', ['install', '--ignore-scripts'], consumer);
  await command(join(process.cwd(), 'node_modules/.bin/shadcn'), ['add', `${registry.url}/accordion.json`, '--yes', '--cwd', consumer], consumer);
  assert.deepEqual((await readdir(join(consumer, 'src/components/ui'))).sort(), ['accordion.module.css', 'yads-accordion.tsx']);
  const pkg = JSON.parse(await readFile(join(consumer, 'package.json'), 'utf8'));
  assert.equal(pkg.dependencies['@radix-ui/react-accordion'], '1.3.1');
  assert.equal(pkg.dependencies['@fontsource-variable/jetbrains-mono'], '5.3.0');
  assert.deepEqual(Object.keys(pkg.dependencies).sort(), ['@fontsource-variable/jetbrains-mono', '@radix-ui/react-accordion', 'react', 'react-dom']);
  assert.doesNotMatch(await readFile(join(consumer, 'src/styles.css'), 'utf8'), /@import|@tailwind/);
  await command('pnpm', ['audit', '--prod'], consumer);
  await command('pnpm', ['exec', 'tsc', '--noEmit'], consumer);
  await command('pnpm', ['exec', 'vite', 'build'], consumer);
  preview = await serveInputArtifact(join(consumer, 'dist'));
  console.log(`Accordion installed consumer: ${preview.url}`);
  const app = await context.newPage();
  const errors = [];
  app.on('pageerror', error => errors.push(error.message));
  await app.goto(preview.url);
  const section = name => app.locator(`section[aria-label="${name}"]`);
  const first = section('accordion-playground').getByRole('button', { name: 'What is included?' });
  const root = first.locator('xpath=../../..');
  assert.equal(await root.evaluate(el => getComputedStyle(el).backgroundColor), 'rgb(247, 247, 239)', 'Standalone defaults light even on a dark OS');
  await verifyAccordionSingle(section('accordion-playground'));
  await verifyAccordionExamples(app, section('accordion-multiple'), section('accordion-required'), section('accordion-focus'));
  assert.equal(await section('empty-single').getByRole('region').count(), 0);
  const required = section('required-single').getByRole('button', { name: 'What is included?' });
  await required.press('Enter');
  assert.equal(await required.getAttribute('aria-expanded'), 'true');
  for (const mode of ['single', 'multiple']) {
    assert.ok(await section(`${mode}-disabled-item`).getByRole('button', { name: 'When will my order ship?' }).isDisabled());
    for (const trigger of await section(`${mode}-disabled-all`).getByRole('button').all()) assert.ok(await trigger.isDisabled());
  }
  const controlledMultiple = section('controlled-multiple');
  const controlledFirst = controlledMultiple.getByRole('button', { name: 'What is included?' });
  const controlledShipping = controlledMultiple.getByRole('button', { name: 'When will my order ship?' });
  assert.equal(await controlledFirst.getAttribute('aria-expanded'), 'true');
  assert.equal(await controlledShipping.getAttribute('aria-expanded'), 'true');
  await controlledShipping.click();
  assert.equal(await controlledFirst.getAttribute('aria-expanded'), 'true');
  assert.equal(await controlledShipping.getAttribute('aria-expanded'), 'false');
  const native = section('Native contract');
  const nativeFirst = native.getByRole('button', { name: 'Native first', exact: true });
  await native.getByRole('button', { name: 'Focus forwarded ref' }).click();
  assert.ok(await nativeFirst.evaluate(el => el === document.activeElement));
  assert.equal(await nativeFirst.evaluate(el => el.parentElement.tagName), 'H2');
  for (const [part, tag] of [['root', 'DIV'], ['item', 'DIV'], ['trigger', 'BUTTON'], ['content', 'DIV'], ['composed-root', 'ARTICLE'], ['composed-item', 'SECTION'], ['composed-content', 'SECTION']]) {
    const element = native.locator(`[data-contract="${part}"]`);
    assert.equal(await element.getAttribute('data-ref-target'), tag, `${part} forwarded ref`);
    if (!part.startsWith('composed')) assert.equal(await element.getAttribute('title'), `Forwarded ${part}`);
  }
  assert.equal(await native.getByRole('button', { name: 'Composed heading' }).evaluate(el => el.parentElement.tagName), 'H4');
  const draft = native.getByRole('textbox', { name: 'Retained draft' });
  await draft.fill('retained');
  await nativeFirst.click();
  assert.equal(await nativeFirst.getAttribute('aria-expanded'), 'false');
  assert.equal(await native.locator('[data-submitted]').innerText(), '', 'Trigger does not submit the form');
  assert.equal(await native.getByRole('textbox', { name: 'Retained draft' }).count(), 0, 'Force-mounted closed input hidden from accessibility');
  assert.equal(await native.locator('[data-contract=content]').count(), 1, 'forceMount retains DOM');
  await nativeFirst.press('Tab');
  const nativeSecond = native.getByRole('button', { name: 'Native second', exact: true });
  assert.ok(await nativeSecond.evaluate(el => el === document.activeElement), 'Closed force-mounted input skipped');
  await nativeSecond.press('Tab');
  assert.ok(await native.getByRole('button', { name: 'Submit contract' }).evaluate(el => el === document.activeElement), 'Disabled item skipped');
  await nativeFirst.click();
  assert.equal(await draft.inputValue(), 'retained');
  assert.equal(await nativeSecond.getAttribute('aria-expanded'), 'true', 'Controlled multiple preserves siblings');
  const events = await native.locator('[data-events]').innerText();
  for (const event of ['focused', 'blurred', 'clicked']) assert.ok(events.includes(event));
  await native.getByRole('button', { name: 'Close all controlled' }).click();
  assert.equal(await native.locator('[data-value]').innerText(), '[]');
  assert.equal(await nativeFirst.getAttribute('aria-expanded'), 'false');
  assert.equal(await nativeSecond.getAttribute('aria-expanded'), 'false');
  await native.getByRole('button', { name: 'Submit contract' }).click();
  assert.deepEqual(JSON.parse(await native.locator('[data-submitted]').innerText()), { draft: 'retained' }, 'Only nested native field submits, Accordion adds no form value');
  const initiallyClosed = native.getByRole('button', { name: 'Initially closed' });
  assert.equal(await initiallyClosed.getAttribute('aria-expanded'), 'false');
  await initiallyClosed.press('Enter');
  await initiallyClosed.press('Enter');
  assert.equal(await initiallyClosed.getAttribute('aria-expanded'), 'true', 'Noncollapsible does not initialize a value but stays open after selection');
  for (const dir of ['ltr', 'rtl']) {
    const horizontalFirst = native.getByRole('button', { name: `${dir} first`, exact: true });
    const horizontalSecond = native.getByRole('button', { name: `${dir} second`, exact: true });
    await horizontalFirst.focus();
    await horizontalFirst.press(dir === 'ltr' ? 'ArrowRight' : 'ArrowLeft');
    assert.ok(await horizontalSecond.evaluate(el => el === document.activeElement));
    await horizontalSecond.press('Home');
    assert.ok(await horizontalFirst.evaluate(el => el === document.activeElement));
  }
  for (const theme of ['light', 'dark']) {
    await app.evaluate(value => document.documentElement.className = value, theme);
    await first.focus();
    await first.press('Tab');
    await app.keyboard.press('Shift+Tab');
    assert.ok(await first.evaluate(el => el.matches(':focus-visible')));
    assert.equal(await first.evaluate(el => getComputedStyle(el).outlineWidth), '2px');
    assert.equal(await root.evaluate(el => getComputedStyle(el).backgroundColor), theme === 'dark' ? 'rgb(32, 34, 29)' : 'rgb(247, 247, 239)');
    assert.match(await first.evaluate(el => getComputedStyle(el).fontFamily), /JetBrains Mono/);
    await app.evaluate(() => document.fonts.ready);
    assert.ok(await app.evaluate(() => document.fonts.check('16px "JetBrains Mono Variable"')));
    const indicator = first.locator('span[aria-hidden=true]');
    assert.equal(await indicator.evaluate(el => getComputedStyle(el).transitionDuration), '0s');
    await app.emulateMedia({ reducedMotion: 'no-preference' });
    assert.equal(await indicator.evaluate(el => getComputedStyle(el).transitionDuration), '0.16s');
    await app.emulateMedia({ reducedMotion: 'reduce' });
    const custom = section('accordion-customization').getByRole('button', { name: 'What is included?' });
    await custom.focus();
    assert.equal(await custom.evaluate(el => getComputedStyle(el).borderInlineStartWidth), '3px');
    assert.equal(await custom.evaluate(el => getComputedStyle(el).outlineWidth), '2px');
    for (const width of [1440, 390, 320]) {
      await app.setViewportSize({ width, height: 900 });
      assert.ok(await app.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `Consumer ${theme}/${width} fits`);
      await app.screenshot({ path: `/tmp/yads-accordion-consumer-${theme}-${width}.png`, fullPage: true });
    }
  }
  assert.deepEqual(errors, []);
  passed = true;
  console.log('Passed all actual clipboard modules/configurations → real shadcn@4.23.1 add → fresh no-Tailwind/no-reset/no-site-CSS consumer audit/tsc/Vite; modes/keyboard/associations/all refs/native props/events/forceMount/asChild/heading levels/form isolation/reduced motion and light/dark 1440/390/320 layouts. Unpublished GitHub-pinned delivery is not verified.');
} finally {
  await browser?.close();
  await docs.close();
  await registry?.close();
  await preview?.close();
  if (passed && !process.env.YADS_KEEP_CONSUMER) await rm(scratch, { recursive: true, force: true });
  else console.log(`Accordion consumer retained: ${scratch}`);
}
