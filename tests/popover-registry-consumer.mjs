import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { cp, mkdtemp, readFile, rm, writeFile, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { chromium } from 'playwright-core';
import { serveInputArtifact } from './helpers/input-static-server.mjs';
import { choosePlaygroundOption } from './helpers/playground-choice.mjs';
import { verifyControlTheme, verifyDimensionsInteraction, verifyPopoverBounds } from './helpers/popover-contract.mjs';

const run = promisify(execFile);
const scratch = await mkdtemp(join(tmpdir(), 'yads-popover-consumer-'));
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
  await cp(new URL('./fixtures/popover-registry/', import.meta.url), consumer, { recursive: true });
  browser = await chromium.launch({ channel: 'chrome' });
  const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'], reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto(`${docs.url}/popover/`);
  const imports = [];
  const examples = [];
  async function copySection(id, filename) {
    await page.locator(`#${id}`).getByRole('button', { name: 'Copy sample' }).click();
    const source = await page.evaluate(() => navigator.clipboard.readText());
    assert.match(source, /from "@\/components\/ui\/yads-popover"/);
    assert.doesNotMatch(source, /className="(?:flex|grid|gap-|space-)/, 'Clipboard examples carry their own layouts');
    await writeFile(join(consumer, 'src', `${filename}.tsx`), source);
    const name = `Example${imports.length}`;
    imports.push(`import ${name} from './${filename}';`);
    examples.push(`<section aria-label="${filename}"><${name} /></section>`);
  }
  for (const id of ['popover-playground', 'popover-controlled', 'popover-customization']) await copySection(id, id);
  const playground = page.locator('#popover-playground');
  for (const side of ['top', 'right', 'bottom', 'left']) {
    await choosePlaygroundOption(playground, 'Side', side);
    for (const mode of ['nonmodal', 'modal']) {
      await choosePlaygroundOption(playground, 'Mode', mode);
      await copySection('popover-playground', `state-${side}-${mode}`);
    }
  }
  await cp(join(consumer, 'src/popover-contract.tsx.template'), join(consumer, 'src/popover-contract.tsx'));
  await rm(join(consumer, 'src/popover-contract.tsx.template'));
  await writeFile(join(consumer, 'src/main.tsx'), `import { createRoot } from 'react-dom/client';
import PopoverContract from './popover-contract';
${imports.join('\n')}
import './styles.css';
createRoot(document.getElementById('root')!).render(<main><PopoverContract />${examples.join('\n')}</main>);
`);
  const payload = join(scratch, 'registry');
  await command('pnpm', ['exec', 'shadcn', 'build', '--output', payload], process.cwd());
  const item = JSON.parse(await readFile(join(payload, 'popover.json'), 'utf8'));
  assert.deepEqual(item.files.map(file => file.target), ['@ui/yads-popover.tsx', '@ui/popover.module.css']);
  assert.deepEqual(item.dependencies, ['@radix-ui/react-popover@1.3.1', '@fontsource-variable/jetbrains-mono@5.3.0']);
  registry = await serveInputArtifact(payload);
  await command('pnpm', ['install', '--ignore-scripts'], consumer);
  const shadcn = join(process.cwd(), 'node_modules/.bin/shadcn');
  await command(shadcn, ['add', `${registry.url}/popover.json`, '--yes', '--cwd', consumer], consumer);
  assert.deepEqual((await readdir(join(consumer, 'src/components/ui'))).sort(), ['popover.module.css', 'yads-popover.tsx']);
  const pkg = JSON.parse(await readFile(join(consumer, 'package.json'), 'utf8'));
  assert.deepEqual(Object.keys(pkg.dependencies).sort(), ['@fontsource-variable/jetbrains-mono', '@radix-ui/react-popover', 'react', 'react-dom']);
  assert.equal(pkg.dependencies['@radix-ui/react-popover'], '1.3.1');
  assert.equal(pkg.dependencies['@fontsource-variable/jetbrains-mono'], '5.3.0');
  // Composition is installed only after auditing Popover's independent closure.
  for (const name of ['button', 'input', 'field']) await command(shadcn, ['add', `${registry.url}/${name}.json`, '--yes', '--cwd', consumer], consumer);
  assert.doesNotMatch(await readFile(join(consumer, 'src/styles.css'), 'utf8'), /@import|@tailwind/);
  const finalPackage = JSON.parse(await readFile(join(consumer, 'package.json'), 'utf8'));
  assert.ok(!finalPackage.dependencies.tailwindcss && !finalPackage.devDependencies.tailwindcss);
  await command('pnpm', ['exec', 'tsc', '--noEmit'], consumer);
  await command('pnpm', ['exec', 'vite', 'build'], consumer);
  preview = await serveInputArtifact(join(consumer, 'dist'));
  console.log(`Popover installed consumer: ${preview.url}`);
  const app = await context.newPage();
  const errors = [];
  app.on('pageerror', error => errors.push(error.message));
  await app.goto(preview.url);
  await app.locator('[data-initial]').waitFor();
  assert.equal(await app.getByRole('dialog', { name: 'Initial panel' }).innerText(), 'Initial uncontrolled panel.');
  await app.keyboard.press('Escape');
  await app.waitForFunction(() => document.activeElement?.textContent === 'Initially open');
  const native = app.locator('section[aria-label="Popover contract"]');
  // CSS locators intentionally remain valid while modal mode hides the background from AT.
  const trigger = native.locator('[data-contract="trigger"]');
  const panel = app.getByRole('dialog', { name: 'Contract editor', exact: true });
  const outside = native.getByRole('button', { name: 'Outside destination', exact: true });
  async function escapeTo(target) {
    await app.keyboard.press('Escape');
    await app.getByRole('dialog').waitFor({ state: 'detached' });
    await app.waitForFunction(el => el === document.activeElement, await target.elementHandle());
  }
  assert.equal(await trigger.getAttribute('data-child-ref'), 'BUTTON');
  assert.equal(await trigger.getAttribute('type'), 'button');
  await native.getByRole('button', { name: 'Focus forwarded ref', exact: true }).click();
  await app.waitForFunction(el => el === document.activeElement, await trigger.elementHandle());
  await trigger.press('Enter');
  await panel.waitFor();
  await app.waitForFunction(() => document.activeElement?.id === 'contract-value');
  assert.equal(await panel.getAttribute('data-content-child-ref'), 'DIV');
  assert.ok(await panel.evaluate(el => el.parentElement.parentElement === document.body));
  await panel.getByRole('button', { name: 'Close editor' }).click();
  await panel.waitFor({ state: 'detached' });
  await app.waitForFunction(el => el === document.activeElement, await trigger.elementHandle());
  for (const event of ['focused', 'blurred', 'clicked', 'open-focus', 'close-focus', 'content-ref:DIV']) assert.ok((await native.locator('[data-events]').innerText()).includes(event));
  // Nonmodal outside click passes through and keeps focus at the destination.
  await trigger.click();
  await panel.waitFor();
  await outside.click();
  await panel.waitFor({ state: 'detached' });
  await app.waitForFunction(el => el === document.activeElement, await outside.elementHandle());
  assert.match(await native.locator('[data-events]').innerText(), /outside-clicked/);
  await trigger.click();
  await panel.waitFor();
  await app.keyboard.press('Tab');
  await app.keyboard.press('Tab');
  assert.ok(await panel.getByRole('textbox').evaluate(el => el === document.activeElement), 'Radix loops Tab even for nonmodal content');
  await outside.focus();
  await panel.waitFor({ state: 'detached' });
  await app.waitForFunction(el => el === document.activeElement, await outside.elementHandle());
  await native.getByRole('checkbox', { name: 'Prevent dismissal' }).check();
  await trigger.click();
  await panel.waitFor();
  await app.keyboard.press('Escape');
  assert.equal(await panel.count(), 1, 'Consumer can cancel Escape dismissal');
  await outside.click();
  assert.equal(await panel.count(), 1, 'Consumer can cancel pointer dismissal');
  await panel.getByRole('button', { name: 'Close editor' }).click();
  await panel.waitFor({ state: 'detached' });
  await app.waitForFunction(el => el === document.activeElement, await trigger.elementHandle());
  await native.getByRole('checkbox', { name: 'Prevent dismissal' }).uncheck();
  await native.getByRole('checkbox', { name: 'Modal behavior' }).check();
  await trigger.click();
  await panel.waitFor();
  assert.equal(await outside.count(), 0, 'Modal hides background from accessible queries');
  await app.keyboard.press('Shift+Tab');
  assert.ok(await panel.getByRole('button', { name: 'Close editor' }).evaluate(el => el === document.activeElement));
  await app.keyboard.press('Tab');
  assert.ok(await panel.getByRole('textbox').evaluate(el => el === document.activeElement));
  const outsideHandle = native.locator('[data-outside]');
  const rect = await outsideHandle.boundingBox();
  // Layer registration updates pointer eligibility and defers the document listener
  // by one task. Wait across a frame/task boundary, not a fixed timing delay.
  await app.evaluate(() => new Promise(resolve => requestAnimationFrame(() => setTimeout(resolve, 0))));
  const eventsBefore = await native.locator('[data-events]').innerText();
  await app.mouse.click(rect.x + rect.width / 2, rect.y + rect.height / 2);
  await panel.waitFor({ state: 'detached' });
  await app.waitForFunction(el => el === document.activeElement, await trigger.elementHandle());
  assert.equal((await native.locator('[data-events]').innerText()).split('outside-clicked').length, eventsBefore.split('outside-clicked').length, 'Modal blocks outside activation');
  await native.getByRole('checkbox', { name: 'Modal behavior' }).uncheck();
  assert.equal(await native.getByRole('button', { name: 'Callback action' }).getAttribute('data-callback-ref'), 'attached');
  await native.getByRole('button', { name: 'Toggle callback trigger' }).click();
  await native.locator('[data-events]').filter({ hasText: 'callback-cleanup' }).waitFor();
  const disabled = native.getByRole('button', { name: 'Disabled action' });
  assert.ok(await disabled.isDisabled());
  await native.getByRole('button', { name: 'Initially open' }).focus();
  await app.keyboard.press('Tab');
  assert.ok(await native.getByRole('button', { name: 'Toggle callback trigger' }).evaluate(el => el === document.activeElement), 'Disabled skipped by Tab');
  const copied = app.getByRole('region', { name: 'popover-playground', exact: true }).getByRole('button', { name: 'Edit dimensions', exact: true, includeHidden: true });
  await verifyDimensionsInteraction(app, copied);
  const controlled = app.getByRole('region', { name: 'popover-controlled', exact: true });
  const rename = controlled.getByRole('button', { name: 'Rename draft' });
  await rename.click();
  await app.getByRole('textbox', { name: 'Name (required)' }).fill('Consumer draft');
  await app.getByRole('button', { name: 'Done', exact: true }).click();
  await app.getByRole('dialog').waitFor({ state: 'detached' });
  await app.waitForFunction(el => el === document.activeElement, await rename.elementHandle());
  assert.equal(await controlled.getByRole('status').innerText(), 'Closed: Consumer draft');
  for (const side of ['top', 'right', 'bottom', 'left']) for (const mode of ['nonmodal', 'modal']) {
    const stateTrigger = app.getByRole('region', { name: `state-${side}-${mode}`, exact: true }).getByRole('button', { name: 'Edit dimensions', includeHidden: true });
    await stateTrigger.click();
    await app.getByRole('dialog').waitFor();
    await app.waitForFunction(() => document.activeElement?.getAttribute('name') === 'width');
    await escapeTo(stateTrigger);
  }
  for (const theme of ['light', 'dark']) {
    await app.evaluate(value => document.documentElement.className = value, theme);
    for (const [name, selector, expected] of [['Scoped dark', '[data-scoped]', 'dark'], ['Scoped light', '[data-island]', 'light'], ['Nested dark', '[data-nested]', 'dark'], ['Data theme', '[data-explicit]', 'dark']]) {
      const scope = native.locator(selector);
      await verifyControlTheme(scope.locator(':scope > [data-normal]'), expected);
      const themedTrigger = scope.getByRole('button', { name, exact: true });
      await themedTrigger.click();
      const surface = app.getByRole('dialog');
      assert.equal(await surface.getAttribute('data-yads-theme'), expected);
      await verifyControlTheme(surface, expected);
      await escapeTo(themedTrigger);
    }
    const scope = native.locator('[data-scoped]');
    const scopeTrigger = scope.getByRole('button', { name: 'Scoped dark', exact: true });
    await scopeTrigger.click();
    await app.getByRole('dialog').waitFor();
    for (const next of ['light', 'dark']) {
      await scope.evaluate((el, value) => el.className = value, next);
      await app.waitForFunction(value => document.querySelector('[role="dialog"]')?.getAttribute('data-yads-theme') === value, next);
      await verifyControlTheme(app.getByRole('dialog'), next);
      await verifyControlTheme(scope.locator(':scope > [data-normal]'), next);
    }
    for (const next of ['light', 'dark']) {
      await scope.evaluate((el, value) => el.setAttribute('data-theme', value), next);
      await app.waitForFunction(value => document.querySelector('[role="dialog"]')?.getAttribute('data-yads-theme') === value, next);
      await verifyControlTheme(app.getByRole('dialog'), next);
      await verifyControlTheme(scope.locator(':scope > [data-normal]'), next);
    }
    await scope.evaluate(el => el.removeAttribute('data-theme'));
    await escapeTo(scopeTrigger);
    const custom = app.getByRole('region', { name: 'popover-customization', exact: true }).getByRole('button');
    await custom.click();
    assert.equal(await app.getByRole('dialog').evaluate(el => getComputedStyle(el).borderTopStyle), 'dashed');
    assert.equal(await app.getByRole('dialog').evaluate(el => getComputedStyle(el).borderTopWidth), '2px');
    await escapeTo(custom);
    for (const width of [1440, 390, 320]) {
      await app.setViewportSize({ width, height: 900 });
      assert.ok(await app.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${theme}/${width} fits`);
      const edge = native.locator('[data-collision]');
      await edge.click();
      await verifyPopoverBounds(app, width);
      assert.equal(await app.getByRole('dialog').getAttribute('data-side'), 'bottom');
      assert.equal(await app.getByRole('dialog').evaluate(el => getComputedStyle(el).backgroundColor), theme === 'dark' ? 'rgb(32, 34, 29)' : 'rgb(247, 247, 239)');
      await app.getByRole('dialog').evaluate(el => el.style.setProperty('--background', '300 100% 50%'));
      assert.equal(await app.getByRole('dialog').evaluate(el => getComputedStyle(el).backgroundColor), theme === 'dark' ? 'rgb(32, 34, 29)' : 'rgb(247, 247, 239)');
      await app.screenshot({ path: `/tmp/yads-popover-consumer-${theme}-${width}.png` });
      await escapeTo(edge);
    }
  }
  const longTrigger = native.getByRole('button', { name: 'Long panel', exact: true });
  await app.setViewportSize({ width: 320, height: 420 });
  await longTrigger.click();
  const long = app.getByRole('dialog', { name: 'Long panel', exact: true });
  await long.waitFor();
  assert.ok(await long.evaluate(el => el.scrollHeight > el.clientHeight && getComputedStyle(el).overflowY === 'auto'));
  await app.waitForFunction(() => document.activeElement?.textContent === 'First action');
  await app.keyboard.press('Tab');
  await app.waitForFunction(() => document.activeElement?.textContent === 'Last action');
  assert.ok(await long.evaluate(el => el.scrollTop > 0), 'Tall panel scrolls focused action into view');
  await escapeTo(longTrigger);
  await native.getByRole('button', { name: 'Mount closed content' }).click();
  assert.equal(await app.locator('[aria-label="Force mounted"]').getAttribute('data-state'), 'closed');
  assert.equal(await app.getByRole('dialog', { name: 'Force mounted' }).count(), 0, 'Consumer hides force-mounted closed content');
  for (const event of ['escaped', 'outside', 'focus-outside', 'callback-cleanup']) assert.ok((await native.locator('[data-events]').innerText()).includes(event), `${event} forwarded`);
  assert.deepEqual(errors, []);
  passed = true;
  console.log('Passed actual clipboard modules and eight playground configurations → real shadcn add → independent two-file/font/Radix closure before separately installing compositions → fresh no-Tailwind tsc/Vite; object/child/content/callback cleanup refs, events, autofocus overrides, asChild, controlled/uncontrolled, nonmodal Tab loop/outside focus destination, modal trap/blocking, Escape/preventDefault, disabled Tab, nested nearest live themes in normal and portaled controls, customization, collision/reduced-motion light/dark 1440/390/320 and tall-content scrolling. Unpublished GitHub delivery is not verified.');
} finally {
  await browser?.close();
  await docs.close();
  await registry?.close();
  await preview?.close();
  if (passed && !process.env.YADS_KEEP_CONSUMER) await rm(scratch, { recursive: true, force: true });
  else console.log(`Popover consumer retained: ${scratch}`);
}
