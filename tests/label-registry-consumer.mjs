import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { cp, mkdtemp, readFile, rm, writeFile, mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { chromium } from 'playwright-core';
import { withLabelStaticSite } from './helpers/label-static-server.mjs';

import { prepareDocumentationConsumer } from './helpers/documentation-consumer.mjs';

const run = promisify(execFile);
const scratch = await mkdtemp(join(tmpdir(), 'yads-label-consumer-'));
const consumer = join(scratch, 'consumer');
const payload = join(scratch, 'registry');
let passed = false;
async function command(executable, args, cwd) {
  console.log(`> ${executable} ${args.join(' ')} (cwd: ${cwd})`);
  const result = await run(executable, args, { cwd, timeout: 180_000, maxBuffer: 5_000_000 });
  console.log(result.stdout, result.stderr);
}
const browser = await chromium.launch({ channel: 'chrome' });
try {
  await cp(new URL('./fixtures/button-registry/', import.meta.url), consumer, { recursive: true });
  await rm(join(consumer, 'src/main.tsx.template'));
  await writeFile(join(consumer, 'src/styles.css'), 'body { margin: 1rem; background: #f7f7ef; color: #121212; font-family: serif; } .dark body { background: #20221d; color: #eeeee2; } main { display: grid; gap: 2rem; }');
  await writeFile(join(consumer, 'index.html'), '<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"><title>Label consumer</title></head><body><div id="root"></div><script type="module" src="/src/main.tsx"></script></body></html>');
  const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'] });
  await withLabelStaticSite('out', async docsUrl => {
    const page = await context.newPage();
    await page.goto(`${docsUrl}/label/`);
    const components = [];
    for (const [index, name] of ['Usage', 'Required and helper text', 'Customization'].entries()) {
      const section = page.getByRole('region', { name, exact: true });
      assert.equal(await section.getByRole('button', { name: 'Expand sample' }).getAttribute('aria-expanded'), 'false');
      await section.getByRole('button', { name: 'Copy sample' }).click();
      const source = await page.evaluate(() => navigator.clipboard.readText());
      assert.match(source, /from '@\/components\/ui\/yads-label'/);
      await writeFile(join(consumer, `src/example-${index}.tsx`), source);
      components.push(`import Example${index} from './example-${index}';`);
    }
    await writeFile(join(consumer, 'src/main.tsx'), `import { createRoot } from 'react-dom/client';
import { useRef } from 'react';
import { Label } from '@/components/ui/yads-label';
import './styles.css';
${components.join('\n')}
function NativeProps() {
  const ref = useRef<HTMLLabelElement>(null);
  return <div><Label ref={ref} htmlFor="native" data-native="yes" title="Forwarded title" style={{ letterSpacing: '1px' }} onClick={() => ref.current?.control?.setAttribute('data-ref-clicked', 'yes')}>Native props</Label><input id="native" type="text" /></div>;
}
createRoot(document.getElementById('root')!).render(<main><Example0 /><Example0 /><Example1 /><Example2 /><NativeProps /></main>);
`);
    await page.close();
  });
  await command('pnpm', ['exec', 'shadcn', 'build', '--output', payload], process.cwd());
  await command('pnpm', ['install', '--ignore-scripts'], consumer);
  await withLabelStaticSite(payload, async registryUrl => {
    await command(join(process.cwd(), 'node_modules/.bin/shadcn'), ['add', `${registryUrl}/label.json`, '--yes', '--cwd', consumer], consumer);
  });
  const pkg = JSON.parse(await readFile(join(consumer, 'package.json'), 'utf8'));
  assert.ok(pkg.dependencies['@fontsource-variable/jetbrains-mono']);
  assert.equal(pkg.dependencies['radix-ui'], undefined);
  assert.equal(pkg.dependencies['@radix-ui/react-label'], undefined);
  for (const file of ['yads-label.tsx', 'label.module.css']) assert.ok((await readFile(join(consumer, 'src/components/ui', file))).length);
  assert.match(await readFile(join(consumer, 'src/components/ui/yads-label.tsx'), 'utf8'), /use client/);
  await prepareDocumentationConsumer(consumer, payload);
  await command('pnpm', ['exec', 'tsc', '--noEmit'], consumer);
  await command('pnpm', ['exec', 'vite', 'build'], consumer);
  await withLabelStaticSite(join(consumer, 'dist'), async url => {
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(url);
    const labels = page.locator('label');
    const controls = page.getByRole('textbox');
    assert.equal(await controls.count(), 5);
    const ids = await controls.evaluateAll(els => els.map(el => el.id));
    assert.equal(new Set(ids).size, 5, 'useId stays unique across repeated installed examples');
    for (let i = 0; i < 5; i++) {
      assert.equal(await labels.nth(i).getAttribute('for'), ids[i]);
      await labels.nth(i).click();
      assert.ok(await controls.nth(i).evaluate(el => el === document.activeElement));
    }
    const nativeLabel = page.getByText('Native props', { exact: true });
    assert.equal(await nativeLabel.getAttribute('title'), 'Forwarded title');
    assert.equal(await nativeLabel.getAttribute('data-native'), 'yes');
    assert.equal(await nativeLabel.evaluate(el => getComputedStyle(el).letterSpacing), '1px');
    assert.equal(await page.locator('#native').getAttribute('data-ref-clicked'), 'yes');
    await controls.first().focus();
    await page.keyboard.press('Tab');
    assert.ok(await controls.nth(1).evaluate(el => el === document.activeElement && el.matches(':focus-visible')));
    await page.keyboard.type('Keyboard works');
    assert.equal(await controls.nth(1).inputValue(), 'Keyboard works');
    const email = page.getByRole('textbox', { name: 'Email (required)' });
    assert.ok(await email.evaluate(el => el.required));
    assert.equal(await email.evaluate(el => document.getElementById(el.getAttribute('aria-describedby')).textContent), 'We only use this address for account updates.');
    await page.evaluate(() => document.fonts.ready);
    assert.ok(await page.evaluate(() => document.fonts.check('14px "JetBrains Mono Variable"')));
    for (const theme of ['light', 'dark']) {
      await page.evaluate(value => { document.documentElement.className = value; }, theme);
      assert.equal(await labels.first().evaluate(el => getComputedStyle(el).color), theme === 'dark' ? 'rgb(238, 238, 226)' : 'rgb(18, 18, 18)');
      assert.match(await labels.first().evaluate(el => getComputedStyle(el).fontFamily), /JetBrains Mono/);
      assert.equal(await page.locator('body').evaluate(el => getComputedStyle(el).fontFamily), 'serif', 'Label font is scoped, not global');
      assert.equal(await page.getByText('Account name', { exact: true }).evaluate(el => getComputedStyle(el).borderInlineStartWidth), '3px');
      for (const width of [1440, 390, 320]) {
        await page.setViewportSize({ width, height: 900 });
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
        await page.screenshot({ path: `/tmp/yads-label-consumer-${theme}-${width}.png`, fullPage: true });
      }
    }
    assert.deepEqual(errors, []);
  });
  // Server import + interactive client modules must also survive a real RSC build.
  await mkdir(join(consumer, 'app'));
  await writeFile(join(consumer, 'app/layout.tsx'), 'export default function Layout({children}: {children: React.ReactNode}) { return <html><body>{children}</body></html>; }');
  await writeFile(join(consumer, 'app/page.tsx'), `import { Label } from '@/components/ui/yads-label';
import Usage from '../src/example-0';
import Required from '../src/example-1';
import Custom from '../src/example-2';
export default function Page() { return <main><Label htmlFor="server">Server import</Label><input id="server" /><Usage /><Required /><Custom /></main>; }
`);
  await writeFile(join(consumer, 'next.config.mjs'), "export default { output: 'export' };\n");
  await command('pnpm', ['exec', 'next', 'build'], consumer);
  assert.match(await readFile(join(consumer, 'out/index.html'), 'utf8'), /Server import/);
  passed = true;
  console.log('Passed: actual collapsed clipboard modules → real local shadcn install, fonts/CSS/dependencies, TypeScript, Vite and Next/RSC builds, native props/ref, repeated IDs, keyboard and light/dark/mobile with consumer Tailwind utilities (no site stylesheet). GitHub-pinned unpublished delivery not verified.');
} finally {
  await browser.close();
  if (passed && !process.env.YADS_KEEP_CONSUMER) await rm(scratch, { recursive: true, force: true });
  else console.log(`Consumer evidence retained: ${scratch}`);
}
