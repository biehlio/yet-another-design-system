import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { cp, mkdir, mkdtemp, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { chromium } from 'playwright-core';
import { serveInputArtifact } from './helpers/input-static-server.mjs';
import { prepareDocumentationConsumer } from './helpers/documentation-consumer.mjs';
import { assertTextareaFormsAndThemes } from './textarea-native-assertions.mjs';
import { choosePlaygroundOption } from './helpers/playground-choice.mjs';

const registry = JSON.parse(await readFile('registry.json', 'utf8'));
const item = registry.items.find(item => item.name === 'textarea');
assert.ok(item, 'Textarea is independently installable');
assert.deepEqual(item.dependencies, ['@fontsource-variable/jetbrains-mono@5.3.0']);
assert.deepEqual(item.files.map(file => file.target), ['@ui/yads-textarea.tsx', '@ui/textarea.module.css']);
const run = promisify(execFile);
const scratch = await mkdtemp(join(tmpdir(), 'yads-textarea-consumer-'));
const consumer = join(scratch, 'consumer');
const payload = join(scratch, 'registry');
let browser, docs, registrySite, preview;
let passed = false;
async function command(binary, args, cwd) {
  const result = await run(binary, args, { cwd, timeout: 180_000, maxBuffer: 5_000_000 });
  console.log(`> ${binary} ${args.join(' ')}\n${result.stdout}`);
}
try {
  await cp('tests/fixtures/input-registry', consumer, { recursive: true });
  await rm(join(consumer, 'src/native-contract.tsx.template'));
  await writeFile(join(consumer, 'src/native-contract.tsx'), await readFile('tests/fixtures/textarea/native-contract.tsx.template', 'utf8'));
  docs = await serveInputArtifact('out');
  browser = await chromium.launch({ channel: 'chrome' });
  const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'], reducedMotion: 'reduce' });
  const page = await context.newPage();
  await page.goto(`${docs.url}/textarea/`);
  const imports = [], examples = [];
  async function copySample(id, filename) {
    const section = page.locator(`#${id}`);
    await section.getByRole('button', { name: 'Copy sample' }).click();
    const source = await page.evaluate(() => navigator.clipboard.readText());
    assert.match(source, /@\/components\/ui\/yads-textarea/);
    assert.doesNotMatch(source, /style=/);
    await writeFile(join(consumer, `src/${filename}.tsx`), source);
    const name = `Example${imports.length}`;
    imports.push(`import ${name} from './${filename}';`);
    examples.push(`<section aria-label="${filename}"><${name} /></section>`);
  }
  for (const id of ['textarea-playground', 'textarea-helper', 'textarea-form', 'textarea-customization']) await copySample(id, id);
  const playground = page.locator('#textarea-playground');
  const escaped = 'First line\n  "Quotes" <tag> {braces} & \\ slash\n\u2028\u2029';
  await playground.getByRole('textbox').fill(escaped);
  await copySample('textarea-playground', 'escaped-message');
  for (const state of ['disabled', 'readOnly', 'invalid']) {
    await choosePlaygroundOption(playground, 'Field state', state);
    await copySample('textarea-playground', `state-${state}`);
  }
  await writeFile(join(consumer, 'src/examples.tsx'), `${imports.join('\n')}
export default function Examples() { return <main className="grid gap-6 p-4">${examples.join('\n')}</main>; }`);
  await writeFile(join(consumer, 'src/main.tsx'), `import { createRoot } from 'react-dom/client';
import NativeContract from './native-contract';
import Examples from './examples';
createRoot(document.getElementById('root')!).render(location.search ? <Examples /> : <NativeContract />);`);
  await command('pnpm', ['exec', 'shadcn', 'build', '--output', payload], process.cwd());
  registrySite = await serveInputArtifact(payload);
  await command('pnpm', ['install', '--ignore-scripts'], consumer);
  await command(join(process.cwd(), 'node_modules/.bin/shadcn'), ['add', `${registrySite.url}/textarea.json`, '--yes', '--cwd', consumer], consumer);
  assert.deepEqual((await readdir(join(consumer, 'src/components/ui'))).sort(), ['textarea.module.css', 'yads-textarea.tsx']);
  const pkg = JSON.parse(await readFile(join(consumer, 'package.json'), 'utf8'));
  assert.deepEqual(Object.keys(pkg.dependencies).sort(), ['@fontsource-variable/jetbrains-mono', 'react', 'react-dom']);
  await prepareDocumentationConsumer(consumer, payload);
  await command('pnpm', ['exec', 'tsc', '--noEmit'], consumer);
  await command('pnpm', ['exec', 'vite', 'build'], consumer);
  preview = await serveInputArtifact(join(consumer, 'dist'));
  const app = await context.newPage();
  const errors = [];
  app.on('pageerror', error => errors.push(error.message));
  await app.goto(preview.url);
  await assertTextareaFormsAndThemes(app);
  await app.goto(`${preview.url}/?samples`);
  const installed = app.getByRole('region', { name: 'escaped-message', exact: true }).getByRole('textbox');
  assert.equal(await installed.inputValue(), escaped);
  assert.equal(await installed.getAttribute('rows'), '3');
  assert.ok(await app.getByRole('region', { name: 'state-disabled', exact: true }).getByRole('textbox').isDisabled());
  assert.ok(await app.getByRole('region', { name: 'state-readOnly', exact: true }).getByRole('textbox').evaluate(el => el.readOnly));
  assert.equal(await app.getByRole('region', { name: 'state-invalid', exact: true }).getByRole('textbox').getAttribute('aria-invalid'), 'true');
  const custom = app.getByRole('region', { name: 'textarea-customization', exact: true }).getByRole('textbox');
  assert.equal(await custom.getAttribute('rows'), '5');
  assert.equal(await custom.evaluate(el => getComputedStyle(el).resize), 'none');
  assert.deepEqual(errors, []);
  await mkdir(join(consumer, 'app'));
  await writeFile(join(consumer, 'app/layout.tsx'), `export default function Layout({children}: {children: React.ReactNode}) { return <html lang="en"><body>{children}</body></html>; }`);
  await writeFile(join(consumer, 'app/page.tsx'), `import Examples from '../src/examples';
export default function Page() { return <Examples />; }`);
  await writeFile(join(consumer, 'next.config.mjs'), 'export default { output: "export", experimental: { cpus: 1 } };');
  await command('pnpm', ['add', '-D', 'next@16.4.6', '@types/node@20'], consumer);
  await command('pnpm', ['exec', 'next', 'build'], consumer);
  passed = true;
  console.log('Passed: real local Textarea registry install, isolated native contract, eight actual clipboard modules, escaped multiline values, explicit companion items/Tailwind, TypeScript/Vite and Next/RSC builds. Published GitHub delivery is not verified.');
} finally {
  await browser?.close();
  await docs?.close(); await registrySite?.close(); await preview?.close();
  if (passed && !process.env.YADS_KEEP_CONSUMER) await rm(scratch, { recursive: true, force: true });
  else console.log(`Textarea consumer retained: ${scratch}`);
}
