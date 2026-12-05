import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { cp, mkdtemp, readFile, rm, writeFile, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { chromium } from 'playwright-core';
import { serveInputArtifact } from './helpers/input-static-server.mjs';
import { choosePlaygroundOption } from './helpers/playground-choice.mjs';
import { verifyRepositories, verifyExamples } from './helpers/collapsible-contract.mjs';

const run = promisify(execFile);
const scratch = await mkdtemp(join(tmpdir(), 'yads-collapsible-consumer-'));
const consumer = join(scratch, 'consumer');
let passed = false;
let registry, preview, browser;
const docs = await serveInputArtifact('out');
async function command(executable, args, cwd) {
  console.log(`> ${executable} ${args.join(' ')} (cwd: ${cwd})`);
  const result = await run(executable, args, { cwd, timeout: 180_000, maxBuffer: 5_000_000 });
  console.log(result.stdout, result.stderr);
}
async function verifyTheme(root, theme) {
  assert.equal(await root.evaluate(el => getComputedStyle(el).backgroundColor), theme === 'dark' ? 'rgb(32, 34, 29)' : 'rgb(247, 247, 239)');
  const trigger = root.locator('button[data-state]').first();
  assert.equal(await trigger.evaluate(el => getComputedStyle(el).color), theme === 'dark' ? 'rgb(238, 238, 226)' : 'rgb(18, 18, 18)');
  assert.match(await trigger.evaluate(el => getComputedStyle(el).fontFamily), /JetBrains Mono/);
}
try {
  await cp(new URL('./fixtures/collapsible-registry/', import.meta.url), consumer, { recursive: true });
  browser = await chromium.launch({ channel: 'chrome' });
  const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'], reducedMotion: 'reduce', colorScheme: 'dark' });
  const page = await context.newPage();
  await page.goto(`${docs.url}/collapsible/`);
  const imports = [], examples = [];
  async function copySection(id, filename = id) {
    await page.locator(`#${id}`).getByRole('button', { name: 'Copy sample' }).click();
    const source = await page.evaluate(() => navigator.clipboard.readText());
    assert.match(source, /from "@\/components\/ui\/yads-collapsible"/);
    assert.doesNotMatch(source, /@tailwind|className="(?:flex|grid|gap-|space-)/);
    await writeFile(join(consumer, 'src', `${filename}.tsx`), source);
    const name = `Example${imports.length}`;
    imports.push(`import ${name} from './${filename}';`);
    examples.push(`<section aria-label="${filename}"><${name} /></section>`);
  }
  for (const suffix of ['playground', 'uncontrolled', 'mounting', 'customization']) await copySection(`collapsible-${suffix}`);
  const playground = page.locator('#collapsible-playground');
  for (const open of [false, true]) for (const availability of ['enabled', 'disabled']) for (const mounting of ['default', 'retained']) {
    await playground.getByRole('button', { name: 'Reset playground' }).click();
    if (open) await playground.getByRole('button', { name: 'Toggle repositories', exact: true }).click();
    await choosePlaygroundOption(playground, 'Availability', availability);
    await choosePlaygroundOption(playground, 'Mounting', mounting);
    await copySection('collapsible-playground', `state-${open}-${availability}-${mounting}`);
  }
  await cp(join(consumer, 'src/native-contract.tsx.template'), join(consumer, 'src/native-contract.tsx'));
  await rm(join(consumer, 'src/native-contract.tsx.template'));
  await writeFile(join(consumer, 'src/main.tsx'), `import { createRoot } from 'react-dom/client';
import NativeContract from './native-contract';
${imports.join('\n')}
import './styles.css';
createRoot(document.getElementById('root')!).render(<main><NativeContract />${examples.join('\n')}</main>);
`);
  const payload = join(scratch, 'registry');
  await command('pnpm', ['exec', 'shadcn', 'build', '--output', payload], process.cwd());
  const item = JSON.parse(await readFile(join(payload, 'collapsible.json'), 'utf8'));
  assert.deepEqual(item.files.map(file => file.target), ['@ui/yads-collapsible.tsx', '@ui/collapsible.module.css']);
  assert.deepEqual(item.dependencies, ['@radix-ui/react-collapsible@1.2.1', '@fontsource-variable/jetbrains-mono@5.3.0']);
  registry = await serveInputArtifact(payload);
  await command('pnpm', ['install', '--ignore-scripts'], consumer);
  const shadcn = join(process.cwd(), 'node_modules/.bin/shadcn');
  await command(shadcn, ['add', `${registry.url}/collapsible.json`, '--yes', '--cwd', consumer], consumer);
  assert.deepEqual((await readdir(join(consumer, 'src/components/ui'))).sort(), ['collapsible.module.css', 'yads-collapsible.tsx']);
  const pkg = JSON.parse(await readFile(join(consumer, 'package.json'), 'utf8'));
  assert.deepEqual(Object.keys(pkg.dependencies).sort(), ['@fontsource-variable/jetbrains-mono', '@radix-ui/react-collapsible', 'react', 'react-dom']);
  assert.equal(pkg.dependencies['@radix-ui/react-collapsible'], '1.2.1');
  assert.equal(pkg.dependencies['@fontsource-variable/jetbrains-mono'], '5.3.0');
  // Button is an example dependency only, never part of Collapsible's registry closure.
  await command(shadcn, ['add', `${registry.url}/button.json`, '--yes', '--cwd', consumer], consumer);
  assert.ok(!pkg.devDependencies.tailwindcss);
  assert.doesNotMatch(await readFile(join(consumer, 'src/styles.css'), 'utf8'), /@import|@tailwind/);
  await command('pnpm', ['exec', 'tsc', '--noEmit'], consumer);
  await command('pnpm', ['exec', 'vite', 'build'], consumer);
  preview = await serveInputArtifact(join(consumer, 'dist'));
  console.log(`Collapsible installed consumer: ${preview.url}`);
  const app = await context.newPage();
  await app.route('**/favicon.ico', route => route.fulfill({ status: 204 }));
  const errors = [];
  app.on('pageerror', error => errors.push(error.message));
  app.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await app.goto(preview.url);
  const section = name => app.locator(`section[aria-label="${name}"]`);
  const repositories = section('collapsible-playground');
  const repoTrigger = repositories.getByRole('button', { name: 'Toggle repositories', exact: true });
  await verifyTheme(repoTrigger.locator('xpath=ancestor::div[@data-state][1]'), 'light');
  await verifyRepositories(repositories);
  await verifyExamples(section('collapsible-uncontrolled'), section('collapsible-mounting'), section('collapsible-customization'));
  for (const open of [false, true]) for (const availability of ['enabled', 'disabled']) for (const mounting of ['default', 'retained']) {
    const copied = section(`state-${open}-${availability}-${mounting}`);
    const trigger = copied.getByRole('button', { name: 'Toggle repositories', exact: true });
    assert.equal(await trigger.getAttribute('aria-expanded'), String(open));
    assert.equal(await trigger.isDisabled(), availability === 'disabled');
    const content = copied.locator('div[id][data-state]');
    assert.equal(await content.locator('a').count(), open || mounting === 'retained' ? 2 : 0);
    assert.equal(await copied.getByRole('link').count(), open ? 2 : 0);
    if (availability === 'enabled') {
      await trigger.press('Enter');
      assert.equal(await trigger.getAttribute('aria-expanded'), String(!open));
      await trigger.press('Space');
      assert.equal(await trigger.getAttribute('aria-expanded'), String(open));
    }
  }
  const native = section('Native contract');
  const trigger = native.getByRole('button', { name: 'Native toggle', exact: true });
  await native.getByRole('button', { name: 'Focus forwarded ref' }).click();
  assert.ok(await trigger.evaluate(el => el === document.activeElement));
  assert.ok((await native.locator('[data-events]').innerText()).includes('refs:DIV:BUTTON:DIV'));
  for (const part of ['root', 'trigger', 'content']) assert.equal(await native.locator(`[data-contract="${part}"]`).getAttribute('title'), `Forwarded ${part}`);
  assert.equal(await native.locator('[data-contract=root]').getAttribute('id'), 'native-disclosure');
  assert.ok((await native.locator('[data-contract=root]').getAttribute('class')).includes('nativeRoot'));
  const content = native.getByRole('region', { name: 'Native toggle', exact: true });
  assert.equal(await content.getAttribute('id'), await trigger.getAttribute('aria-controls'));
  const draft = native.getByRole('textbox', { name: 'Retained note' });
  await draft.fill('Retained text');
  await trigger.click();
  assert.equal(await native.locator('[data-submitted]').innerText(), '', 'Trigger is non-submitting');
  assert.equal(await draft.count(), 0);
  assert.equal(await native.locator('[data-contract=content] input').count(), 1);
  await trigger.press('Tab');
  assert.ok(await native.getByRole('button', { name: 'Submit contract' }).evaluate(el => el === document.activeElement));
  await trigger.press('Space');
  assert.equal(await draft.inputValue(), 'Retained text');
  const events = await native.locator('[data-events]').innerText();
  for (const event of ['focused', 'blurred', 'clicked', 'child-clicked']) assert.ok(events.includes(event));
  await native.getByRole('button', { name: 'Toggle disabled' }).click();
  assert.ok(await trigger.isDisabled());
  assert.equal(await trigger.getAttribute('aria-expanded'), 'true');
  await native.getByRole('button', { name: 'Focus forwarded ref' }).focus();
  await app.keyboard.press('Tab');
  assert.ok(await draft.evaluate(el => el === document.activeElement), 'Disabled trigger skipped; open content remains interactive');
  await native.getByRole('button', { name: 'Toggle disabled' }).click();
  await native.getByRole('button', { name: 'Close controlled' }).click();
  assert.equal(await trigger.getAttribute('aria-expanded'), 'false');
  await native.getByRole('button', { name: 'Submit contract' }).click();
  assert.deepEqual(JSON.parse(await native.locator('[data-submitted]').innerText()), { draft: 'Retained text' }, 'forceMount retains native form participation');
  for (const [part, tag] of [['composed-root', 'ARTICLE'], ['composed-content', 'SECTION']]) {
    const element = native.locator(`[data-contract="${part}"]`);
    assert.equal(await element.getAttribute('data-ref-target'), tag);
    assert.equal(await element.getAttribute('title'), part === 'composed-root' ? 'Composed root' : 'Composed content');
  }
  assert.equal(await native.locator('[data-callback]').getAttribute('data-callback-ref'), 'DIV');
  await native.getByRole('button', { name: 'Toggle callback ref' }).click();
  assert.ok((await native.locator('[data-events]').innerText()).includes('callback-cleanup'));
  const prevented = native.getByRole('button', { name: 'Prevented toggle', exact: true });
  await prevented.click();
  assert.equal(await prevented.getAttribute('aria-expanded'), 'true', 'Native preventDefault cancels Radix activation');
  const defaultTrigger = native.getByRole('button', { name: 'Default button' });
  assert.equal(await defaultTrigger.getAttribute('type'), 'button');
  assert.equal(await defaultTrigger.getAttribute('aria-expanded'), 'false');
  await defaultTrigger.press('Enter');
  assert.equal(await defaultTrigger.getAttribute('aria-expanded'), 'true');
  for (const theme of ['light', 'dark']) {
    await app.evaluate(value => document.documentElement.className = value, theme);
    await verifyTheme(defaultTrigger.locator('..'), theme);
    const contentLink = section('collapsible-uncontrolled').getByRole('link', { name: 'Contact the workshop', exact: true });
    assert.equal(await contentLink.evaluate(el => getComputedStyle(el).color), theme === 'dark' ? 'rgb(238, 238, 226)' : 'rgb(18, 18, 18)', 'Content links remain legible without a reset');
    for (const [probe, expected] of [['outer-dark', 'dark'], ['inner-light', 'light'], ['inner-dark', 'dark'], ['attribute-light', 'light'], ['attribute-dark', 'dark'], ['conflict-light', 'light'], ['conflict-dark', 'dark']]) await verifyTheme(native.locator(`[data-theme-probe="${probe}"]`), expected);
    for (const [probe, expected] of [['styled-outer-dark', 'dark'], ['styled-inner-light', 'light'], ['styled-inner-dark', 'dark']]) {
      const root = native.locator(`[data-theme-probe="${probe}"]`);
      await verifyTheme(root, expected);
      assert.equal(await root.evaluate(el => getComputedStyle(el).colorScheme), expected, `${probe} root color scheme`);
      for (const part of await root.locator(':scope > button, :scope > div[id][data-state]').all()) {
        assert.equal(await part.evaluate(el => getComputedStyle(el).colorScheme), expected, `${probe} part color scheme`);
      }
    }
    for (const theme of ['light', 'dark']) {
      const input = native.getByRole('textbox', { name: `Nested ${theme} input`, exact: true });
      assert.ok(await input.isVisible());
      assert.equal(await input.evaluate(el => getComputedStyle(el).colorScheme), theme, `Native input inherits nested ${theme} scheme`);
    }
    const live = native.locator('[data-theme-probe="live"]');
    await verifyTheme(live, 'light');
    await native.getByRole('button', { name: 'Toggle nested theme' }).click();
    await verifyTheme(live, 'dark');
    await native.getByRole('button', { name: 'Toggle nested theme' }).click();
    await verifyTheme(live, 'light');
    await app.evaluate(() => document.fonts.ready);
    assert.ok(await app.evaluate(() => document.fonts.check('16px "JetBrains Mono Variable"')));
    for (const reducedMotion of ['reduce', 'no-preference']) {
      await app.emulateMedia({ reducedMotion });
      await defaultTrigger.focus();
      await defaultTrigger.press('Space');
      assert.ok(await defaultTrigger.evaluate(el => el.matches(':focus-visible')));
      assert.equal(await defaultTrigger.evaluate(el => getComputedStyle(el).outlineWidth), '2px');
      assert.equal(await defaultTrigger.evaluate(el => getComputedStyle(el).transitionDuration), '0s');
      assert.equal(await defaultTrigger.evaluate(el => getComputedStyle(el).animationName), 'none');
    }
    for (const width of [1440, 390, 320]) {
      await app.setViewportSize({ width, height: 900 });
      assert.ok(await app.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `Consumer ${theme}/${width} fits`);
      await app.screenshot({ path: `/tmp/yads-collapsible-consumer-${theme}-${width}.png`, fullPage: true });
    }
  }
  assert.deepEqual(errors, []);
  passed = true;
  console.log('Passed four actual clipboard modules/eight playground configurations → real shadcn@4.23.1 add → isolated Collapsible closure plus separate Button → fresh tsc including expected errors/Vite without Tailwind/reset/site CSS/provider. Verified controlled/uncontrolled/disabled, Enter/Space/associations/focus/mounting/form participation, object/callback-cleanup refs, native attributes/events/asChild, nearest nested/live themes, customization/reduced motion and light/dark 1440/390/320 layouts. Unpublished GitHub delivery is not verified.');
} finally {
  await browser?.close();
  await docs.close();
  await registry?.close();
  await preview?.close();
  if (passed && !process.env.YADS_KEEP_CONSUMER) await rm(scratch, { recursive: true, force: true });
  else console.log(`Collapsible consumer retained: ${scratch}`);
}
