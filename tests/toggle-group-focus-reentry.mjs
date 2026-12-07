import assert from 'node:assert/strict';
import { mkdtemp, writeFile, symlink, rm, realpath } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { build } from 'vite';
import { chromium } from 'playwright-core';
import { serveInputArtifact } from './helpers/input-static-server.mjs';
import { assertFocus } from './helpers/toggle-group-contract.mjs';

const root = process.cwd();
const scratch = await realpath(await mkdtemp(join(tmpdir(), 'yads-toggle-group-focus-')));
let server, browser;
try {
  await symlink(join(root, 'node_modules'), join(scratch, 'node_modules'), 'dir');
  await writeFile(join(scratch, 'index.html'), '<!doctype html><html lang="en"><title>Raw Radix versus YADS focus reentry</title><div id="root"></div><script type="module" src="/main.tsx"></script></html>');
  await writeFile(join(scratch, 'main.tsx'), `import * as React from 'react';
import { createRoot } from 'react-dom/client';
import * as Raw from '@radix-ui/react-toggle-group';
import { ToggleGroup, ToggleGroupItem } from ${JSON.stringify(join(root, 'src/components/ui/toggle-group.tsx'))};
function Probe({ raw, type }) {
  const Root = raw ? Raw.Root : ToggleGroup;
  const Item = raw ? Raw.Item : ToggleGroupItem;
  return <section aria-label={raw ? 'raw' : 'yads'}><button id="before">Before</button><Root id="group" type={type} defaultValue={type === 'single' ? 'first' : ['first']} aria-label="Actions" orientation="horizontal"><Item id="first" value="first">First</Item><Item id="last" value="last">Last</Item></Root><button id="after">After</button></section>;
}
const params = new URLSearchParams(location.search);
createRoot(document.getElementById('root')).render(<Probe raw={params.get('kind') === 'raw'} type={params.get('type') || 'single'} />);
`);
  await build({ root: scratch, configFile: false, logLevel: 'warn', build: { outDir: join(scratch, 'dist') } });
  server = await serveInputArtifact(join(scratch, 'dist'));
  browser = await chromium.launch({ channel: 'chrome' });
  const page = await browser.newPage();
  const results = [];
  for (const kind of ['raw', 'yads']) for (const type of ['single', 'multiple']) for (const exit of ['forward', 'backward']) {
    await page.goto(`${server.url}/?kind=${kind}&type=${type}`);
    const steps = [];
    const record = async action => steps.push({ action, focus: await page.evaluate(() => document.activeElement.id), checked: await page.locator('#first').getAttribute(type === 'single' ? 'aria-checked' : 'aria-pressed') });
    await page.locator('#before').click();
    await page.keyboard.press('Tab'); await record('Initial Tab entry');
    assert.equal(steps.at(-1).focus, 'first');
    await page.locator('#first').click(); await record('Click already-focused First');
    await page.keyboard.press(exit === 'forward' ? 'Tab' : 'Shift+Tab'); await record(`Exit ${exit}`);
    await page.keyboard.press(exit === 'forward' ? 'Shift+Tab' : 'Tab'); await record('Reenter');
    await page.keyboard.press('ArrowRight');
    if (exit === 'forward') await assertFocus(page.locator('#last'));
    else await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    await record('ArrowRight settled');
    if (exit === 'backward') {
      assert.equal(steps.find(step => step.action === 'Reenter').focus, 'group');
      assert.equal(steps.at(-1).focus, 'group');
      await page.keyboard.press('Tab'); await record('Tab recovery');
      assert.equal(steps.at(-1).focus, 'first');
      await page.keyboard.press('Enter'); await record('Keyboard activation after recovery');
      assert.equal(steps.at(-1).checked, 'true');
    } else {
      assert.equal(steps.find(step => step.action === 'Reenter').focus, 'first');
      assert.equal(steps.at(-1).focus, 'last');
    }
    results.push({ kind, type, exit, steps });
  }
  assert.deepEqual(results.slice(0, 4).map(({ type, exit, steps }) => ({ type, exit, steps })), results.slice(4).map(({ type, exit, steps }) => ({ type, exit, steps })), 'YADS preserves the proven raw Radix focus boundary');
  const report = { revision: execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(), expectedEntry: 'First item', rawAndYadsMatch: true, results };
  console.log(JSON.stringify(report, null, 2));
} finally { await browser?.close(); await server?.close(); await rm(scratch, { recursive: true, force: true }); }
