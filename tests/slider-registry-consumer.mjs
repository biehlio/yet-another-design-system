import { choosePlaygroundOption } from './helpers/playground-choice.mjs';
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { cp, mkdtemp, readFile, rm, writeFile, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { chromium } from 'playwright-core';
import { serveInputArtifact } from './helpers/input-static-server.mjs';
import { prepareDocumentationConsumer } from './helpers/documentation-consumer.mjs';
import { checkSliderContract, checkSliderTouch } from './helpers/slider-contract.mjs';

const run = promisify(execFile);
const scratch = await mkdtemp(join(tmpdir(), 'yads-slider-consumer-'));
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
  await cp(new URL('./fixtures/slider-registry/', import.meta.url), consumer, { recursive: true });
  const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'], reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto(`${docs.url}/slider/`);
  const imports = [], examples = [], samples = [];
  async function copySection(id, filename = id) {
    const section = page.locator(`#${id}`);
    await section.getByRole('button', { name: 'Copy sample' }).click();
    const source = await page.evaluate(() => navigator.clipboard.readText());
    assert.match(source, /from ['"]@\/components\/ui\/yads-slider['"]/);
    samples.push({ filename, source });
    const name = `Example${imports.length}`;
    imports.push(`import ${name} from './${filename}';`);
    examples.push(`<section aria-label="${filename}"><${name} /></section>`);
  }
  for (const id of ['slider-playground', 'slider-range', 'slider-form', 'slider-customization']) await copySection(id);
  const playground = page.locator('#slider-playground');
  await playground.getByRole('slider').press('ArrowRight');
  await copySection('slider-playground', 'adjusted-value');
  await choosePlaygroundOption(playground, 'Thumbs', 'range');
  await copySection('slider-playground', 'range-state');
  await choosePlaygroundOption(playground, 'Orientation', 'vertical');
  await copySection('slider-playground', 'vertical-state');
  await choosePlaygroundOption(playground, 'Availability', 'disabled');
  await copySection('slider-playground', 'disabled-state');
  const contract = (await readFile('tests/fixtures/slider-contract/main.tsx', 'utf8'))
    .replace("import { createRoot } from 'react-dom/client';\n", '')
    .replace("'../../../src/components/ui/slider'", "'@/components/ui/yads-slider'")
    .replace(/createRoot\(document.getElementById\('root'\)!\)\.render\(<SliderContract \/>\);/, '');
  await writeFile(join(consumer, 'src/contract.tsx'), contract);
  const consumerMain = `import { createRoot } from 'react-dom/client';
import { SliderContract } from './contract';
${imports.join('\n')}
import './styles.css';
createRoot(document.getElementById('root')!).render(<><SliderContract /><main>${examples.join('\n')}</main></>);
`;
  await writeFile(join(consumer, 'src/main.tsx'), `import { createRoot } from 'react-dom/client';
import { SliderContract } from './contract';
createRoot(document.getElementById('root')!).render(<SliderContract />);
`);
  const payload = join(scratch, 'registry');
  await command('pnpm', ['exec', 'shadcn', 'build', '--output', payload], process.cwd());
  const item = JSON.parse(await readFile(join(payload, 'slider.json'), 'utf8'));
  assert.deepEqual(item.files.map(file => file.target), ['@ui/yads-slider.tsx', '@ui/slider.module.css']);
  registry = await serveInputArtifact(payload);
  await command('pnpm', ['install', '--ignore-scripts'], consumer);
  await command(join(process.cwd(), 'node_modules/.bin/shadcn'), ['add', `${registry.url}/slider.json`, '--yes', '--cwd', consumer], consumer);
  assert.deepEqual((await readdir(join(consumer, 'src/components/ui'))).sort(), ['slider.module.css', 'yads-slider.tsx']);
  const pkg = JSON.parse(await readFile(join(consumer, 'package.json'), 'utf8'));
  assert.equal(pkg.dependencies['@fontsource-variable/jetbrains-mono'], '5.3.0');
  assert.deepEqual(Object.keys(pkg.dependencies).sort(), ['@fontsource-variable/jetbrains-mono', '@radix-ui/react-slider', 'react', 'react-dom']);
  assert.doesNotMatch(await readFile(join(consumer, 'src/styles.css'), 'utf8'), /@import|@tailwind/);
  // First compile and exercise only the installed primitive, with no Tailwind or CSS reset.
  await command('pnpm', ['exec', 'tsc', '--noEmit'], consumer);
  await command('pnpm', ['exec', 'vite', 'build'], consumer);
  preview = await serveInputArtifact(join(consumer, 'dist'));
  const primitive = await browser.newPage();
  await primitive.goto(preview.url);
  await checkSliderContract(primitive);
  await primitive.close();
  const touch = await browser.newPage({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } });
  await touch.goto(preview.url);
  await checkSliderTouch(touch);
  await touch.close();
  await preview.close(); preview = undefined;
  for (const { filename, source } of samples) await writeFile(join(consumer, 'src', `${filename}.tsx`), source);
  await writeFile(join(consumer, 'src/main.tsx'), consumerMain);
  await prepareDocumentationConsumer(consumer, payload);
  await command('pnpm', ['exec', 'tsc', '--noEmit'], consumer);
  await command('pnpm', ['exec', 'vite', 'build'], consumer);
  preview = await serveInputArtifact(join(consumer, 'dist'));
  console.log(`Slider installed consumer: ${preview.url}`);
  const app = await context.newPage();
  const errors = [];
  app.on('pageerror', error => errors.push(error.message));
  await app.goto(preview.url);
  await checkSliderContract(app);
  const first = app.getByRole('region', { name: 'slider-playground', exact: true });
  const volume = first.getByRole('slider', { name: 'Volume', exact: true });
  await volume.press('ArrowRight');
  assert.equal(await first.locator('output').innerText(), '45%');
  assert.equal(await app.getByRole('region', { name: 'adjusted-value', exact: true }).getByRole('slider').getAttribute('aria-valuenow'), '45');
  assert.equal(await app.getByRole('region', { name: 'range-state', exact: true }).getByRole('slider').count(), 2);
  assert.equal(await app.getByRole('region', { name: 'vertical-state', exact: true }).getByRole('slider').first().getAttribute('aria-orientation'), 'vertical');
  assert.equal(await app.getByRole('region', { name: 'disabled-state', exact: true }).getByRole('slider').first().getAttribute('tabindex'), null);
  const range = app.getByRole('region', { name: 'slider-range', exact: true });
  const price = range.getByRole('slider', { name: 'Minimum price', exact: true });
  assert.equal(await price.getAttribute('aria-invalid'), 'true');
  await price.press('ArrowRight');
  assert.equal(await price.getAttribute('aria-invalid'), null);
  const form = app.getByRole('region', { name: 'slider-form', exact: true });
  const preferred = form.getByRole('slider', { name: 'Preferred volume', exact: true });
  await preferred.press('ArrowRight');
  await form.getByRole('button', { name: 'Save preferences' }).click();
  assert.equal(await form.locator('p[role=status]').innerText(), 'Submitted locally: [["volume","35"],["fixedVolume","50"]]');
  await form.getByRole('button', { name: 'Reset form' }).click();
  assert.equal(await preferred.getAttribute('aria-valuenow'), '30');
  for (const theme of ['light', 'dark']) {
    await app.evaluate(value => document.documentElement.className = value, theme);
    await volume.focus(); await volume.press('Tab'); await app.keyboard.press('Shift+Tab');
    assert.ok(await volume.evaluate(el => el.matches(':focus-visible')));
    assert.equal(await volume.evaluate(el => getComputedStyle(el).outlineWidth), '2px');
    assert.equal(await volume.evaluate(el => getComputedStyle(el).backgroundColor), theme === 'dark' ? 'rgb(32, 34, 29)' : 'rgb(247, 247, 239)');
    assert.match(await volume.evaluate(el => getComputedStyle(el).fontFamily), /JetBrains Mono/);
    const custom = app.getByRole('region', { name: 'slider-customization', exact: true });
    assert.equal(await custom.locator('.contrastSlider').evaluate(el => getComputedStyle(el).getPropertyValue('--yads-slider-fill').trim()), theme === 'dark' ? '#ffaaa3' : '#aa2222');
    for (const width of [1440, 390, 320]) {
      await app.setViewportSize({ width, height: 900 });
      assert.ok(await app.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      await app.screenshot({ path: `/tmp/yads-slider-consumer-${theme}-${width}.png`, fullPage: true });
    }
  }
  assert.deepEqual(errors, []);
  passed = true;
  console.log('Passed real clipboard samples/all states → actual shadcn local registry install → isolated TypeScript/Vite build; complete Radix public interaction contract, copied examples, scoped themes and layouts. Unpublished GitHub-pinned delivery not verified.');
} finally {
  await browser.close(); await docs.close(); await registry?.close(); await preview?.close();
  if (passed && !process.env.YADS_KEEP_CONSUMER) await rm(scratch, { recursive: true, force: true });
  else console.log(`Slider consumer retained: ${scratch}`);
}
