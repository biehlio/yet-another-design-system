import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { cp, mkdtemp, readFile, rm, writeFile, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { chromium } from 'playwright-core';
import { serveInputArtifact } from './helpers/input-static-server.mjs';
import { choosePlaygroundOption } from './helpers/playground-choice.mjs';
import { verifyAlertTheme, verifyAlertLayout, verifyAlertForm } from './helpers/alert-contract.mjs';

const run = promisify(execFile);
const scratch = await mkdtemp(join(tmpdir(), 'yads-alert-consumer-'));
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
  await cp(new URL('./fixtures/alert-registry/', import.meta.url), consumer, { recursive: true });
  browser = await chromium.launch({ channel: 'chrome' });
  const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'], reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto(`${docs.url}/alert/`);
  const imports = [];
  const examples = [];
  async function copySection(id, filename) {
    await page.locator(`#${id}`).getByRole('button', { name: 'Copy sample' }).click();
    const source = await page.evaluate(() => navigator.clipboard.readText());
    assert.match(source, /from "@\/components\/ui\/yads-alert"/);
    assert.doesNotMatch(source, /className="(?:flex|grid|gap-|space-)/, 'Clipboard examples carry independent layouts');
    await writeFile(join(consumer, 'src', `${filename}.tsx`), source);
    const name = `Example${imports.length}`;
    imports.push(`import ${name} from './${filename}';`);
    examples.push(`<section aria-label="${filename}"><${name} /></section>`);
  }
  for (const suffix of ['playground', 'layouts', 'destructive', 'form', 'customization']) await copySection(`alert-${suffix}`, `alert-${suffix}`);
  const playground = page.locator('#alert-playground');
  for (const variant of ['default', 'destructive']) for (const role of ['alert', 'status', 'region']) for (const content of ['both', 'title', 'description']) {
    await choosePlaygroundOption(playground, 'Variant', variant);
    await choosePlaygroundOption(playground, 'Semantics', role);
    await choosePlaygroundOption(playground, 'Content', content);
    for (const icon of [true, false]) {
      await playground.getByRole('checkbox', { name: 'Decorative icon' }).setChecked(icon);
      await copySection('alert-playground', `state-${variant}-${role}-${content}-${icon}`);
    }
  }
  await choosePlaygroundOption(playground, 'Content', 'both');
  const escaped = 'Review "quoted" <notes> & \\ details\nNext line';
  // Native single-line inputs normalize newlines; verify the actual authored value.
  await playground.getByRole('textbox', { name: 'Title', exact: true }).fill(escaped);
  const escapedValue = await playground.getByRole('textbox', { name: 'Title', exact: true }).inputValue();
  await copySection('alert-playground', 'escaped-title');
  await playground.getByRole('textbox', { name: 'Title', exact: true }).fill('');
  await copySection('alert-playground', 'empty-title');
  await cp(join(consumer, 'src/alert-contract.tsx.template'), join(consumer, 'src/alert-contract.tsx'));
  await rm(join(consumer, 'src/alert-contract.tsx.template'));
  await writeFile(join(consumer, 'src/main.tsx'), `import { createRoot } from 'react-dom/client';
import AlertContract from './alert-contract';
${imports.join('\n')}
import './styles.css';
createRoot(document.getElementById('root')!).render(<main><AlertContract />${examples.join('\n')}</main>);
`);
  const payload = join(scratch, 'registry');
  await command('pnpm', ['exec', 'shadcn', 'build', '--output', payload], process.cwd());
  const item = JSON.parse(await readFile(join(payload, 'alert.json'), 'utf8'));
  assert.deepEqual(item.files.map(file => file.target), ['@ui/yads-alert.tsx', '@ui/alert.module.css']);
  assert.deepEqual(item.dependencies, ['@fontsource-variable/jetbrains-mono@5.3.0']);
  registry = await serveInputArtifact(payload);
  await command('pnpm', ['install', '--ignore-scripts'], consumer);
  await command(join(process.cwd(), 'node_modules/.bin/shadcn'), ['add', `${registry.url}/alert.json`, '--yes', '--cwd', consumer], consumer);
  assert.deepEqual((await readdir(join(consumer, 'src/components/ui'))).sort(), ['alert.module.css', 'yads-alert.tsx']);
  const pkg = JSON.parse(await readFile(join(consumer, 'package.json'), 'utf8'));
  assert.deepEqual(Object.keys(pkg.dependencies).sort(), ['@fontsource-variable/jetbrains-mono', 'react', 'react-dom']);
  assert.equal(pkg.dependencies['@fontsource-variable/jetbrains-mono'], '5.3.0');
  assert.ok(!pkg.devDependencies.tailwindcss);
  assert.doesNotMatch(await readFile(join(consumer, 'src/styles.css'), 'utf8'), /@import|@tailwind/);
  await command('pnpm', ['exec', 'tsc', '--noEmit'], consumer);
  await command('pnpm', ['exec', 'vite', 'build'], consumer);
  preview = await serveInputArtifact(join(consumer, 'dist'));
  console.log(`Alert installed consumer: ${preview.url}`);
  const app = await context.newPage();
  await app.route('**/favicon.ico', route => route.fulfill({ status: 204 }));
  const errors = [];
  app.on('pageerror', error => errors.push(error.message));
  app.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await app.goto(preview.url);
  const contract = app.getByRole('region', { name: 'Alert contract', exact: true });
  const native = contract.getByRole('status', { name: 'Native notice', exact: true });
  assert.equal(await native.getAttribute('title'), 'Native attributes');
  assert.ok((await native.getAttribute('class')).includes('nativeNotice'));
  assert.equal(await native.evaluate(el => getComputedStyle(el).borderInlineStartWidth), '5px');
  assert.equal(await native.getAttribute('aria-describedby'), 'native-description');
  for (const [part, className] of [['title', 'nativeTitle'], ['description', 'nativeDescription']]) {
    const child = native.locator(`#native-${part}`);
    assert.equal(await child.getAttribute('title'), `${part === 'title' ? 'Title' : 'Description'} attributes`);
    assert.ok((await child.getAttribute('class')).includes(className));
    await child.click();
    assert.equal(await contract.locator('[data-events]').innerText(), `${part}-click`);
  }
  await contract.getByRole('button', { name: 'Inspect forwarded refs' }).focus();
  await app.keyboard.press('Enter');
  assert.equal(await contract.locator('[data-events]').innerText(), 'DIV:DIV:DIV');
  assert.ok(await native.evaluate(el => el === document.activeElement));
  assert.equal(await native.evaluate(el => getComputedStyle(el).outlineWidth), '2px');
  await native.dispatchEvent('pointerdown');
  assert.equal(await contract.locator('[data-events]').innerText(), 'pointer');
  await native.dispatchEvent('click');
  assert.equal(await contract.locator('[data-events]').innerText(), 'clicked');
  assert.equal(await contract.getByRole('alert', { name: 'Callback notice' }).getAttribute('data-callback-ref'), 'DIV');
  await contract.getByRole('button', { name: 'Toggle callback ref' }).click();
  assert.equal(await contract.locator('[data-events]').innerText(), 'callback-cleanup');
  await contract.getByRole('button', { name: 'Inspect forwarded refs' }).focus();
  await app.keyboard.press('Tab');
  assert.ok(await contract.getByRole('button', { name: 'Toggle callback ref' }).evaluate(el => el === document.activeElement), 'Alert skipped by Tab');
  await app.keyboard.press('Tab');
  const link = contract.getByRole('link', { name: 'Notice details' });
  assert.ok(await link.evaluate(el => el === document.activeElement), 'Inner links remain keyboard reachable');
  assert.equal(await link.evaluate(el => getComputedStyle(el).outlineWidth), '2px');
  assert.deepEqual(await contract.locator('form').evaluate(el => [...new FormData(el)]), [], 'Alert creates no form input');
  assert.equal(await contract.getByRole('alert', { name: 'Default notice' }).getAttribute('aria-live'), null);
  assert.equal(await contract.locator('[data-no-role]').getAttribute('role'), null);
  const explicit = contract.getByRole('status', { name: 'Explicit live override' });
  assert.equal(await explicit.getAttribute('aria-live'), 'off');
  assert.equal(await explicit.getAttribute('aria-atomic'), 'false');
  await verifyAlertForm(app.getByRole('region', { name: 'alert-form', exact: true }));
  assert.equal(await app.getByRole('region', { name: 'escaped-title', exact: true }).locator('[role="region"] > div').first().innerText(), escapedValue);
  assert.equal(await app.getByRole('region', { name: 'empty-title', exact: true }).getByRole('region').getAttribute('aria-label'), 'Project notice');
  for (const theme of ['light', 'dark']) {
    await app.evaluate(value => document.documentElement.className = value, theme);
    await verifyAlertTheme(native, theme, true);
    for (const [name, expected] of [['Scoped dark', 'dark'], ['Class light', 'light'], ['Data light', 'light'], ['Deeper dark', 'dark'], ['Explicit light wins', 'light'], ['Explicit dark wins', 'dark'], ['Dark class wins', 'dark'], ['Self light', 'light'], ['Self dark', 'dark']]) {
      await verifyAlertTheme(contract.getByRole('region', { name, exact: true }), expected);
    }
    for (const attribute of ['class', 'data-theme']) {
      const boundary = contract.locator(attribute === 'class' ? '[data-class-boundary]' : '[data-live-boundary]');
      const notice = boundary.getByRole('region', { name: attribute === 'class' ? 'Class light' : 'Data light', exact: true });
      await boundary.evaluate((el, attr) => el.setAttribute(attr, 'dark'), attribute);
      await verifyAlertTheme(notice, 'dark');
      await boundary.evaluate((el, attr) => el.setAttribute(attr, 'light'), attribute);
      await verifyAlertTheme(notice, 'light');
    }
    assert.ok(await app.evaluate(async () => { await document.fonts.ready; return document.fonts.check('14px "JetBrains Mono Variable"'); }));
    await native.evaluate(el => el.style.setProperty('--background', '300 100% 50%'));
    await verifyAlertTheme(native, theme, true);
    for (const variant of ['default', 'destructive']) for (const role of ['alert', 'status', 'region']) for (const content of ['both', 'title', 'description']) for (const icon of [true, false]) {
      const section = app.getByRole('region', { name: `state-${variant}-${role}-${content}-${icon}`, exact: true });
      const notice = section.getByRole(role);
      await verifyAlertTheme(notice, theme, variant === 'destructive');
      await verifyAlertLayout(notice, icon);
      assert.equal(await notice.locator(':scope > div').count(), content === 'both' ? 2 : 1);
    }
    const custom = app.getByRole('region', { name: 'alert-customization', exact: true }).getByRole('region');
    assert.equal(await custom.evaluate(el => getComputedStyle(el).borderInlineStartWidth), '6px');
    for (const width of [1440, 390, 320]) {
      await app.setViewportSize({ width, height: 900 });
      assert.ok(await app.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${theme}/${width} fits`);
      await verifyAlertLayout(contract.getByRole('region', { name: 'Long content' }));
      await verifyAlertLayout(contract.getByRole('region', { name: 'Icon description' }));
      await app.screenshot({ path: `/tmp/yads-alert-consumer-${theme}-${width}.png`, fullPage: true });
    }
  }
  assert.deepEqual(errors, []);
  passed = true;
  console.log('Passed actual five clipboard modules + all 36 variant/role/content/icon combinations + escaped/empty titles → real shadcn@4.23.1 add → independent two-file/font-only closure → fresh tsc (positive/negative types) and Vite build without reset/Tailwind/site CSS/provider. Verified all part refs/props/events, callback cleanup, native role/ARIA overrides, keyboard/form behavior, nested/conflicting/self/live themes, font, long content/icons and light/dark 1440/390/320px layouts. Unpublished GitHub delivery not verified.');
} finally {
  await browser?.close();
  await docs.close();
  await registry?.close();
  await preview?.close();
  if (passed && !process.env.YADS_KEEP_CONSUMER) await rm(scratch, { recursive: true, force: true });
  else console.log(`Alert consumer retained: ${scratch}`);
}
