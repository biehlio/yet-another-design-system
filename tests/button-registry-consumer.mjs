import assert from 'node:assert/strict';
import { execFile, spawn } from 'node:child_process';
import { cp, mkdtemp, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { chromium } from 'playwright-core';

const demo = process.argv[2];
if (!demo)
  throw new Error(
    'Pass the built documentation base URL. This verifies LOCAL candidate payloads, not a published GitHub revision.',
  );
const run = promisify(execFile);
const scratch = await mkdtemp(join(tmpdir(), 'yads-button-consumer-'));
const consumer = join(scratch, 'consumer');
const payload = join(scratch, 'registry');
let browser;
let vite;
let passed = false;
const registry = createServer(async (request, response) => {
  if (request.url !== '/button.json') {
    response.writeHead(404).end();
    return;
  }
  response.setHeader('Content-Type', 'application/json');
  response.end(await readFile(join(payload, 'button.json')));
});
async function command(args, cwd) {
  console.log(`> pnpm ${args.join(' ')} (cwd: ${cwd})`);
  const result = await run('pnpm', args, {
    cwd,
    timeout: 180_000,
    maxBuffer: 5_000_000,
  });
  console.log(result.stdout, result.stderr);
}
try {
  await cp(new URL('./fixtures/button-registry/', import.meta.url), consumer, {
    recursive: true,
  });
  await rename(
    join(consumer, 'src/main.tsx.template'),
    join(consumer, 'src/main.tsx'),
  );
  browser = await chromium.launch({ channel: 'chrome' });
  const context = await browser.newContext({
    permissions: ['clipboard-read', 'clipboard-write'],
  });
  const docs = await context.newPage();
  await docs.goto(new URL('/button/', demo).href);
  const playground = docs.getByRole('region', { name: 'Usage playground' });
  const label = 'Ship "quoted" <tag> {value} & \\ path ` ${safe} \u2028';
  await playground.getByLabel('Label', { exact: true }).fill(label);
  await playground
    .getByRole('combobox', { name: 'Variant', exact: true })
    .selectOption('outline');
  await playground
    .getByRole('combobox', { name: 'Size', exact: true })
    .selectOption('lg');
  await playground
    .getByRole('combobox', { name: 'Icon placement', exact: true })
    .selectOption('start');
  await playground
    .getByRole('checkbox', { name: 'Full width', exact: true })
    .check();
  async function copyExample(filename) {
    // Intentionally copy while collapsed, exactly as a reader would.
    await playground.getByRole('button', { name: 'Copy source' }).click();
    const source = await docs.evaluate(() => navigator.clipboard.readText());
    assert.match(
      source,
      /import \{ Button \} from "@\/components\/ui\/yads-button"/,
    );
    await writeFile(join(consumer, 'src', filename), source);
  }
  await copyExample('copied-example.tsx');
  await playground
    .getByRole('combobox', { name: 'Size', exact: true })
    .selectOption('icon');
  await playground
    .getByRole('checkbox', { name: 'Disabled', exact: true })
    .check();
  await playground
    .getByRole('checkbox', { name: 'Full width', exact: true })
    .uncheck();
  await copyExample('copied-icon-example.tsx');

  await command(
    ['exec', 'shadcn', 'build', '--output', payload],
    process.cwd(),
  );
  await new Promise((resolve) => registry.listen(0, '127.0.0.1', resolve));
  const registryUrl = `http://127.0.0.1:${registry.address().port}/button.json`;
  await command(['install', '--ignore-scripts'], consumer);
  // The real pinned CLI resolves targets and installs dependencies in an empty consumer.
  const cli = join(process.cwd(), 'node_modules/.bin/shadcn');
  const installed = await run(
    cli,
    ['add', registryUrl, '--yes', '--cwd', consumer],
    { timeout: 180_000, maxBuffer: 5_000_000 },
  );
  console.log(
    `> shadcn@4.23.1 add ${registryUrl} --yes --cwd ${consumer}\n${installed.stdout}\n${installed.stderr}`,
  );
  const pkg = JSON.parse(
    await readFile(join(consumer, 'package.json'), 'utf8'),
  );
  for (const dependency of [
    '@radix-ui/react-slot',
    'class-variance-authority',
    '@fontsource-variable/jetbrains-mono',
  ])
    assert.ok(pkg.dependencies[dependency], `Installed ${dependency}`);
  for (const filename of ['yads-button.tsx', 'button.module.css'])
    assert.ok(
      (await readFile(join(consumer, 'src/components/ui', filename))).length,
    );
  await command(['exec', 'tsc', '--noEmit'], consumer);
  await command(['exec', 'vite', 'build'], consumer);
  // Reserve an available loopback port for this disposable consumer.
  const portServer = createServer();
  await new Promise((resolve) => portServer.listen(0, '127.0.0.1', resolve));
  const port = portServer.address().port;
  await new Promise((resolve) => portServer.close(resolve));
  vite = spawn(
    'pnpm',
    [
      'exec',
      'vite',
      'preview',
      '--host',
      '127.0.0.1',
      '--port',
      String(port),
      '--strictPort',
    ],
    { cwd: consumer, stdio: 'pipe' },
  );
  let serverOutput = '';
  vite.stdout.on('data', (chunk) => {
    serverOutput += chunk;
  });
  vite.stderr.on('data', (chunk) => {
    serverOutput += chunk;
  });
  const url = `http://127.0.0.1:${port}`;
  await assert.doesNotReject(async () => {
    for (let attempt = 0; attempt < 100; attempt++) {
      if (vite.exitCode !== null) throw new Error(serverOutput);
      try {
        if ((await fetch(url)).ok) return;
      } catch {
        /* Startup is asynchronous. */
      }
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    throw new Error(`Consumer preview did not start: ${serverOutput}`);
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto(url);
  const text = page
    .getByRole('region', { name: 'Copied text example' })
    .getByRole('button');
  const icon = page
    .getByRole('region', { name: 'Copied icon example' })
    .getByRole('button');
  await text.waitFor();
  assert.equal(await text.textContent(), label);
  assert.equal(await icon.getAttribute('aria-label'), label);
  assert.equal(await icon.textContent(), '');
  assert.ok(await icon.isDisabled());
  assert.equal(await text.evaluate((el) => el.style.width), '100%');
  assert.equal(
    await text.evaluate((el) => el.getBoundingClientRect().height),
    44,
  );
  assert.equal(
    await icon.evaluate((el) => el.getBoundingClientRect().width),
    40,
  );
  assert.equal(await text.locator('svg[aria-hidden="true"]').count(), 1);
  for (const theme of ['light', 'dark']) {
    await page.evaluate(
      (value) => (document.documentElement.className = value),
      theme,
    );
    await page.waitForFunction(
      ({ color }) =>
        getComputedStyle(document.querySelector('button')).backgroundColor ===
        color,
      { color: theme === 'dark' ? 'rgb(12, 10, 9)' : 'rgb(238, 238, 222)' },
    );
    assert.match(
      await text.evaluate((el) => getComputedStyle(el).fontFamily),
      /JetBrains Mono/,
    );
    await page.screenshot({
      path: `/tmp/yads-button-consumer-${theme}.png`,
      fullPage: true,
    });
  }
  assert.deepEqual(errors, []);
  passed = true;
  console.log(
    'Passed: LOCAL registry payload → real shadcn@4.23.1 add → fresh consumer dependencies, TypeScript, Vite production build and rendered copied text/icon examples in both themes (no Tailwind/site styles). Not a GitHub-pinned unpublished-code install.',
  );
} finally {
  vite?.kill('SIGTERM');
  registry.close();
  await browser?.close();
  if (passed && !process.env.YADS_KEEP_CONSUMER)
    await rm(scratch, { recursive: true, force: true });
  else console.log(`Consumer evidence retained: ${scratch}`);
}
