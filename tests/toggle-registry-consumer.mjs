import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { createServer } from 'node:http';
import { cp, mkdtemp, readFile, rm, writeFile, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve, sep, extname } from 'node:path';
import { promisify } from 'node:util';
import { chromium } from 'playwright-core';
import { choosePlaygroundOption } from './helpers/playground-choice.mjs';
import { verifyFormatting, verifyExamples } from './helpers/toggle-contract.mjs';

const run = promisify(execFile);
const scratch = await mkdtemp(join(tmpdir(), 'yads-toggle-consumer-'));
const consumer = join(scratch, 'consumer');
const payload = join(scratch, 'registry');
// One test-owned listener serves all three artifacts. Only these roots are reachable.
const roots = { docs: resolve('out'), registry: payload, consumer: join(consumer, 'dist') };
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.png': 'image/png' };
const server = createServer(async (request, response) => {
  try {
    let path = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
    // Exported Next assets use root-relative URLs.
    if (path.startsWith('/_next/')) path = `/docs${path}`;
    const root = roots[path.split('/')[1]];
    if (!root) return response.writeHead(404).end();
    const relative = path.slice(path.indexOf('/', 1));
    const file = resolve(root, `.${relative}${relative.endsWith('/') ? 'index.html' : ''}`);
    if (!file.startsWith(root + sep)) return response.writeHead(403).end();
    const data = await readFile(file);
    response.setHeader('Content-Type', types[extname(file)] || 'application/octet-stream');
    response.end(data);
  } catch { response.writeHead(404).end(); }
});
let browser, passed = false;
async function command(executable, args, cwd) {
  console.log(`> ${executable} ${args.join(' ')} (cwd: ${cwd})`);
  const result = await run(executable, args, { cwd, timeout: 240_000, maxBuffer: 5_000_000 });
  console.log(result.stdout, result.stderr);
  assert.doesNotMatch(result.stdout + result.stderr, /You need to create a components\.json|Proceed\?/, 'Commands must complete without interactive setup');
}
async function verifyTheme(toggle, theme) {
  assert.equal(await toggle.evaluate(el => getComputedStyle(el).color), theme === 'dark' ? 'rgb(238, 238, 226)' : 'rgb(18, 18, 18)');
  assert.equal(await toggle.evaluate(el => getComputedStyle(el).colorScheme), theme);
  assert.match(await toggle.evaluate(el => getComputedStyle(el).fontFamily), /JetBrains Mono/);
}
try {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const url = `http://127.0.0.1:${server.address().port}`;
  await cp(new URL('./fixtures/toggle-registry/', import.meta.url), consumer, { recursive: true });
  const config = JSON.parse(await readFile(join(consumer, 'components.json'), 'utf8'));
  assert.equal(config.aliases.ui, '@/components/ui', 'Fresh consumer must be configured before non-interactive shadcn add');
  browser = await chromium.launch({ channel: 'chrome' });
  const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'], reducedMotion: 'reduce', colorScheme: 'dark' });
  const page = await context.newPage();
  await page.goto(`${url}/docs/toggle/`);
  const imports = [], examples = [];
  async function copySection(id, filename = id) {
    await page.locator(`#${id}`).getByRole('button', { name: 'Copy sample' }).click();
    const source = await page.evaluate(() => navigator.clipboard.readText());
    assert.match(source, /from "@\/components\/ui\/yads-toggle"/);
    assert.doesNotMatch(source, /@tailwind|className="(?:flex|grid|gap-|space-)/);
    await writeFile(join(consumer, 'src', `${filename}.tsx`), source);
    const name = `Example${imports.length}`;
    imports.push(`import ${name} from './${filename}';`);
    examples.push(`<section aria-label="${filename}"><${name} /></section>`);
  }
  for (const suffix of ['playground', 'uncontrolled', 'customization']) await copySection(`toggle-${suffix}`);
  const playground = page.locator('#toggle-playground');
  for (const pressed of [false, true]) for (const availability of ['enabled', 'disabled']) for (const label of ['text', 'icon']) {
    await playground.getByRole('button', { name: 'Reset playground' }).click();
    if (pressed) await playground.getByRole('button', { name: 'Italic', exact: true }).click();
    await choosePlaygroundOption(playground, 'Availability', availability);
    await choosePlaygroundOption(playground, 'Label', label);
    await copySection('toggle-playground', `state-${pressed}-${availability}-${label}`);
  }
  await cp(join(consumer, 'src/native-contract.tsx.template'), join(consumer, 'src/native-contract.tsx'));
  await rm(join(consumer, 'src/native-contract.tsx.template'));
  await writeFile(join(consumer, 'src/main.tsx'), `import { createRoot } from 'react-dom/client';
import NativeContract from './native-contract';
${imports.join('\n')}
import './styles.css';
createRoot(document.getElementById('root')!).render(<main><NativeContract />${examples.join('\n')}</main>);
`);
  await command('pnpm', ['exec', 'shadcn', 'build', '--output', payload], process.cwd());
  const item = JSON.parse(await readFile(join(payload, 'toggle.json'), 'utf8'));
  assert.deepEqual(item.files.map(file => file.target), ['@ui/yads-toggle.tsx', '@ui/toggle.module.css']);
  assert.deepEqual(item.dependencies, ['@radix-ui/react-toggle@1.2.2', '@fontsource-variable/jetbrains-mono@5.3.0']);
  assert.ok(!item.registryDependencies?.length);
  await command('pnpm', ['install', '--ignore-scripts'], consumer);
  await command(join(process.cwd(), 'node_modules/.bin/shadcn'), ['add', `${url}/registry/toggle.json`, '--yes', '--cwd', consumer], consumer);
  assert.deepEqual((await readdir(join(consumer, 'src/components/ui'))).sort(), ['toggle.module.css', 'yads-toggle.tsx']);
  const pkg = JSON.parse(await readFile(join(consumer, 'package.json'), 'utf8'));
  assert.deepEqual(Object.keys(pkg.dependencies).sort(), ['@fontsource-variable/jetbrains-mono', '@radix-ui/react-toggle', 'react', 'react-dom']);
  assert.equal(pkg.dependencies['@radix-ui/react-toggle'], '1.2.2');
  assert.equal(pkg.dependencies['@fontsource-variable/jetbrains-mono'], '5.3.0');
  assert.ok(!pkg.devDependencies.tailwindcss);
  assert.doesNotMatch(await readFile(join(consumer, 'src/styles.css'), 'utf8'), /@import|@tailwind/);
  await command('pnpm', ['exec', 'tsc', '--noEmit'], consumer);
  await command('pnpm', ['exec', 'vite', 'build', '--base=/consumer/'], consumer);
  const app = await context.newPage();
  await app.route('**/favicon.ico', route => route.fulfill({ status: 204 }));
  const errors = [];
  app.on('pageerror', error => errors.push(error.message));
  app.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await app.goto(`${url}/consumer/`);
  const section = name => app.locator(`section[aria-label="${name}"]`);
  await verifyFormatting(section('toggle-playground'));
  await verifyExamples(section('toggle-uncontrolled'), section('toggle-customization'));
  for (const pressed of [false, true]) for (const availability of ['enabled', 'disabled']) for (const label of ['text', 'icon']) {
    const toggle = section(`state-${pressed}-${availability}-${label}`).getByRole('button', { name: 'Italic', exact: true });
    assert.equal(await toggle.getAttribute('aria-pressed'), String(pressed));
    assert.equal(await toggle.isDisabled(), availability === 'disabled');
    assert.equal(await toggle.innerText(), label === 'icon' ? 'I' : 'Italic');
    if (availability === 'enabled') {
      await toggle.press('Enter');
      assert.equal(await toggle.getAttribute('aria-pressed'), String(!pressed));
      await toggle.press('Space');
      assert.equal(await toggle.getAttribute('aria-pressed'), String(pressed));
    }
  }
  const native = section('Native contract');
  const toggle = native.getByRole('button', { name: 'Native formatting', exact: true });
  await native.getByRole('button', { name: 'Focus forwarded ref' }).click();
  assert.ok(await toggle.evaluate(el => el === document.activeElement));
  assert.match(await native.locator('[data-events]').innerText(), /ref:BUTTON/);
  for (const [name, value] of [['id', 'native-toggle'], ['title', 'Forwarded title'], ['name', 'format'], ['value', 'italic']]) assert.equal(await toggle.getAttribute(name), value);
  assert.ok((await toggle.getAttribute('class')).includes('nativeToggle'));
  await toggle.press('Enter');
  assert.equal(await toggle.getAttribute('aria-pressed'), 'true');
  await toggle.press('Tab');
  for (const event of ['focused', 'blurred', 'clicked', 'child-clicked', 'keyed', 'changed:true']) assert.ok((await native.locator('[data-events]').innerText()).includes(event));
  assert.equal(await native.locator('[data-submitted]').innerText(), '', 'Composed Toggle is non-submitting');
  const defaultButton = native.getByRole('button', { name: 'Default button', exact: true });
  assert.equal(await defaultButton.getAttribute('type'), 'button');
  await defaultButton.click();
  assert.equal(await defaultButton.getAttribute('aria-pressed'), 'true');
  assert.equal(await native.locator('[data-submitted]').innerText(), '', 'Default Toggle is actually non-submitting');
  await native.getByRole('button', { name: 'Reset form' }).click();
  assert.equal(await defaultButton.getAttribute('aria-pressed'), 'true', 'Native reset does not reset pressed action');
  await native.getByRole('button', { name: 'Submit contract' }).click();
  assert.deepEqual(JSON.parse(await native.locator('[data-submitted]').innerText()), {}, 'No automatic pressed form value');
  await native.getByRole('button', { name: 'Prevented action' }).click();
  assert.equal(await native.getByRole('button', { name: 'Prevented action' }).getAttribute('aria-pressed'), 'true');
  await native.getByRole('button', { name: 'Locked controlled' }).click();
  assert.equal(await native.getByRole('button', { name: 'Locked controlled' }).getAttribute('aria-pressed'), 'false');
  assert.match(await native.locator('[data-events]').innerText(), /locked-request/);
  await native.getByRole('button', { name: 'Toggle disabled' }).click();
  assert.ok(await toggle.isDisabled());
  assert.equal(await toggle.getAttribute('aria-pressed'), 'true');
  await native.getByRole('button', { name: 'Focus forwarded ref' }).focus();
  await app.keyboard.press('Tab');
  assert.ok(await defaultButton.evaluate(el => el === document.activeElement));
  assert.equal(await native.getByRole('button', { name: 'Disabled pressed' }).getAttribute('aria-pressed'), 'true');
  await native.getByRole('button', { name: 'Toggle disabled' }).click();
  await native.getByRole('button', { name: 'Clear controlled' }).click();
  assert.equal(await toggle.getAttribute('aria-pressed'), 'false');
  assert.equal(await native.locator('[data-callback]').getAttribute('data-callback-ref'), 'BUTTON');
  await native.getByRole('button', { name: 'Toggle callback ref' }).click();
  assert.match(await native.locator('[data-events]').innerText(), /callback-cleanup/);
  for (const theme of ['light', 'dark']) {
    await app.evaluate(value => document.documentElement.className = value, theme);
    await verifyTheme(defaultButton, theme);
    for (const [probe, expected] of [['outer-dark', 'dark'], ['inner-light', 'light'], ['inner-dark', 'dark'], ['attribute-light', 'light'], ['attribute-dark', 'dark'], ['conflict-light', 'light'], ['conflict-dark', 'dark']]) await verifyTheme(native.locator(`[data-theme-probe="${probe}"]`), expected);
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
      await defaultButton.focus();
      await defaultButton.press('Space');
      assert.ok(await defaultButton.evaluate(el => el.matches(':focus-visible')));
      assert.equal(await defaultButton.evaluate(el => getComputedStyle(el).outlineWidth), '2px');
      assert.equal(await defaultButton.evaluate(el => getComputedStyle(el).transitionDuration), '0s');
      assert.equal(await defaultButton.evaluate(el => getComputedStyle(el).animationName), 'none');
      const on = await defaultButton.getAttribute('aria-pressed') === 'true';
      assert.equal(await defaultButton.evaluate(el => getComputedStyle(el).boxShadow !== 'none'), on);
    }
    for (const width of [1440, 390, 320]) {
      await app.setViewportSize({ width, height: 900 });
      assert.ok(await app.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `Consumer ${theme}/${width} fits`);
      await app.screenshot({ path: `/tmp/yads-toggle-consumer-${theme}-${width}.png`, fullPage: true });
    }
  }
  assert.deepEqual(errors, []);
  passed = true;
  console.log('Passed three actual clipboard modules/eight playground configurations → real shadcn@4.23.1 add → isolated Toggle closure → fresh tsc including expected errors/Vite without Tailwind/reset/site CSS/provider. Native refs/events/asChild, non-submitting/default/reset/FormData behavior, controlled/uncontrolled/disabled, keyboard/focus, nested/live themes, reduced motion and light/dark 1440/390/320 verified. Unpublished GitHub delivery not verified.');
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
  if (passed && !process.env.YADS_KEEP_CONSUMER) await rm(scratch, { recursive: true, force: true });
  else console.log(`Toggle consumer retained: ${scratch}`);
}
