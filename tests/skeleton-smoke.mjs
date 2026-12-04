import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { registrySchema } from 'shadcn/schema';
import { chromium } from 'playwright-core';
import { serveInputArtifact } from './helpers/input-static-server.mjs';
import { choosePlaygroundOption } from './helpers/playground-choice.mjs';
import { verifySkeleton, verifyLoadingExample } from './helpers/skeleton-contract.mjs';

const item = registrySchema.parse(JSON.parse(readFileSync('registry.json', 'utf8'))).items.find(item => item.name === 'skeleton');
assert.deepEqual(item.dependencies, []);
assert.deepEqual(item.files.map(file => file.target), ['@ui/yads-skeleton.tsx', '@ui/skeleton.module.css']);
assert.ok(!item.registryDependencies?.length);
for (const file of item.files) {
  assert.equal(execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '--', file.path], { encoding: 'utf8' }).trim(), file.path);
  assert.ok(readFileSync(file.path).length);
}
assert.doesNotMatch(readFileSync(item.files[0].path, 'utf8'), /@\/|\.\.\/|clsx|tailwind/);
assert.doesNotMatch(readFileSync(item.files[1].path, 'utf8'), /@tailwind|var\(--(?!yads-skeleton-)/);
const site = await serveInputArtifact('out');
let browser;
console.log(`Skeleton built showcase: ${site.url}`);
try {
  browser = await chromium.launch({ channel: 'chrome' });
  const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'], reducedMotion: 'reduce' });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(site.url);
  await page.getByRole('link', { name: 'Skeleton', exact: true }).first().click();
  await page.waitForURL(`${site.url}/skeleton/`);
  await page.reload();
  const revision = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
  const command = `pnpm dlx shadcn@4.23.1 add biehlio/yet-another-design-system/skeleton#${revision}`;
  assert.equal(await page.locator('[data-install-command]').innerText(), command);
  await page.getByRole('button', { name: 'Copy command' }).click();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), command);
  for (const [name, path] of [['Storybook setup', '/README.md#storybook-reference'], ['Component source', '/src/components/ui/skeleton.tsx'], ['Style source', '/src/components/ui/skeleton.module.css']]) {
    assert.equal(await page.getByRole('link', { name, exact: true }).getAttribute('href'), `https://github.com/biehlio/yet-another-design-system/blob/${revision}${path}`);
  }
  assert.equal(await page.getByRole('link', { name: 'shadcn reference' }).getAttribute('href'), 'https://ui.shadcn.com/docs/components/skeleton');
  const sections = ['introduction', 'playground', 'installation', 'composition', 'customization', 'accessibility', 'api'];
  for (const suffix of sections) {
    const section = page.locator(`#skeleton-${suffix}`);
    assert.equal(await section.getAttribute('tabindex'), '-1');
    assert.equal(await section.getByRole('heading').first().getByRole('link').getAttribute('href'), `#skeleton-${suffix}`);
  }
  const playground = page.locator('#skeleton-playground');
  for (const theme of ['Light', 'Dark']) {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.getByRole('button', { name: 'Toggle theme' }).click();
    await page.getByRole('menuitem', { name: theme, exact: true }).click();
    await page.locator(`html.${theme.toLowerCase()}`).waitFor();
    await playground.getByRole('button', { name: 'Reset playground' }).click();
    const shapes = playground.locator('[aria-hidden="true"][inert]');
    await verifySkeleton(shapes.nth(0), { width: 48, height: 48, theme: theme.toLowerCase() });
    await verifySkeleton(shapes.nth(1), { width: 250, height: 16, theme: theme.toLowerCase() });
    await verifySkeleton(shapes.nth(2), { width: 200, height: 16, theme: theme.toLowerCase() });
    await verifyLoadingExample(playground, page);
    for (const state of ['ready', 'loading']) {
      await choosePlaygroundOption(playground, 'Preview state', state);
      assert.equal(await playground.getByRole('region', { name: 'Contributor profile' }).getAttribute('aria-busy'), String(state === 'loading'));
      await playground.getByRole('button', { name: 'Copy sample' }).click();
      const source = await page.evaluate(() => navigator.clipboard.readText());
      assert.ok(source.includes(`useState(${state === 'loading'})`));
    }
    for (const suffix of ['playground', 'composition', 'customization']) {
      const section = page.locator(`#skeleton-${suffix}`);
      assert.equal(await section.getByRole('button', { name: 'Expand sample' }).getAttribute('aria-expanded'), 'false');
      await section.getByRole('button', { name: 'Copy sample' }).click();
      const source = await page.evaluate(() => navigator.clipboard.readText());
      assert.match(source, /from "@\/components\/ui\/yads-skeleton"/);
      assert.match(source, /export default function/);
      assert.ok(source.startsWith("'use client';"));
      await section.getByRole('button', { name: 'Expand sample' }).click();
      await section.getByRole('button', { name: 'Collapse sample' }).click();
    }
    const custom = page.locator('#skeleton-customization [inert]').first();
    assert.equal(await custom.evaluate(el => getComputedStyle(el).height), '128px');
    assert.equal(await custom.evaluate(el => getComputedStyle(el).animationName), 'none');
    for (const width of [1440, 1024, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${theme}/${width} fits`);
      await page.screenshot({ path: `/tmp/yads-skeleton-${theme}-${width}.png`, fullPage: true });
      await page.getByRole('region', { name: 'Skeleton props', exact: true }).focus();
      assert.ok(await page.getByRole('region', { name: 'Skeleton props', exact: true }).evaluate(el => el === document.activeElement));
      if (width === 390) {
        const nav = page.getByRole('navigation', { name: 'Page sections', exact: true });
        await nav.locator('summary').click();
        await nav.getByRole('link', { name: 'Composed placeholders', exact: true }).click();
        assert.equal(await page.evaluate(() => document.activeElement.id), 'skeleton-composition');
        assert.equal(await nav.locator('details').getAttribute('open'), null);
        await nav.locator('summary').click();
        await page.keyboard.press('Escape');
        assert.equal(await nav.locator('details').getAttribute('open'), null);
        assert.ok(await nav.locator('summary').evaluate(el => el === document.activeElement));
      }
    }
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.getByRole('navigation', { name: 'On this page', exact: true }).getByRole('link', { name: 'API reference' }).click();
    await page.waitForFunction(() => document.querySelector('nav[aria-label="On this page"] a[href="#skeleton-api"]').getAttribute('aria-current') === 'location');
  }
  await page.goto(`${site.url}/skeleton/#skeleton-composition`);
  await page.waitForFunction(() => Math.abs(document.querySelector('#skeleton-composition').getBoundingClientRect().top - parseFloat(getComputedStyle(document.querySelector('#skeleton-composition')).scrollMarginTop)) < 5);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const moving = page.locator('#skeleton-composition [inert]').first();
  await verifySkeleton(moving, { reduced: false });
  const start = await moving.evaluate(el => getComputedStyle(el).opacity);
  await page.waitForTimeout(200);
  assert.notEqual(await moving.evaluate(el => getComputedStyle(el).opacity), start);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await verifySkeleton(moving);
  assert.deepEqual(errors, []);
  console.log('Passed Skeleton isolated registry, discovery, pinned install/resources/clipboard, composed sizing, loading replacement/region/status/decorative semantics, customization, navigation/fragments/API, reduced motion and light/dark 1440/1024/768/390/320px layouts.');
} finally { await browser?.close(); await site.close(); }
