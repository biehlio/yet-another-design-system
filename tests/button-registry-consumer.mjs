import { choosePlaygroundOption } from './helpers/playground-choice.mjs';
import { verifyInstalledButtonLayouts } from './helpers/button-layout.mjs';
import { verifyInstalledButtonFocus } from './helpers/button-focus.mjs';
import { setChromeTextSettings } from './helpers/button-layout.mjs';
import { auditButtonPage, auditButtonLighthouse } from './helpers/button-audit.mjs';
import assert from 'node:assert/strict';
import { execFile, spawn } from 'node:child_process';
import { cp, mkdir, mkdtemp, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { chromium } from 'playwright-core';

const demo = process.argv[2];
// The ordinary-label layout mode is separate from the unchanged escaping probe.
const layoutEvidence = process.env.YADS_BUTTON_LAYOUT_EVIDENCE;
const focusEvidence = process.env.YADS_BUTTON_FOCUS_EVIDENCE;
const auditEvidence = process.env.YADS_BUTTON_AUDIT_EVIDENCE;
// An explicit revision exercises the published GitHub address, not local payloads.
const publishedRevision = process.argv[3];
if (publishedRevision) assert.match(publishedRevision, /^[a-f0-9]{40}$/);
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
  let context;
  if (layoutEvidence || focusEvidence || auditEvidence) {
    context = await chromium.launchPersistentContext(join(scratch, 'chrome-profile'), {
      channel: 'chrome', viewport: null, args: ['--window-size=1280,1000'],
      permissions: ['clipboard-read', 'clipboard-write'], reducedMotion: 'reduce',
    });
    browser = context;
  } else {
    browser = await chromium.launch({ channel: 'chrome' });
    context = await browser.newContext({
      permissions: ['clipboard-read', 'clipboard-write'], reducedMotion: 'reduce',
    });
  }
  const docs = await context.newPage();
  await docs.goto(new URL('/button/', demo).href);
  if (publishedRevision) {
    assert.equal(await docs.locator('[data-install-command]').innerText(),
      `pnpm dlx shadcn@4.23.1 add biehlio/yet-another-design-system/button#${publishedRevision}`);
  }
  const playground = docs.getByRole('region', { name: 'Usage playground' });
  const label = layoutEvidence || focusEvidence || auditEvidence ? 'Publish changes' : 'Ship "quoted" <tag> {value} & \\ path ` ${safe} \u2028';
  await playground.getByLabel('Label', { exact: true }).fill(label);
  await choosePlaygroundOption(playground, 'Variant', 'outline');
  await choosePlaygroundOption(playground, 'Size', 'lg');
  await choosePlaygroundOption(playground, 'Icon placement', 'start');
  await playground
    .getByRole('checkbox', { name: 'Full width', exact: true })
    .check();
  async function copyExample(filename, section = playground) {
    // Intentionally copy while collapsed, exactly as a reader would.
    await section.getByRole('button', { name: 'Copy sample' }).click();
    const source = await docs.evaluate(() => navigator.clipboard.readText());
    assert.match(
      source,
      /import \{ Button \} from "@\/components\/ui\/yads-button"/,
    );
    await writeFile(join(consumer, 'src', filename), source);
  }
  await copyExample('copied-example.tsx');
  await choosePlaygroundOption(playground, 'Size', 'icon');
  await playground
    .getByRole('checkbox', { name: 'Disabled', exact: true })
    .check();
  await playground
    .getByRole('checkbox', { name: 'Full width', exact: true })
    .uncheck();
  await playground.getByRole('checkbox', { name: 'Loading', exact: true }).check();
  await copyExample('copied-icon-example.tsx');
  await copyExample('copied-loading-example.tsx', docs.getByRole('region', { name: 'Static loading', exact: true }));
  await copyExample('copied-loading-action.tsx', docs.getByRole('region', { name: 'Interactive loading', exact: true }));
  await playground.getByRole('button', { name: 'Reset playground' }).click();
  const fallbackModules = [];
  for (const placement of ['start', 'end', 'none']) {
    await choosePlaygroundOption(playground, 'Icon placement', placement);
    for (const blankLabel of ['', '   ']) {
      await playground.getByLabel('Label', { exact: true }).fill(blankLabel);
      const filename = `copied-fallback-${fallbackModules.length}`;
      await copyExample(`${filename}.tsx`);
      fallbackModules.push(filename);
    }
  }
  await writeFile(join(consumer, 'src/copied-fallbacks.tsx'),
    fallbackModules.map((filename, index) => `import Example${index} from './${filename}';`).join('\n') +
    '\nexport default function FallbackExamples() { return <>' +
    fallbackModules.map((_, index) => `<Example${index} />`).join('') + '</>; }\n');

  let registryUrl;
  if (publishedRevision) {
    registryUrl = `biehlio/yet-another-design-system/button#${publishedRevision}`;
  } else {
    await command(['exec', 'shadcn', 'build', '--output', payload], process.cwd());
    await new Promise((resolve) => registry.listen(0, '127.0.0.1', resolve));
    registryUrl = `http://127.0.0.1:${registry.address().port}/button.json`;
  }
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
  for (const filename of ['yads-button.tsx', 'yads-button-client.tsx', 'yads-button-variants.ts', 'button.module.css'])
    assert.ok(
      (await readFile(join(consumer, 'src/components/ui', filename))).length,
    );
  await command(['exec', 'tsc', '--noEmit'], consumer);
  await command(['exec', 'vite', 'build'], consumer);
  // A Vite build alone cannot detect a client-boundary regression in the
  // public buttonVariants export. Call it in a real Next server component.
  await mkdir(join(consumer, 'app'));
  await writeFile(join(consumer, 'app/layout.tsx'), `import type { ReactNode } from 'react';
export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
`);
  await writeFile(join(consumer, 'app/page.tsx'), `import { Button, buttonVariants } from '@/components/ui/yads-button';
export default function Page() {
  return <main>
    <Button loading>Server loading</Button>
    <a href="#destination" className={buttonVariants({ variant: 'outline' })}>Server composed link</a>
  </main>;
}
`);
  await writeFile(join(consumer, 'next.config.mjs'), 'export default { output: "export" };\n');
  await command(['exec', 'next', 'build'], consumer);
  const serverPage = await readFile(join(consumer, 'out/index.html'), 'utf8');
  assert.match(serverPage, /Server loading/);
  assert.match(serverPage, /Server composed link/);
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
    { cwd: consumer, stdio: 'pipe', detached: true },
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
  assert.equal(await icon.evaluate((el) => el.disabled), true);
  assert.equal(await icon.getAttribute('aria-busy'), 'true');
  assert.equal(await text.evaluate((el) => el.classList.contains('w-full')), true);
  assert.equal(
    await text.evaluate((el) => el.getBoundingClientRect().height),
    44,
  );
  assert.equal(
    await icon.evaluate((el) => el.getBoundingClientRect().width),
    40,
  );
  assert.equal(await text.locator('svg[aria-hidden="true"]').count(), 1);
  const staticLoading = page.getByRole('region', { name: 'Copied loading example' }).getByRole('button', { name: 'Save changes' });
  assert.equal(await staticLoading.getAttribute('aria-busy'), 'true');
  assert.equal(await staticLoading.evaluate((el) => el.disabled), false);
  const lifecycle = page.getByRole('region', { name: 'Copied loading action' });
  const save = lifecycle.getByRole('button', { name: 'Save changes' });
  const idleWidth = (await save.boundingBox()).width;
  await save.focus();
  await page.keyboard.press('Enter');
  assert.equal(await save.getAttribute('aria-busy'), 'true');
  assert.equal(await save.getAttribute('aria-disabled'), 'true');
  assert.equal(await save.evaluate((el) => el === document.activeElement), true);
  assert.ok(Math.abs((await save.boundingBox()).width - idleWidth) < 1);
  const pendingBox = await save.boundingBox();
  await page.mouse.click(pendingBox.x + pendingBox.width / 2, pendingBox.y + pendingBox.height / 2);
  await page.keyboard.press('Enter');
  await page.keyboard.press('Space');
  assert.equal(await save.evaluate((el) => el.getAnimations({ subtree: true }).length), 0);
  await lifecycle.getByRole('status').filter({ hasText: 'Changes saved. Completed saves: 1.' }).waitFor();
  assert.equal(await save.getAttribute('aria-busy'), null);
  assert.equal(await save.evaluate((el) => el === document.activeElement), true);
  assert.ok(Math.abs((await save.boundingBox()).width - idleWidth) < 1);

  const fallbacks = page.getByRole('region', { name: 'Copied fallback examples' });
  assert.equal(await fallbacks.getByRole('button', { name: 'Add item', exact: true }).count(), 6,
    '#20: empty/whitespace labels keep accessible names with leading, trailing or no icons');
  assert.equal(await fallbacks.locator('svg[aria-hidden="true"]').count(), 4);

  // Test the installed native button independently of a demo's pending guard.
  const contract = page.getByRole('region', { name: 'Native loading contract' });
  const submit = contract.getByRole('button', { name: 'Submit request' });
  const htmlAction = contract.getByRole('button', { name: 'HTML action' });
  await htmlAction.waitFor();
  await submit.click();
  assert.equal(await contract.getByRole('status').innerText(), 'Clicks: 1; submissions: 1');
  await contract.getByRole('checkbox', { name: 'Busy' }).check();
  assert.equal(await htmlAction.getAttribute('aria-busy'), 'true', 'Native HTML content remains supported while loading');
  await submit.focus();
  assert.equal(await submit.evaluate((el) => el.disabled), false);
  const submitBox = await submit.boundingBox();
  await page.mouse.click(submitBox.x + submitBox.width / 2, submitBox.y + submitBox.height / 2);
  await page.keyboard.press('Enter');
  await page.keyboard.press('Space');
  assert.equal(await submit.evaluate((el) => el === document.activeElement), true);
  assert.equal(await contract.getByRole('status').innerText(), 'Clicks: 1; submissions: 1');
  await contract.getByRole('checkbox', { name: 'Unavailable' }).check();
  assert.equal(await submit.evaluate((el) => el.disabled), true);
  await page.keyboard.press('Tab');
  assert.equal(await submit.evaluate((el) => el === document.activeElement), false);
  await page.mouse.click(submitBox.x + submitBox.width / 2, submitBox.y + submitBox.height / 2);
  assert.equal(await contract.getByRole('status').innerText(), 'Clicks: 1; submissions: 1');
  await contract.getByRole('checkbox', { name: 'Busy' }).uncheck();
  assert.equal(await submit.evaluate((el) => el.disabled), true, 'Ordinary native disabled remains disabled');
  await contract.getByRole('checkbox', { name: 'Unavailable' }).uncheck();
  await submit.focus();
  await page.keyboard.press('Space');
  assert.equal(await contract.getByRole('status').innerText(), 'Clicks: 2; submissions: 2');
  const link = contract.getByRole('link', { name: 'Destination' });
  assert.equal(await link.getAttribute('aria-busy'), null, 'Clearing loading restores the composed anchor');
  assert.equal(await link.getAttribute('loading'), null);
  await link.click();
  assert.equal(new URL(page.url()).hash, '#destination', 'Enabled asChild navigation is preserved');
  for (const theme of ['light', 'dark']) {
    await page.evaluate(
      (value) => (document.documentElement.className = value),
      theme,
    );
    await page.waitForFunction(
      ({ element, color }) => getComputedStyle(element).backgroundColor === color,
      { element: await text.elementHandle(), color: theme === 'dark' ? 'rgb(32, 34, 29)' : 'rgb(247, 247, 239)' },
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
  if (layoutEvidence) {
    const settings = await context.newPage();
    await settings.goto('chrome://settings/appearance');
    await verifyInstalledButtonLayouts(page, settings, layoutEvidence);
  }
  if (focusEvidence) {
    const settings = await context.newPage();
    await settings.goto('chrome://settings/appearance');
    await verifyInstalledButtonFocus(page, settings, focusEvidence);
  }
  if (auditEvidence) {
    const settings = await context.newPage();
    await settings.goto('chrome://settings/appearance');
    await setChromeTextSettings(settings, { zoom: 1, font: 16 });
    await auditButtonPage(page, url, join(auditEvidence, 'axe'));
    await browser.close();
    await auditButtonLighthouse(url, join(auditEvidence, 'lighthouse'));
  }
  assert.deepEqual(errors, []);
  passed = true;
  console.log(
    `Passed: ${publishedRevision ? `GitHub-pinned revision ${publishedRevision}` : 'LOCAL registry payload (not a published GitHub install)'} → real shadcn@4.23.1 add → fresh consumer dependencies, TypeScript, Vite + Next/RSC production builds (server-safe buttonVariants) and rendered copied text/icon/static-loading/interactive-loading examples, native loading/disabled/form behavior and enabled asChild in both themes (no Tailwind or site stylesheet).`,
  );
} finally {
  if (vite && vite.exitCode === null) {
    const exited = new Promise(resolve => vite.once('exit', resolve));
    process.kill(-vite.pid, 'SIGTERM');
    await exited;
  }
  await new Promise(resolve => registry.close(resolve));
  await browser?.close();
  if (passed && !process.env.YADS_KEEP_CONSUMER)
    await rm(scratch, { recursive: true, force: true });
  else console.log(`Consumer evidence retained: ${scratch}`);
}
