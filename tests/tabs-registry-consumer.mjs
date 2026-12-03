import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { cp, mkdtemp, readFile, rm, writeFile, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { chromium } from 'playwright-core';
import { serveInputArtifact } from './helpers/input-static-server.mjs';
import { choosePlaygroundOption } from './helpers/playground-choice.mjs';
import { verifyTabsKeyboard, verifyTabsExamples } from './helpers/tabs-contract.mjs';

const run = promisify(execFile);
const scratch = await mkdtemp(join(tmpdir(), 'yads-tabs-consumer-'));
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
  await cp(new URL('./fixtures/tabs-registry/', import.meta.url), consumer, { recursive: true });
  const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'], reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto(`${docs.url}/tabs/`);
  const imports = [], examples = [];
  async function copySection(id, filename) {
    await page.locator(`#tabs-${id}`).getByRole('button', { name: 'Copy sample' }).click();
    const source = await page.evaluate(() => navigator.clipboard.readText());
    assert.match(source, /from '@\/components\/ui\/yads-tabs'/);
    assert.match(source, /export default function/);
    await writeFile(join(consumer, 'src', `${filename}.tsx`), source);
    const name = `Example${imports.length}`;
    imports.push(`import ${name} from './${filename}';`);
    examples.push(`<section aria-label="${filename}"><${name} /></section>`);
  }
  for (const id of ['playground', 'account', 'mounting', 'customization']) await copySection(id, id);
  const playground = page.locator('#tabs-playground');
  for (const orientation of ['horizontal', 'vertical']) for (const activation of ['automatic', 'manual']) for (const availability of ['disabled', 'enabled']) {
    await choosePlaygroundOption(playground, 'Orientation', orientation);
    await choosePlaygroundOption(playground, 'Activation mode', activation);
    await choosePlaygroundOption(playground, 'Access tab', availability);
    if (availability === 'enabled') await playground.getByRole('tab', { name: 'Access' }).click();
    await copySection('playground', `${orientation}-${activation}-${availability}`);
  }
  await playground.getByRole('textbox', { name: 'Overview label' }).fill('quotes"<&>{\\\n');
  const escapedLabel = await playground.getByRole('textbox', { name: 'Overview label' }).inputValue();
  await copySection('playground', 'escaped-label');
  await cp(join(consumer, 'src/native-contract.tsx.template'), join(consumer, 'src/native-contract.tsx'));
  await rm(join(consumer, 'src/native-contract.tsx.template'));
  const allExamplesEntry = `import { createRoot } from 'react-dom/client';
import NativeContract from './native-contract';
${imports.join('\n')}
import './styles.css';
createRoot(document.getElementById('root')!).render(<main>${examples.join('\n')}<NativeContract /></main>);
`;
  const payload = join(scratch, 'registry');
  await command('pnpm', ['exec', 'shadcn', 'build', '--output', payload], process.cwd());
  const item = JSON.parse(await readFile(join(payload, 'tabs.json'), 'utf8'));
  assert.deepEqual(item.files.map(file => file.target), ['@ui/yads-tabs.tsx', '@ui/tabs.module.css']);
  assert.equal(item.files.length, 2);
  registry = await serveInputArtifact(payload);
  await command('pnpm', ['install', '--ignore-scripts'], consumer);
  async function install(item) {
    await command(join(process.cwd(), 'node_modules/.bin/shadcn'), ['add', `${registry.url}/${item}.json`, '--yes', '--cwd', consumer], consumer);
  }
  await install('tabs');
  assert.deepEqual((await readdir(join(consumer, 'src/components/ui'))).sort(), ['tabs.module.css', 'yads-tabs.tsx']);
  const pkg = JSON.parse(await readFile(join(consumer, 'package.json'), 'utf8'));
  assert.deepEqual(Object.keys(pkg.dependencies).sort(), ['@fontsource-variable/jetbrains-mono', '@radix-ui/react-tabs', 'react', 'react-dom']);
  assert.equal(pkg.dependencies['@radix-ui/react-tabs'], '1.1.21');
  assert.equal(pkg.dependencies['@fontsource-variable/jetbrains-mono'], '5.3.0');
  // Prove Tabs alone builds before installing any example companions.
  const tsconfigPath = join(consumer, 'tsconfig.json');
  const tsconfig = await readFile(tsconfigPath, 'utf8');
  await writeFile(tsconfigPath, JSON.stringify({ ...JSON.parse(tsconfig), include: ['src/native-contract.tsx', 'src/main.tsx'] }));
  await writeFile(join(consumer, 'src/main.tsx'), `import { createRoot } from 'react-dom/client';
import NativeContract from './native-contract';
import './styles.css';
createRoot(document.getElementById('root')!).render(<NativeContract />);
`);
  await command('pnpm', ['exec', 'tsc', '--noEmit'], consumer);
  await command('pnpm', ['exec', 'vite', 'build'], consumer);
  await writeFile(tsconfigPath, tsconfig);
  await writeFile(join(consumer, 'src/main.tsx'), allExamplesEntry);
  // Explicit sample companions are not primitive dependencies.
  for (const item of ['card', 'label', 'input', 'button']) await install(item);
  const completePkg = JSON.parse(await readFile(join(consumer, 'package.json'), 'utf8'));
  assert.ok(!Object.keys({ ...completePkg.dependencies, ...completePkg.devDependencies }).some(name => /tailwind|postcss|next/.test(name)));
  assert.doesNotMatch(await readFile(join(consumer, 'src/styles.css'), 'utf8'), /@import|@tailwind/);
  await command('pnpm', ['exec', 'tsc', '--noEmit'], consumer);
  await command('pnpm', ['exec', 'vite', 'build'], consumer);
  preview = await serveInputArtifact(join(consumer, 'dist'));
  console.log(`Tabs fresh shadcn consumer without Tailwind/reset/site CSS: ${preview.url}`);
  const app = await context.newPage();
  const errors = [];
  app.on('pageerror', error => errors.push(error.message));
  await app.goto(preview.url);
  const region = name => app.getByRole('region', { name, exact: true });
  for (const orientation of ['horizontal', 'vertical']) for (const activation of ['automatic', 'manual']) {
    await verifyTabsKeyboard(app, region(`${orientation}-${activation}-disabled`), { orientation, activation });
    const enabled = region(`${orientation}-${activation}-enabled`);
    assert.equal(await enabled.getByRole('tab', { name: 'Access' }).getAttribute('aria-selected'), 'true', 'Copied current controlled selection');
    assert.equal(await enabled.getByRole('tab', { name: 'Access' }).isDisabled(), false);
  }
  const escaped = region('escaped-label').getByRole('tab').first();
  assert.equal(await escaped.textContent(), escapedLabel);
  await verifyTabsExamples(app, region('account'), region('mounting'), region('customization'));
  const native = region('Native contract');
  await native.getByRole('button', { name: 'Check forwarded refs' }).click();
  assert.equal(await native.locator('[data-refs]').innerText(), 'DIV,DIV,BUTTON,DIV');
  const two = native.getByRole('tab', { name: 'Two', exact: true });
  assert.ok(await two.evaluate(el => el === document.activeElement));
  assert.equal(await native.locator('[data-event]').innerText(), 'focused');
  assert.equal(await native.locator('[data-selected]').innerText(), 'one', 'Ref focus does not activate in manual mode');
  assert.equal(await two.getAttribute('title'), 'Forwarded title');
  assert.equal(await two.getAttribute('data-contract'), 'trigger');
  const root = native.locator('[data-contract=root]');
  assert.match(await root.getAttribute('class'), /contractTabs/);
  assert.equal(await root.evaluate(el => getComputedStyle(el).gap), '13px');
  await two.press('Enter');
  assert.equal(await native.locator('[data-selected]').innerText(), 'two');
  assert.match(await native.locator('[data-event]').innerText(), /keydown/);
  assert.equal(await native.locator('[data-submits]').innerText(), '0', 'Triggers do not submit parent form');
  await two.click();
  assert.match(await native.locator('[data-event]').innerText(), /child-click/, 'asChild composes child handler');
  await native.getByRole('button', { name: 'Select one externally' }).click();
  assert.equal(await native.getByRole('tab', { name: 'One', exact: true }).getAttribute('aria-selected'), 'true');
  const firstRTL = native.getByRole('tab', { name: 'First RTL' });
  await firstRTL.focus(); await firstRTL.press('ArrowLeft');
  const lastRTL = native.getByRole('tab', { name: 'Last RTL' });
  await app.waitForFunction(el => el === document.activeElement, await lastRTL.elementHandle());
  assert.equal(await lastRTL.getAttribute('aria-selected'), 'true');
  const unselected = native.getByRole('tab', { name: 'Unselected', exact: true });
  assert.equal(await unselected.getAttribute('aria-selected'), 'false');
  await unselected.click(); assert.equal(await unselected.getAttribute('aria-selected'), 'true');
  const ids = await app.locator('[role=tab], [role=tabpanel]').evaluateAll(els => els.map(el => el.id));
  assert.equal(new Set(ids).size, ids.length, 'Repeated copied examples have unique generated IDs');
  for (const theme of ['light', 'dark']) {
    await app.evaluate(value => document.documentElement.className = value, theme);
    const first = region('playground');
    const panel = first.getByRole('tabpanel');
    const expected = theme === 'dark' ? 'rgb(32, 34, 29)' : 'rgb(247, 247, 239)';
    assert.equal(await panel.evaluate(el => getComputedStyle(el).backgroundColor), expected);
    await panel.evaluate(el => el.style.setProperty('--background', '300 100% 50%'));
    assert.equal(await panel.evaluate(el => getComputedStyle(el).backgroundColor), expected, 'No consumer theme variable dependency');
    assert.match(await panel.evaluate(el => getComputedStyle(el).fontFamily), /JetBrains Mono/);
    await app.evaluate(() => document.fonts.ready);
    assert.ok(await app.evaluate(() => document.fonts.check('16px "JetBrains Mono Variable"')));
    await verifyTabsKeyboard(app, first);
    const custom = region('customization').getByRole('tab', { name: 'Activity' });
    await custom.focus();
    assert.equal(await custom.evaluate(el => getComputedStyle(el).outlineWidth), '2px');
    for (const width of [1440, 390, 320]) {
      await app.setViewportSize({ width, height: 900 });
      assert.ok(await app.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `Consumer fits ${theme}/${width}`);
      await app.screenshot({ path: `/tmp/yads-tabs-consumer-${theme}-${width}.png`, fullPage: true });
    }
  }
  assert.deepEqual(errors, []);
  passed = true;
  console.log('Passed actual clipboard modules/all 8 configurations + escaped label/current selection → real shadcn@4.23.1 add, independent dependency/file audit, companion closure, fresh tsc/Vite without Tailwind/reset/site styles; all refs/events/asChild/attributes, RTL, controlled/uncontrolled, keyboard/relationships/retention/forms and light/dark 1440/390/320 layouts. Unpublished GitHub delivery not verified.');
} finally {
  await browser?.close(); await docs.close(); await registry?.close(); await preview?.close();
  if (passed && !process.env.YADS_KEEP_CONSUMER) await rm(scratch, { recursive: true, force: true });
  else console.log(`Tabs consumer retained: ${scratch}`);
}
