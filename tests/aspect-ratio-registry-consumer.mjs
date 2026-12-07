import { choosePlaygroundOption } from './helpers/playground-choice.mjs';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { createServer } from 'node:http';
import { cp, mkdtemp, readFile, rm, writeFile, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve, sep, extname } from 'node:path';
import { promisify } from 'node:util';
import { chromium } from 'playwright-core';
import { assertRatio, assertUnclippedFocus, verifyContent, verifyComposition } from './helpers/aspect-ratio-contract.mjs';

const run = promisify(execFile);
const scratch = await mkdtemp(join(tmpdir(), 'yads-aspect-ratio-consumer-'));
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
try {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const url = `http://127.0.0.1:${server.address().port}`;
  console.log(`Aspect Ratio docs/registry/fresh consumer listener: ${url}`);
  await cp(new URL('./fixtures/aspect-ratio-registry/', import.meta.url), consumer, { recursive: true });
  const config = JSON.parse(await readFile(join(consumer, 'components.json'), 'utf8'));
  assert.equal(config.aliases.ui, '@/components/ui');
  browser = await chromium.launch({ channel: 'chrome' });
  const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'], reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto(`${url}/docs/aspect-ratio/`);
  const imports = [], examples = [];
  async function copySection(id, filename = id) {
    await page.locator(`#${id}`).getByRole('button', { name: 'Copy sample' }).click();
    const source = await page.evaluate(() => navigator.clipboard.readText());
    assert.match(source, /from "@\/components\/ui\/yads-aspect-ratio"/);
    assert.doesNotMatch(source, /@tailwind|from ['"]next|fontsource/);
    await writeFile(join(consumer, 'src', `${filename}.tsx`), source);
    const name = `Example${imports.length}`;
    imports.push(`import ${name} from './${filename}';`);
    examples.push(`<section aria-label="${filename}"><${name} /></section>`);
  }
  for (const suffix of ['playground', 'media', 'content', 'customization']) await copySection(`aspect-ratio-${suffix}`);
  const playground = page.locator('#aspect-ratio-playground');
  for (const preset of ['square', 'wide', 'portrait', 'custom']) for (const width of ['full', 'compact']) for (const fit of ['contain', 'cover']) {
    await choosePlaygroundOption(playground, 'Ratio', preset);
    await choosePlaygroundOption(playground, 'Parent width', width);
    await choosePlaygroundOption(playground, 'Media fit', fit);
    await copySection('aspect-ratio-playground', `state-${preset}-${width}-${fit}`);
  }
  await playground.getByRole('spinbutton').fill('1.25');
  await copySection('aspect-ratio-playground', 'custom-1.25');
  await playground.getByRole('spinbutton').fill('0');
  await copySection('aspect-ratio-playground', 'invalid-retains-1.25');
  await cp(join(consumer, 'src/native-contract.tsx.template'), join(consumer, 'src/native-contract.tsx'));
  await rm(join(consumer, 'src/native-contract.tsx.template'));
  await writeFile(join(consumer, 'src/main.tsx'), `import { createRoot } from 'react-dom/client';
import NativeContract from './native-contract';
${imports.join('\n')}
import './styles.css';
createRoot(document.getElementById('root')!).render(<main><NativeContract />${examples.join('\n')}</main>);
`);
  await command('pnpm', ['exec', 'shadcn', 'build', '--output', payload], process.cwd());
  const item = JSON.parse(await readFile(join(payload, 'aspect-ratio.json'), 'utf8'));
  assert.deepEqual(item.files.map(file => file.target), ['@ui/yads-aspect-ratio.tsx']);
  assert.deepEqual(item.dependencies, ['@radix-ui/react-aspect-ratio@1.2.1']);
  assert.ok(!item.registryDependencies?.length);
  await command('pnpm', ['install', '--ignore-scripts'], consumer);
  await command(join(process.cwd(), 'node_modules/.bin/shadcn'), ['add', `${url}/registry/aspect-ratio.json`, '--yes', '--cwd', consumer], consumer);
  assert.deepEqual(await readdir(join(consumer, 'src/components/ui')), ['yads-aspect-ratio.tsx']);
  const pkg = JSON.parse(await readFile(join(consumer, 'package.json'), 'utf8'));
  assert.deepEqual(Object.keys(pkg.dependencies).sort(), ['@radix-ui/react-aspect-ratio', 'react', 'react-dom']);
  assert.equal(pkg.dependencies['@radix-ui/react-aspect-ratio'], '1.2.1');
  assert.ok(!pkg.devDependencies.tailwindcss);
  const installed = await readFile(join(consumer, 'src/components/ui/yads-aspect-ratio.tsx'), 'utf8');
  assert.doesNotMatch(installed, /@\/|\.css|fontsource|tailwind|next\//);
  assert.doesNotMatch(await readFile(join(consumer, 'src/styles.css'), 'utf8'), /@import|@tailwind/);
  await command('pnpm', ['exec', 'tsc', '--noEmit'], consumer);
  await command('pnpm', ['exec', 'vite', 'build', '--base=/consumer/'], consumer);
  const app = await context.newPage();
  const errors = [];
  app.on('pageerror', error => errors.push(error.message));
  app.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  await app.route('**/favicon.ico', route => route.fulfill({ status: 204 }));
  await app.goto(`${url}/consumer/`);
  const section = name => app.locator(`section[aria-label="${name}"]`);
  const native = section('Native contract'), frame = native.locator('[data-native-frame]');
  for (const [attr, value] of [['id', 'native-frame'], ['title', 'Native frame title'], ['aria-label', 'Native frame'], ['role', 'group'], ['tabindex', '-1']]) assert.equal(await frame.getAttribute(attr), value);
  assert.ok((await frame.getAttribute('class')).includes('nativeFrame'));
  assert.equal(await frame.evaluate(el => getComputedStyle(el).display), 'grid');
  const wrapper = frame.locator('..');
  for (const attr of ['id', 'title', 'aria-label', 'role', 'tabindex']) assert.equal(await wrapper.getAttribute(attr), null, `${attr} targets inner div, not wrapper`);
  await native.getByRole('button', { name: 'Focus native ref' }).focus();
  await native.getByRole('button', { name: 'Focus native ref' }).press('Enter');
  await assertUnclippedFocus(frame);
  await frame.press('Tab');
  const child = native.getByRole('button', { name: 'Native child' });
  assert.ok(await child.evaluate(el => el === document.activeElement));
  await child.press('Enter');
  for (const event of ['DIV', 'focused', 'blurred', 'clicked', 'keyed', 'child-clicked']) assert.ok((await native.locator('[data-events]').innerText()).includes(event));
  const composed = native.getByRole('region', { name: 'Composed frame' });
  assert.equal(await native.locator('[data-callback]').innerText(), 'SECTION');
  for (const [attr, value] of [['data-child-prop', 'retained'], ['title', 'Composed title'], ['class', 'composedFrame']]) assert.equal(await composed.getAttribute(attr), value);
  await assertRatio(composed, 3 / 4); await composed.click();
  assert.match(await native.locator('[data-events]').innerText(), /child-composed-click,composed-click/);
  await native.getByRole('button', { name: 'Toggle callback ref' }).click();
  assert.equal(await native.locator('[data-callback]').innerText(), 'cleanup');
  await native.getByRole('button', { name: 'Toggle callback ref' }).click();
  assert.equal(await native.locator('[data-callback]').innerText(), 'SECTION');
  for (const theme of ['light', 'dark']) {
    // Consumer content deliberately owns theme, font and surface, not the primitive.
    await app.evaluate(theme => { document.documentElement.className = theme; document.body.style.color = theme === 'dark' ? '#eeeeE2' : '#121212'; document.body.style.background = theme === 'dark' ? '#121212' : '#eeeeE2'; }, theme);
    for (const width of [1440, 1024, 768, 390, 320]) {
      await app.setViewportSize({ width, height: 900 });
      await assertRatio(frame, 16 / 9);
      const initial = await frame.boundingBox();
      await native.getByRole('button', { name: 'Change native ratio' }).click(); await assertRatio(frame, 1.25);
      await native.getByRole('button', { name: 'Resize native parent' }).click();
      const resized = await assertRatio(frame, 1.25); assert.ok(resized.width < initial.width);
      await native.getByRole('button', { name: 'Resize native parent' }).click();
      await native.getByRole('button', { name: 'Change native ratio' }).click(); await assertRatio(frame, 16 / 9);
      for (const preset of ['square', 'wide', 'portrait', 'custom']) for (const parent of ['full', 'compact']) for (const fit of ['contain', 'cover']) {
        const node = section(`state-${preset}-${parent}-${fit}`).locator('[data-ratio-preview]');
        await assertRatio(node, { square: 1, wide: 16 / 9, portrait: 3 / 4, custom: 1.4 }[preset]);
        assert.equal(await node.getByRole('img').evaluate(el => getComputedStyle(el).objectFit), fit);
      }
      for (const sample of ['custom-1.25', 'invalid-retains-1.25']) await assertRatio(section(sample).locator('[data-ratio-preview]'), 1.25);
      await assertRatio(section('aspect-ratio-media').locator('[data-default-preview]'), 1);
      await verifyContent(section('aspect-ratio-content'));
      await verifyComposition(section('aspect-ratio-customization'));
      assert.equal(await frame.evaluate(el => getComputedStyle(el).overflow), 'visible');
      assert.equal(await frame.evaluate(el => getComputedStyle(el).backgroundColor), 'rgba(0, 0, 0, 0)');
      assert.equal(await frame.evaluate(el => getComputedStyle(el).fontFamily), await app.locator('body').evaluate(el => getComputedStyle(el).fontFamily));
      assert.ok(await app.evaluate(() => [...document.images].every(img => img.complete && img.naturalWidth === 480)));
      assert.ok(await app.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `Consumer ${theme}/${width} fits without site styles`);
      await app.screenshot({ path: `/tmp/yads-aspect-ratio-evidence/consumer-${theme}-${width}.png`, fullPage: true });
    }
  }
  assert.deepEqual(errors, []);
  passed = true;
  console.log('Passed four actual clipboard modules + 16 playground configurations/custom/invalid retention → real shadcn@4.23.1 add → exact isolated single-file Radix closure → fresh tsc (including expected errors) and Vite build without Tailwind/reset/site CSS/font/provider. Native props/events/object and callback refs/cleanup/asChild, ratio dimensions/dynamic updates/parent resize, child interaction/focus and light/dark 1440/1024/768/390/320 layouts verified. Unpublished GitHub delivery not verified.');
} finally {
  await browser?.close();
  await new Promise(resolve => server.close(resolve));
  if (passed && !process.env.YADS_KEEP_CONSUMER) await rm(scratch, { recursive: true, force: true });
  else console.log(`Aspect Ratio consumer retained: ${scratch}`);
}
