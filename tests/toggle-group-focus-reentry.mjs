import assert from 'node:assert/strict';
import { mkdtemp, mkdir, writeFile, symlink, rm, realpath } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { build } from 'vite';
import { chromium } from 'playwright-core';
import { serveInputArtifact } from './helpers/input-static-server.mjs';
import { assertFocus } from './helpers/toggle-group-contract.mjs';

const root = process.cwd();
const captures = '/tmp/yads-toggle-group-evidence/focus-reentry';
await mkdir(captures, { recursive: true });
const scratch = await realpath(await mkdtemp(join(tmpdir(), 'yads-toggle-group-focus-')));
let server, browser;
try {
  await symlink(join(root, 'node_modules'), join(scratch, 'node_modules'), 'dir');
  await writeFile(join(scratch, 'index.html'), '<!doctype html><html lang="en"><title>Raw Radix versus YADS focus reentry</title><style>body { margin: 0; padding: 24px; } html[data-theme="dark"] { background: #121212; color: #eeeee2; }</style><div id="root"></div><script type="module" src="/main.tsx"></script></html>');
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
  async function visibleFocus(selector, theme) {
    const indicator = await page.locator(selector).evaluate(el => {
      const style = getComputedStyle(el), rect = el.getBoundingClientRect();
      const extent = parseFloat(style.outlineWidth) + parseFloat(style.outlineOffset);
      const bounds = { left: rect.left - extent, right: rect.right + extent, top: rect.top - extent, bottom: rect.bottom + extent };
      let unclipped = bounds.left >= 0 && bounds.top >= 0 && bounds.right <= innerWidth && bounds.bottom <= innerHeight;
      for (let parent = el.parentElement; parent; parent = parent.parentElement) {
        const clip = getComputedStyle(parent), boundary = parent.getBoundingClientRect();
        if (['hidden', 'clip', 'auto', 'scroll'].includes(clip.overflowX) && (bounds.left < boundary.left || bounds.right > boundary.right)) unclipped = false;
        if (['hidden', 'clip', 'auto', 'scroll'].includes(clip.overflowY) && (bounds.top < boundary.top || bounds.bottom > boundary.bottom)) unclipped = false;
      }
      return { inlineOutline: el.style.outline, focused: el === document.activeElement, focusVisible: el.matches(':focus-visible'), width: style.outlineWidth, style: style.outlineStyle, color: style.outlineColor, offset: style.outlineOffset, unclipped };
    });
    assert.equal(indicator.focused, true);
    assert.equal(indicator.focusVisible, true);
    assert.equal(indicator.width, '2px', `${selector} keyboard focus must override Radix inline outline suppression`);
    assert.equal(indicator.style, 'solid');
    assert.equal(indicator.offset, '2px');
    assert.equal(indicator.color, theme === 'dark' ? 'rgb(255, 233, 122)' : 'rgb(18, 18, 18)');
    assert.equal(indicator.unclipped, true, `${selector} focus outline fits the viewport and clipping ancestors`);
    return indicator;
  }
  for (const theme of ['light', 'dark']) for (const width of [1440, 320]) for (const kind of ['raw', 'yads']) for (const type of ['single', 'multiple']) for (const exit of ['forward', 'backward']) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(`${server.url}/?kind=${kind}&type=${type}`);
    await page.evaluate(theme => document.documentElement.dataset.theme = theme, theme);
    const steps = [];
    let rootIndicator, recoveredIndicator;
    const record = async action => steps.push({ action, focus: await page.evaluate(() => document.activeElement.id), checked: await page.locator('#first').getAttribute(type === 'single' ? 'aria-checked' : 'aria-pressed') });
    await page.locator('#before').click();
    await page.keyboard.press('Tab'); await record('Initial Tab entry');
    assert.equal(steps.at(-1).focus, 'first');
    await page.locator('#first').click(); await record('Click already-focused First');
    await page.keyboard.press(exit === 'forward' ? 'Tab' : 'Shift+Tab'); await record(`Exit ${exit}`);
    await page.keyboard.press(exit === 'forward' ? 'Shift+Tab' : 'Tab'); await record('Reenter');
    if (kind === 'yads' && exit === 'backward') {
      rootIndicator = await visibleFocus('#group', theme);
      assert.equal(rootIndicator.inlineOutline, 'none', 'Visible Root outline overrides the upstream inline style');
      await page.screenshot({ path: `${captures}/${theme}-${type}-${width}-root.png` });
    }
    await page.keyboard.press('ArrowRight');
    if (exit === 'forward') await assertFocus(page.locator('#last'));
    else await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    await record('ArrowRight settled');
    if (exit === 'backward') {
      assert.equal(steps.find(step => step.action === 'Reenter').focus, 'group');
      assert.equal(steps.at(-1).focus, 'group');
      await page.keyboard.press('Tab'); await record('Tab recovery');
      assert.equal(steps.at(-1).focus, 'first');
      if (kind === 'yads') {
        recoveredIndicator = await visibleFocus('#first', theme);
        await page.screenshot({ path: `${captures}/${theme}-${type}-${width}-recovered.png` });
      }
      await page.keyboard.press('Enter'); await record('Keyboard activation after recovery');
      assert.equal(steps.at(-1).checked, 'true');
    } else {
      assert.equal(steps.find(step => step.action === 'Reenter').focus, 'first');
      assert.equal(steps.at(-1).focus, 'last');
    }
    results.push({ theme, width, kind, type, exit, steps, rootIndicator, recoveredIndicator });
  }
  const traces = kind => results.filter(result => result.kind === kind).map(({ theme, width, type, exit, steps }) => ({ theme, width, type, exit, steps }));
  assert.deepEqual(traces('raw'), traces('yads'), 'YADS preserves the proven raw Radix focus boundary');
  const report = { revision: execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(), expectedEntry: 'First item', rawAndYadsMatch: true, results };
  console.log(JSON.stringify(report, null, 2));
} finally { await browser?.close(); await server?.close(); await rm(scratch, { recursive: true, force: true }); }
