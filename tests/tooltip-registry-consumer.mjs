import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { cp, mkdtemp, readFile, rm, writeFile, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { chromium } from 'playwright-core';
import { serveInputArtifact } from './helpers/input-static-server.mjs';
import { choosePlaygroundOption } from './helpers/playground-choice.mjs';
import { focusTooltip, tooltipSurface, verifyTooltipBounds, verifyTooltipInteraction } from './helpers/tooltip-contract.mjs';

const run = promisify(execFile);
const scratch = await mkdtemp(join(tmpdir(), 'yads-tooltip-consumer-'));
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
  await cp(new URL('./fixtures/tooltip-registry/', import.meta.url), consumer, { recursive: true });
  browser = await chromium.launch({ channel: 'chrome' });
  const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'], reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto(`${docs.url}/tooltip/`);
  const imports = [];
  const examples = [];
  async function copySection(id, filename) {
    await page.locator(`#${id}`).getByRole('button', { name: 'Copy sample' }).click();
    const source = await page.evaluate(() => navigator.clipboard.readText());
    assert.match(source, /from "@\/components\/ui\/yads-tooltip"/);
    assert.doesNotMatch(source, /className="(?:flex|grid|gap-|space-)/, 'Clipboard examples carry their own layouts');
    await writeFile(join(consumer, 'src', `${filename}.tsx`), source);
    const name = `Example${imports.length}`;
    imports.push(`import ${name} from './${filename}';`);
    examples.push(`<section aria-label="${filename}"><${name} /></section>`);
  }
  for (const id of ['tooltip-playground', 'tooltip-controlled', 'tooltip-provider', 'tooltip-customization']) await copySection(id, id);
  const playground = page.locator('#tooltip-playground');
  for (const side of ['top', 'right', 'bottom', 'left']) {
    await choosePlaygroundOption(playground, 'Side', side);
    for (const delay of ['0', '700', '1200']) {
      await choosePlaygroundOption(playground, 'Hover delay', delay);
      await copySection('tooltip-playground', `state-${side}-${delay}`);
    }
  }
  await cp(join(consumer, 'src/tooltip-contract.tsx.template'), join(consumer, 'src/tooltip-contract.tsx'));
  await rm(join(consumer, 'src/tooltip-contract.tsx.template'));
  await writeFile(join(consumer, 'src/main.tsx'), `import { createRoot } from 'react-dom/client';
import TooltipContract from './tooltip-contract';
${imports.join('\n')}
import './styles.css';
createRoot(document.getElementById('root')!).render(<main><TooltipContract />${examples.join('\n')}</main>);
`);
  const payload = join(scratch, 'registry');
  await command('pnpm', ['exec', 'shadcn', 'build', '--output', payload], process.cwd());
  const item = JSON.parse(await readFile(join(payload, 'tooltip.json'), 'utf8'));
  assert.deepEqual(item.files.map(file => file.target), ['@ui/yads-tooltip.tsx', '@ui/tooltip.module.css']);
  assert.deepEqual(item.dependencies, ['@radix-ui/react-tooltip@1.4.1', '@fontsource-variable/jetbrains-mono@5.3.0']);
  registry = await serveInputArtifact(payload);
  await command('pnpm', ['install', '--ignore-scripts'], consumer);
  const shadcn = join(process.cwd(), 'node_modules/.bin/shadcn');
  await command(shadcn, ['add', `${registry.url}/tooltip.json`, '--yes', '--cwd', consumer], consumer);
  assert.deepEqual((await readdir(join(consumer, 'src/components/ui'))).sort(), ['tooltip.module.css', 'yads-tooltip.tsx']);
  const pkg = JSON.parse(await readFile(join(consumer, 'package.json'), 'utf8'));
  assert.deepEqual(Object.keys(pkg.dependencies).sort(), ['@fontsource-variable/jetbrains-mono', '@radix-ui/react-tooltip', 'react', 'react-dom']);
  assert.equal(pkg.dependencies['@radix-ui/react-tooltip'], '1.4.1');
  assert.equal(pkg.dependencies['@fontsource-variable/jetbrains-mono'], '5.3.0');
  // Button is a separately installed composition in copied modules, not Tooltip closure.
  await command(shadcn, ['add', `${registry.url}/button.json`, '--yes', '--cwd', consumer], consumer);
  assert.doesNotMatch(await readFile(join(consumer, 'src/styles.css'), 'utf8'), /@import|@tailwind/);
  const finalPackage = JSON.parse(await readFile(join(consumer, 'package.json'), 'utf8'));
  assert.ok(!finalPackage.dependencies.tailwindcss && !finalPackage.devDependencies.tailwindcss);
  await command('pnpm', ['exec', 'tsc', '--noEmit'], consumer);
  await command('pnpm', ['exec', 'vite', 'build'], consumer);
  preview = await serveInputArtifact(join(consumer, 'dist'));
  console.log(`Tooltip installed consumer: ${preview.url}`);
  const app = await context.newPage();
  const errors = [];
  app.on('pageerror', error => errors.push(error.message));
  await app.goto(preview.url);
  await app.locator('[data-initial]').waitFor();
  assert.equal(await app.getByRole('tooltip').innerText(), 'Initial uncontrolled description.');
  await app.keyboard.press('Escape');
  const native = app.getByRole('region', { name: 'Tooltip contract', exact: true });
  const trigger = native.getByRole('button', { name: 'Native action', exact: true });
  assert.equal(await trigger.getAttribute('data-contract'), 'trigger');
  assert.equal(await trigger.getAttribute('data-child-ref'), 'BUTTON');
  assert.equal(await trigger.getAttribute('type'), 'button');
  await native.getByRole('button', { name: 'Focus forwarded ref', exact: true }).click();
  assert.ok(await trigger.evaluate(el => el === document.activeElement && el.tagName === 'BUTTON'));
  await native.locator('[data-events]').filter({ hasText: 'focused' }).waitFor();
  await app.keyboard.press('Escape');
  await trigger.press('Tab');
  await verifyTooltipInteraction(app, trigger, 'Supplemental native description.', 400);
  for (const event of ['focused', 'blurred', 'clicked', 'escaped', 'content-ref:DIV']) assert.ok((await native.locator('[data-events]').innerText()).includes(event), `${event} forwarded`);
  await focusTooltip(app, trigger);
  await app.getByRole('tooltip').waitFor();
  await native.getByRole('button', { name: 'Focus forwarded ref', exact: true }).click();
  await native.locator('[data-events]').filter({ hasText: 'outside' }).waitFor();
  await app.keyboard.press('Escape');
  assert.equal(await native.getByRole('button', { name: 'Callback action', exact: true }).getAttribute('data-callback-ref'), 'attached');
  await native.getByRole('button', { name: 'Toggle callback trigger' }).click();
  await native.locator('[data-events]').filter({ hasText: 'callback-cleanup' }).waitFor();
  const disabled = native.getByRole('button', { name: 'Disabled action', exact: true });
  assert.ok(await disabled.isDisabled());
  const initiallyOpen = native.getByRole('button', { name: 'Initially open', exact: true });
  await focusTooltip(app, initiallyOpen);
  await initiallyOpen.press('Tab');
  assert.equal(await disabled.evaluate(el => el === document.activeElement), false, 'Disabled trigger skipped by Tab');
  assert.ok(await native.getByRole('button', { name: 'Toggle callback trigger' }).evaluate(el => el === document.activeElement));
  await app.keyboard.press('Escape');
  const alternative = native.getByRole('button', { name: 'Alternative description', exact: true });
  await focusTooltip(app, alternative);
  await app.getByRole('tooltip').waitFor();
  assert.equal(await app.getByRole('tooltip').innerText(), 'Short alternative description.');
  assert.equal(await alternative.getAttribute('aria-describedby'), await app.getByRole('tooltip').getAttribute('id'));
  assert.equal(await app.locator('[data-content-child]').getAttribute('data-content-child-ref'), 'DIV');
  assert.ok(await tooltipSurface(app).evaluate(el => el.parentElement.parentElement === document.body), 'Content uses a body portal');
  await app.keyboard.press('Escape');
  const copiedTrigger = app.getByRole('region', { name: 'tooltip-playground', exact: true }).getByRole('button', { name: 'Save draft', exact: true });
  await verifyTooltipInteraction(app, copiedTrigger, 'Keeps a local copy on this device.');
  const controlled = app.getByRole('region', { name: 'tooltip-controlled', exact: true });
  await controlled.scrollIntoViewIfNeeded();
  await app.waitForTimeout(100);
  await controlled.getByRole('checkbox').check();
  await app.getByRole('tooltip').waitFor();
  await app.keyboard.press('Escape');
  assert.equal(await controlled.getByRole('checkbox').isChecked(), false);
  assert.equal(await controlled.getByRole('status').innerText(), 'Description closed');
  const provider = app.getByRole('region', { name: 'tooltip-provider', exact: true });
  await provider.getByRole('button', { name: 'Archive', exact: true }).hover();
  await app.getByRole('tooltip').waitFor();
  const nextTrigger = await provider.getByRole('button', { name: 'Duplicate', exact: true }).boundingBox();
  await app.mouse.move(nextTrigger.x + nextTrigger.width / 2, nextTrigger.y + nextTrigger.height / 2, { steps: 10 });
  await app.waitForTimeout(120);
  assert.equal(await app.getByRole('tooltip').innerText(), 'Creates an editable copy of this report.');
  await app.keyboard.press('Escape');
  for (const side of ['top', 'right', 'bottom', 'left']) for (const delay of ['0', '700', '1200']) {
    const stateTrigger = app.getByRole('region', { name: `state-${side}-${delay}`, exact: true }).getByRole('button');
    await focusTooltip(app, stateTrigger); // Focus intentionally bypasses every hover delay.
    await app.getByRole('tooltip').waitFor();
    assert.equal(await app.getByRole('tooltip').innerText(), 'Keeps a local copy on this device.');
    await app.keyboard.press('Escape');
  }
  for (const theme of ['light', 'dark']) {
    await app.evaluate(value => document.documentElement.className = value, theme);
    for (const [name, expected] of [['Scoped dark', 'dark'], ['Scoped light', 'light'], ['Data theme', 'dark']]) {
      await focusTooltip(app, native.getByRole('button', { name, exact: true }));
      await tooltipSurface(app).waitFor();
      assert.equal(await tooltipSurface(app).getAttribute('data-yads-theme'), expected);
      assert.equal(await tooltipSurface(app).evaluate(el => getComputedStyle(el).backgroundColor), expected === 'dark' ? 'rgb(32, 34, 29)' : 'rgb(247, 247, 239)');
      await app.keyboard.press('Escape');
    }
    await focusTooltip(app, native.getByRole('button', { name: 'Scoped dark', exact: true }));
    await tooltipSurface(app).waitFor();
    await native.locator('[data-scoped]').evaluate(el => el.className = 'light');
    await tooltipSurface(app).and(app.locator('[data-yads-theme=light]')).waitFor();
    await native.locator('[data-scoped]').evaluate(el => el.setAttribute('data-theme', 'dark'));
    await tooltipSurface(app).and(app.locator('[data-yads-theme=dark]')).waitFor();
    await native.locator('[data-scoped]').evaluate(el => { el.removeAttribute('data-theme'); el.className = 'dark'; });
    await app.keyboard.press('Escape');
    const custom = app.getByRole('region', { name: 'tooltip-customization', exact: true }).getByRole('button');
    await focusTooltip(app, custom);
    await tooltipSurface(app).waitFor();
    assert.equal(await tooltipSurface(app).evaluate(el => getComputedStyle(el).borderTopStyle), 'dashed');
    assert.equal(await tooltipSurface(app).evaluate(el => getComputedStyle(el).borderTopWidth), '2px');
    await app.keyboard.press('Escape');
    for (const width of [1440, 390, 320]) {
      await app.setViewportSize({ width, height: 900 });
      assert.ok(await app.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${theme}/${width} fits`);
      await focusTooltip(app, app.locator('[data-collision]'));
      await tooltipSurface(app).waitFor();
      await verifyTooltipBounds(app, width);
      assert.equal(await tooltipSurface(app).getAttribute('data-side'), 'bottom', 'Top-edge collision flips to bottom');
      assert.equal(await tooltipSurface(app).evaluate(el => getComputedStyle(el).backgroundColor), theme === 'dark' ? 'rgb(32, 34, 29)' : 'rgb(247, 247, 239)');
      // Global app tokens must not recolor the isolated surface.
      await tooltipSurface(app).evaluate(el => el.style.setProperty('--background', '300 100% 50%'));
      assert.equal(await tooltipSurface(app).evaluate(el => getComputedStyle(el).backgroundColor), theme === 'dark' ? 'rgb(32, 34, 29)' : 'rgb(247, 247, 239)');
      await app.screenshot({ path: `/tmp/yads-tooltip-consumer-${theme}-${width}.png`, fullPage: false });
      await app.keyboard.press('Escape');
      await focusTooltip(app, copiedTrigger); // Blur edge before the next focus opens it again.
      await app.keyboard.press('Escape');
    }
  }
  assert.deepEqual(errors, []);
  passed = true;
  console.log('Passed actual clipboard modules and all 12 playground configurations → real shadcn@4.23.1 add → independent two-file dependency closure and separately installed Button → no-Tailwind/no-reset/no-site-theme fresh tsc/Vite build; native/child/content/callback-cleanup refs, events/asChild, hover/focus/descriptions/dismissal/transit, controlled/defaultOpen/provider, disabled Tab, live nearest themes/light islands and collision/reduced-motion light/dark 1440/390/320 layouts. Unpublished GitHub delivery is not verified.');
} finally {
  await browser?.close();
  await docs.close();
  await registry?.close();
  await preview?.close();
  if (passed && !process.env.YADS_KEEP_CONSUMER) await rm(scratch, { recursive: true, force: true });
  else console.log(`Tooltip consumer retained: ${scratch}`);
}
