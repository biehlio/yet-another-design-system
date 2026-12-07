import assert from 'node:assert/strict';
import { mkdirSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { registrySchema } from 'shadcn/schema';
import { chromium } from 'playwright-core';
import { serveInputArtifact } from './helpers/input-static-server.mjs';
import { choosePlaygroundOption } from './helpers/playground-choice.mjs';
import { assertRatio, verifyContent, verifyComposition } from './helpers/aspect-ratio-contract.mjs';

mkdirSync('/tmp/yads-aspect-ratio-evidence', { recursive: true });
const item = registrySchema.parse(JSON.parse(readFileSync('registry.json', 'utf8'))).items.find(item => item.name === 'aspect-ratio');
assert.deepEqual(item.dependencies, ['@radix-ui/react-aspect-ratio@1.2.1']);
assert.deepEqual(item.files.map(file => file.target), ['@ui/yads-aspect-ratio.tsx']);
assert.ok(!item.registryDependencies?.length);
const source = readFileSync(item.files[0].path, 'utf8');
assert.doesNotMatch(source, /@\/|\.css|fontsource|tailwind|clsx|next\//);
assert.equal(execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '--', item.files[0].path], { encoding: 'utf8' }).trim(), item.files[0].path);
const site = await serveInputArtifact('out');
let browser;
console.log(`Aspect Ratio showcase: ${site.url}`);
try {
  browser = await chromium.launch({ channel: 'chrome' });
  const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'], reducedMotion: 'reduce' });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(site.url);
  await page.getByRole('link', { name: 'Aspect Ratio', exact: true }).first().click();
  await page.waitForURL(`${site.url}/aspect-ratio/`);
  await page.locator('#aspect-ratio-title').waitFor();
  await page.waitForLoadState('networkidle');
  await page.reload();
  const revision = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
  const command = `pnpm dlx shadcn@4.23.1 add biehlio/yet-another-design-system/aspect-ratio#${revision}`;
  assert.equal(await page.locator('[data-install-command]').innerText(), command);
  await page.getByRole('button', { name: 'Copy command' }).click();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), command);
  for (const [name, path] of [['Storybook setup', '/README.md#storybook-reference'], ['Component source', '/src/components/ui/aspect-ratio.tsx']]) assert.equal(await page.getByRole('link', { name, exact: true }).getAttribute('href'), `https://github.com/biehlio/yet-another-design-system/blob/${revision}${path}`);
  assert.equal(await page.getByRole('link', { name: 'shadcn reference' }).getAttribute('href'), 'https://ui.shadcn.com/docs/components/aspect-ratio');
  const suffixes = ['introduction', 'playground', 'installation', 'media', 'content', 'customization', 'accessibility', 'api'];
  for (const suffix of suffixes) {
    const section = page.locator(`#aspect-ratio-${suffix}`);
    assert.equal(await section.getAttribute('tabindex'), '-1');
    assert.equal(await section.getByRole('heading').first().getByRole('link').getAttribute('href'), `#aspect-ratio-${suffix}`);
  }
  const playground = page.locator('#aspect-ratio-playground');
  const frame = playground.locator('[data-ratio-preview]');
  for (const theme of ['Light', 'Dark']) {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.getByRole('button', { name: 'Toggle theme' }).click();
    await page.getByRole('menuitem', { name: theme, exact: true }).click();
    await page.locator(`html.${theme.toLowerCase()}`).waitFor();
    await playground.getByRole('button', { name: 'Reset playground' }).click();
    for (const width of [1440, 1024, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      for (const [preset, ratio] of [['square', 1], ['wide', 16 / 9], ['portrait', 3 / 4], ['custom', 1.4]]) {
        await choosePlaygroundOption(playground, 'Ratio', preset);
        await assertRatio(frame, ratio);
      }
      const input = playground.getByRole('spinbutton', { name: 'Custom ratio (width / height)' });
      await input.fill('1.25'); await assertRatio(frame, 1.25);
      for (const invalid of ['0', '-2', '']) {
        await input.fill(invalid); assert.equal(await input.getAttribute('aria-invalid'), 'true'); await assertRatio(frame, 1.25);
      }
      await input.fill('1.4');
      await choosePlaygroundOption(playground, 'Parent width', 'compact');
      const compact = await assertRatio(frame, 1.4);
      assert.ok(compact.width <= 240.1);
      await choosePlaygroundOption(playground, 'Parent width', 'full');
      const full = await assertRatio(frame, 1.4);
      if (width >= 1024) assert.ok(full.width > compact.width, 'Parent width changes frame dimensions');
      for (const fit of ['cover', 'contain']) {
        await choosePlaygroundOption(playground, 'Media fit', fit);
        const img = frame.getByRole('img');
        assert.equal(await img.evaluate(el => getComputedStyle(el).objectFit), fit);
        assert.ok(await img.evaluate(el => el.complete && el.naturalWidth === 480));
      }
      await assertRatio(page.locator('[data-default-preview]'), 1);
      assert.equal(await page.locator('[data-default-preview] img').getAttribute('alt'), '');
      assert.ok((await frame.getByRole('img').getAttribute('alt')).length > 20);
      await verifyContent(page.locator('#aspect-ratio-content'));
      await verifyComposition(page.locator('#aspect-ratio-customization'));
      for (const preview of await page.getByRole('region', { name: 'Live preview', exact: true }).all()) assert.ok(await preview.evaluate(el => el.scrollWidth <= el.clientWidth && el.scrollHeight <= el.clientHeight), `${theme}/${width} preview fits`);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${theme}/${width} page fits`);
      await playground.getByRole('button', { name: 'Reset playground' }).click();
      await assertRatio(frame, 16 / 9);
      await page.evaluate(() => { window.scrollTo(0, 0); return new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))); });
      await page.screenshot({ path: `/tmp/yads-aspect-ratio-evidence/docs-${theme}-${width}.png`, fullPage: true });
      const api = page.getByRole('region', { name: 'Aspect Ratio props', exact: true });
      await api.focus(); assert.ok(await api.evaluate(el => el === document.activeElement));
      if (width === 390) {
        const nav = page.getByRole('navigation', { name: 'Page sections', exact: true });
        await nav.locator('summary').click();
        await nav.getByRole('link', { name: 'Customization and composition', exact: true }).click();
        assert.equal(await page.evaluate(() => document.activeElement.id), 'aspect-ratio-customization');
        assert.equal(await nav.locator('details').getAttribute('open'), null);
        await nav.locator('summary').click(); await page.keyboard.press('Escape');
        assert.equal(await nav.locator('details').getAttribute('open'), null);
        assert.ok(await nav.locator('summary').evaluate(el => el === document.activeElement));
      }
    }
    for (const suffix of ['playground', 'media', 'content', 'customization']) {
      const section = page.locator(`#aspect-ratio-${suffix}`);
      assert.equal(await section.getByRole('button', { name: 'Expand sample' }).getAttribute('aria-expanded'), 'false');
      await section.getByRole('button', { name: 'Copy sample' }).click();
      const code = await page.evaluate(() => navigator.clipboard.readText());
      assert.match(code, /from "@\/components\/ui\/yads-aspect-ratio"/); assert.match(code, /export default function/);
      assert.ok(code.startsWith("'use client';")); assert.doesNotMatch(code, /@tailwind|from ['"]next|https?:\/\/.*\.png/);
      await section.getByRole('button', { name: 'Expand sample' }).click(); await section.getByRole('button', { name: 'Collapse sample' }).click();
    }
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.getByRole('navigation', { name: 'On this page', exact: true }).getByRole('link', { name: 'API reference' }).click();
    await page.waitForFunction(() => document.querySelector('nav[aria-label="On this page"] a[href="#aspect-ratio-api"]').getAttribute('aria-current') === 'location');
  }
  await page.goto(`${site.url}/aspect-ratio/#aspect-ratio-customization`);
  await page.waitForFunction(() => Math.abs(document.querySelector('#aspect-ratio-customization').getBoundingClientRect().top - parseFloat(getComputedStyle(document.querySelector('#aspect-ratio-customization')).scrollMarginTop)) < 5);
  assert.deepEqual(errors, []);
  console.log('Passed isolated one-file registry, discovery/pins/clipboard, ratio dimensions/default/dynamic/custom validation/parent resize/media fit/alt, native child interactions and unclipped focus, API/navigation/fragments and light/dark 1440/1024/768/390/320 layouts.');
} finally { await browser?.close(); await site.close(); }
