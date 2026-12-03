import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from 'playwright-core';
import { assertDialog } from './dialog-assertions.mjs';
import { withFreshDialogRegistry } from './helpers/fresh-dialog-registry.mjs';

const base = process.argv[2];
if (!base) throw new Error('Pass a current built showcase URL; this tests the LOCAL registry, not an unpublished GitHub revision');
let browser = await chromium.launch({ channel: 'chrome' });
try {
  const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'], reducedMotion: 'reduce' });
  const docs = await context.newPage();
  await docs.goto(new URL('/dialog/', base).href);
  const hostileTitle = 'Workspace "notes" <draft> & decisions';
  const hostileDescription = 'A literal </DialogDescription> stays text, not markup.';
  await docs.getByRole('textbox', { name: 'Title', exact: true }).fill(hostileTitle);
  await docs.getByRole('textbox', { name: 'Description', exact: true }).fill(hostileDescription);
  const sources = [];
  for (const name of ['Usage playground', 'Controlled confirmation']) {
    const section = docs.getByRole('region', { name, exact: true });
    assert.equal(await section.getByRole('button', { name: 'Expand sample' }).getAttribute('aria-expanded'), 'false');
    await section.getByRole('button', { name: 'Copy sample' }).click();
    const source = await docs.evaluate(() => navigator.clipboard.readText());
    assert.match(source, /from "@\/components\/ui\/yads-dialog"/);
    assert.match(source, /from "@\/components\/ui\/yads-button"/);
    assert.match(source, /export default function/);
    sources.push(source);
  }
  // Keep Chrome out of dependency installation and production builds.
  await browser.close();
  browser = undefined;
  await withFreshDialogRegistry(async consumer => {
    for (const [index, source] of sources.entries()) {
      await writeFile(join(consumer, 'src', `example${index}.tsx`), source);
    }
    await writeFile(join(consumer, 'src/main.tsx'), `import { useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import Information from './example0';
import Confirmation from './example1';
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogTrigger } from '@/components/ui/yads-dialog';
import './styles.css';
function Probe() {
  const content = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const [background, setBackground] = useState(0);
  const untypedProps = JSON.parse('{"asChild":true,"forceMount":true}');
  return <>
    <button type="button" onClick={() => setBackground(n => n + 1)}>Background action {background}</button>
    <Dialog defaultOpen><DialogTrigger>Reopen probe</DialogTrigger>
      <DialogContent {...untypedProps} ref={content} style={{ width: 'min(40rem, calc(100% - 2rem))', '--yads-dialog-border': '#ff0000' } as React.CSSProperties} data-probe="forwarded" onOpenAutoFocus={event => { event.preventDefault(); content.current?.focus(); }}>
        <DialogTitle ref={title}>Installed ref probe</DialogTitle><DialogDescription>Refs and native attributes reach their elements.</DialogDescription>
        <button type="button" onClick={() => { content.current!.dataset.refChecked = String(title.current?.tagName === 'H2'); }}>Check refs</button>
        {Array.from({ length: 30 }, (_, i) => <p key={i}>Long content note {i + 1}</p>)}
      </DialogContent>
    </Dialog>
  </>;
}
createRoot(document.getElementById('root')!).render(<main><div id="scope" className="light"><Information /><Confirmation /><Probe /></div></main>);
`);
  }, async url => {
    browser = await chromium.launch({ channel: 'chrome' });
    const consumerContext = await browser.newContext({ reducedMotion: 'reduce' });
    const page = await consumerContext.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(url);
    const probe = page.getByRole('dialog', { name: 'Installed ref probe' });
    await probe.waitFor();
    assert.equal(await probe.getAttribute('data-probe'), 'forwarded');
    assert.equal(await probe.evaluate(el => el.tagName), 'DIV', 'Untyped asChild cannot replace the panel or crash Slot');
    assert.equal(await probe.getAttribute('asChild'), null);
    assert.equal(await probe.getAttribute('forceMount'), null);
    assert.equal(await probe.evaluate(el => el === document.activeElement), true, 'Content ref used for initial focus');
    await probe.getByRole('button', { name: 'Check refs' }).click();
    assert.equal(await probe.getAttribute('data-ref-checked'), 'true');
    assert.equal(await probe.evaluate(el => getComputedStyle(el).borderTopColor), 'rgb(255, 0, 0)', 'Inline token override');
    assert.ok(await probe.evaluate(el => el.scrollHeight > el.clientHeight), 'Long panel scrolls internally');
    // A click above the covered background control dismisses, never activates it.
    const background = page.getByRole('button', { name: 'Background action 0', includeHidden: true });
    const box = await background.boundingBox();
    await page.mouse.click(box.x + 4, box.y + 4);
    await probe.waitFor({ state: 'detached' });
    assert.equal(await page.locator('[data-probe]').count(), 0, 'Untyped forceMount cannot keep closed content mounted');
    assert.equal(await background.count(), 1);
    await page.waitForFunction(() => document.activeElement?.textContent === 'Reopen probe');
    for (const theme of ['light', 'dark']) {
      // Theme is scoped INSIDE the app. The body portal has no themed ancestor.
      await page.locator('#scope').evaluate((el, value) => { el.className = value; }, theme);
      assert.equal(await page.locator('html').getAttribute('class'), null);
      for (const width of [1280, 390, 320]) {
        await page.setViewportSize({ width, height: 720 });
        await assertDialog(page, { theme, title: hostileTitle, description: hostileDescription });
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
        await page.getByRole('button', { name: 'About workspace' }).click();
        await page.screenshot({ path: `/tmp/yads-dialog-consumer-${theme}-${width}.png`, fullPage: true });
        await page.keyboard.press('Escape');
      }
    }
    await page.getByRole('button', { name: 'About workspace' }).click();
    await page.locator('#scope').evaluate(el => { el.className = 'light'; });
    await page.waitForFunction(() => document.querySelector('[role="dialog"]')?.getAttribute('data-yads-dialog-theme') === 'light');
    await page.keyboard.press('Escape');
    assert.deepEqual(errors, []);
  });
  console.log('Passed: actual collapsed clipboard modules, real shadcn Dialog add (no Button dependency), explicit Button add, fresh TypeScript/Vite + Next/RSC builds, unsupported-prop guards, refs/defaultOpen/native props, long content, blocked background, escaped source, local completion and scoped portal themes with consumer Tailwind utilities (no site stylesheet).');
} finally { await browser?.close(); }
