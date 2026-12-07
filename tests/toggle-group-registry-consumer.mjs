import { choosePlaygroundOption } from './helpers/playground-choice.mjs';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { createServer } from 'node:http';
import { cp, mkdtemp, readFile, rm, writeFile, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve, sep, extname } from 'node:path';
import { promisify } from 'node:util';
import { chromium } from 'playwright-core';
import { verifySingle, verifyMultiple, verifyNavigation, verifyExamples } from './helpers/toggle-group-contract.mjs';

const run = promisify(execFile);
const scratch = await mkdtemp(join(tmpdir(), 'yads-toggle-group-consumer-'));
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
  await cp(new URL('./fixtures/toggle-group-registry/', import.meta.url), consumer, { recursive: true });
  const config = JSON.parse(await readFile(join(consumer, 'components.json'), 'utf8'));
  assert.equal(config.aliases.ui, '@/components/ui', 'Fresh consumer must be configured before non-interactive shadcn add');
  browser = await chromium.launch({ channel: 'chrome' });
  const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'], reducedMotion: 'reduce', colorScheme: 'dark' });
  const page = await context.newPage();
  await page.goto(`${url}/docs/toggle-group/`);
  const imports = [], examples = [];
  async function copySection(id, filename = id) {
    await page.locator(`#${id}`).getByRole('button', { name: 'Copy sample' }).click();
    const source = await page.evaluate(() => navigator.clipboard.readText());
    assert.match(source, /from "@\/components\/ui\/yads-toggle-group"/);
    assert.doesNotMatch(source, /@tailwind|className="(?:flex|grid|gap-|space-)/);
    await writeFile(join(consumer, 'src', `${filename}.tsx`), source);
    const name = `Example${imports.length}`;
    imports.push(`import ${name} from './${filename}';`);
    examples.push(`<section aria-label="${filename}"><${name} /></section>`);
  }
  for (const suffix of ['playground', 'uncontrolled', 'customization']) await copySection(`toggle-group-${suffix}`);
  const playground = page.locator('#toggle-group-playground');
  for (const mode of ['single', 'multiple']) for (const availability of ['enabled', 'disabled']) for (const orientation of ['horizontal', 'vertical']) for (const dir of ['ltr', 'rtl']) {
    await playground.getByRole('button', { name: 'Reset playground' }).click();
    await choosePlaygroundOption(playground, 'Selection', mode);
    await choosePlaygroundOption(playground, 'Availability', availability);
    await choosePlaygroundOption(playground, 'Orientation', orientation);
    await choosePlaygroundOption(playground, 'Direction', dir);
    await copySection('toggle-group-playground', `state-${mode}-${availability}-${orientation}-${dir}`);
  }
  for (const mode of ['single', 'multiple']) {
    await playground.getByRole('button', { name: 'Reset playground' }).click();
    await choosePlaygroundOption(playground, 'Selection', mode);
    await playground.getByRole(mode === 'single' ? 'radio' : 'button', { name: 'Notes', exact: true }).click();
    await copySection('toggle-group-playground', `empty-${mode}`);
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
  const item = JSON.parse(await readFile(join(payload, 'toggle-group.json'), 'utf8'));
  assert.deepEqual(item.files.map(file => file.target), ['@ui/yads-toggle-group.tsx', '@ui/toggle-group.module.css']);
  assert.deepEqual(item.dependencies, ['@radix-ui/react-toggle-group@1.2.2', '@fontsource-variable/jetbrains-mono@5.3.0']);
  assert.ok(!item.registryDependencies?.length);
  await command('pnpm', ['install', '--ignore-scripts'], consumer);
  await command(join(process.cwd(), 'node_modules/.bin/shadcn'), ['add', `${url}/registry/toggle-group.json`, '--yes', '--cwd', consumer], consumer);
  assert.deepEqual((await readdir(join(consumer, 'src/components/ui'))).sort(), ['toggle-group.module.css', 'yads-toggle-group.tsx']);
  const pkg = JSON.parse(await readFile(join(consumer, 'package.json'), 'utf8'));
  assert.deepEqual(Object.keys(pkg.dependencies).sort(), ['@fontsource-variable/jetbrains-mono', '@radix-ui/react-toggle-group', 'react', 'react-dom']);
  assert.equal(pkg.dependencies['@radix-ui/react-toggle-group'], '1.2.2');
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
  await verifySingle(section('toggle-group-playground').getByRole('radiogroup', { name: 'Preview layers' }));
  await verifyExamples(section('toggle-group-uncontrolled'), section('toggle-group-customization'));
  for (const mode of ['single', 'multiple']) for (const availability of ['enabled', 'disabled']) for (const orientation of ['horizontal', 'vertical']) for (const dir of ['ltr', 'rtl']) {
    const group = section(`state-${mode}-${availability}-${orientation}-${dir}`).getByRole(mode === 'single' ? 'radiogroup' : 'toolbar', { name: 'Preview layers' });
    const item = group.getByRole(mode === 'single' ? 'radio' : 'button', { name: 'Notes', exact: true });
    assert.equal(await item.getAttribute(mode === 'single' ? 'aria-checked' : 'aria-pressed'), 'true');
    assert.equal(await item.isDisabled(), availability === 'disabled');
    if (availability === 'enabled') {
      await verifyNavigation(group, { vertical: orientation === 'vertical', rtl: dir === 'rtl' });
      if (mode === 'single') await verifySingle(group); else await verifyMultiple(group);
    }
  }
  for (const mode of ['single', 'multiple']) assert.equal(await section(`empty-${mode}`).getByRole(mode === 'single' ? 'radio' : 'button', { name: 'Notes', exact: true }).getAttribute(mode === 'single' ? 'aria-checked' : 'aria-pressed'), 'false');
  const native = section('Native contract');
  const toggle = native.getByRole('button', { name: 'Native formatting', exact: true });
  await native.getByRole('button', { name: 'Focus forwarded refs' }).click();
  assert.ok(await toggle.evaluate(el => el === document.activeElement));
  assert.match(await native.locator('[data-events]').innerText(), /refs:DIV\/BUTTON/);
  const root = native.getByRole('toolbar', { name: 'Native tools' });
  assert.equal(await root.getAttribute('id'), 'native-root');
  assert.equal(await root.getAttribute('title'), 'Root title');
  assert.ok((await root.getAttribute('class')).includes('nativeRoot'));
  assert.equal(await root.evaluate(el => getComputedStyle(el).gap), '12px');
  for (const [name, value] of [['id', 'native-item'], ['title', 'Forwarded title'], ['name', 'layer']]) assert.equal(await toggle.getAttribute(name), value);
  assert.ok((await toggle.getAttribute('class')).includes('nativeItem'));
  await toggle.press('Enter');
  assert.equal(await toggle.getAttribute('aria-pressed'), 'true');
  await toggle.press('Tab');
  for (const event of ['root-focused', 'root-clicked', 'focused', 'blurred', 'clicked', 'child-clicked', 'keyed', 'changed:Notes']) assert.ok((await native.locator('[data-events]').innerText()).includes(event));
  assert.equal(await native.locator('[data-submitted]').innerText(), '', 'Composed Item is non-submitting');
  const defaultButton = native.getByRole('radio', { name: 'Default button', exact: true });
  assert.equal(await defaultButton.getAttribute('type'), 'button');
  await defaultButton.click();
  assert.equal(await defaultButton.getAttribute('aria-checked'), 'true');
  assert.equal(await native.locator('[data-submitted]').innerText(), '', 'Default Item is actually non-submitting');
  await native.getByRole('button', { name: 'Reset form' }).click();
  assert.equal(await defaultButton.getAttribute('aria-checked'), 'true', 'Native reset does not reset selection');
  await native.getByRole('button', { name: 'Submit contract' }).click();
  assert.deepEqual(JSON.parse(await native.locator('[data-submitted]').innerText()), {}, 'No automatic selected form value');
  const prevented = native.getByRole('radio', { name: 'Prevented action' });
  await prevented.click(); assert.equal(await prevented.getAttribute('aria-checked'), 'true');
  const locked = native.getByRole('radio', { name: 'Locked controlled' });
  await locked.click(); assert.equal(await locked.getAttribute('aria-checked'), 'false');
  assert.match(await native.locator('[data-events]').innerText(), /locked-request/);
  await native.getByRole('button', { name: 'Toggle disabled' }).click();
  assert.ok(await toggle.isDisabled());
  assert.equal(await toggle.getAttribute('aria-pressed'), 'true');
  await native.getByRole('button', { name: 'Focus forwarded refs' }).focus();
  await app.keyboard.press('Tab');
  assert.ok(await native.getByRole('radiogroup', { name: 'Default single' }).evaluate(el => el === document.activeElement || el.contains(document.activeElement)), 'Tab skips the disabled group');
  assert.equal(await native.getByRole('radio', { name: 'Disabled selected' }).getAttribute('aria-checked'), 'true');
  await native.getByRole('button', { name: 'Toggle disabled' }).click();
  await native.getByRole('button', { name: 'Clear controlled' }).click();
  assert.equal(await toggle.getAttribute('aria-pressed'), 'false');
  assert.equal(await native.locator('[data-callback]').getAttribute('data-callback-ref'), 'BUTTON');
  await native.getByRole('button', { name: 'Toggle callback ref' }).click();
  assert.match(await native.locator('[data-events]').innerText(), /callback-cleanup/);
  assert.equal(await native.locator('[data-composed-root]').getAttribute('role'), 'toolbar');
  for (const orientation of ['horizontal', 'vertical']) for (const dir of ['ltr', 'rtl']) for (const loop of [true, false]) await verifyNavigation(native.getByRole('radiogroup', { name: `Navigation ${orientation} ${dir} ${loop}`, exact: true }), { vertical: orientation === 'vertical', rtl: dir === 'rtl', loop });
  await verifyNavigation(native.getByRole('toolbar', { name: 'No roving' }), { roving: false });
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
      const on = await defaultButton.getAttribute('aria-checked') === 'true';
      assert.equal(await defaultButton.evaluate(el => getComputedStyle(el).boxShadow !== 'none'), on);
    }
    for (const width of [1440, 390, 320]) {
      await app.setViewportSize({ width, height: 900 });
      assert.ok(await app.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `Consumer ${theme}/${width} fits`);
      await app.screenshot({ path: `/tmp/yads-toggle-group-evidence/consumer-${theme}-${width}.png`, fullPage: true });
    }
  }
  assert.deepEqual(errors, []);
  passed = true;
  console.log('Passed three actual clipboard modules/16 playground configurations/two empty selection states → real shadcn@4.23.1 add → isolated Toggle Group closure → fresh tsc including expected errors/Vite without Tailwind/reset/site CSS/provider. Native refs/events/asChild, non-submitting/default/reset/FormData behavior, controlled/uncontrolled/disabled, keyboard/focus, nested/live themes, reduced motion and light/dark 1440/390/320 verified. Unpublished GitHub delivery not verified.');
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
  if (passed && !process.env.YADS_KEEP_CONSUMER) await rm(scratch, { recursive: true, force: true });
  else console.log(`Toggle Group consumer retained: ${scratch}`);
}
