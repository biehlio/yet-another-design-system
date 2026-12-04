import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { registrySchema } from 'shadcn/schema';
import { chromium } from 'playwright-core';
import { serveInputArtifact } from './helpers/input-static-server.mjs';
import { choosePlaygroundOption } from './helpers/playground-choice.mjs';
import { verifyAvatar, verifyAvatarLifecycle, verifyAvatarDelay } from './helpers/avatar-contract.mjs';

const item = registrySchema.parse(JSON.parse(readFileSync('registry.json', 'utf8'))).items.find(item => item.name === 'avatar');
assert.deepEqual(item.dependencies, ['@radix-ui/react-avatar@1.3.1', '@fontsource-variable/jetbrains-mono@5.3.0']);
assert.deepEqual(item.files.map(file => file.target), ['@ui/yads-avatar.tsx', '@ui/avatar.module.css']);
assert.ok(!item.registryDependencies?.length);
for (const file of item.files) {
  assert.equal(execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '--', file.path], { encoding: 'utf8' }).trim(), file.path);
  assert.ok(readFileSync(file.path).length);
}
assert.doesNotMatch(readFileSync(item.files[0].path, 'utf8'), /@\/|\.\.\/|clsx|tailwind/);
assert.doesNotMatch(readFileSync(item.files[1].path, 'utf8'), /@tailwind|var\(--(?!yads-avatar-)/);
const site = await serveInputArtifact('out');
let browser;
console.log(`Avatar built showcase: ${site.url}`);
try {
  browser = await chromium.launch({ channel: 'chrome' });
  const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'], reducedMotion: 'reduce' });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(site.url);
  await page.getByRole('link', { name: 'Avatar', exact: true }).first().click();
  await page.waitForURL(`${site.url}/avatar/`);
  await page.reload();
  const revision = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
  const command = `pnpm dlx shadcn@4.23.1 add biehlio/yet-another-design-system/avatar#${revision}`;
  assert.equal(await page.locator('[data-install-command]').innerText(), command);
  await page.getByRole('button', { name: 'Copy command' }).click();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), command);
  for (const [name, path] of [['Storybook setup', '/README.md#storybook-reference'], ['Component source', '/src/components/ui/avatar.tsx'], ['Style source', '/src/components/ui/avatar.module.css']]) {
    assert.equal(await page.getByRole('link', { name, exact: true }).getAttribute('href'), `https://github.com/biehlio/yet-another-design-system/blob/${revision}${path}`);
  }
  assert.equal(await page.getByRole('link', { name: 'shadcn reference' }).getAttribute('href'), 'https://ui.shadcn.com/docs/components/avatar');
  const sections = ['introduction', 'playground', 'installation', 'composition', 'customization', 'accessibility', 'api'];
  for (const suffix of sections) {
    const section = page.locator(`#avatar-${suffix}`);
    assert.equal(await section.getAttribute('tabindex'), '-1');
    assert.equal(await section.getByRole('heading').first().getByRole('link').getAttribute('href'), `#avatar-${suffix}`);
  }
  const playground = page.locator('#avatar-playground');
  for (const theme of ['Light', 'Dark']) {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.getByRole('button', { name: 'Toggle theme' }).click();
    await page.getByRole('menuitem', { name: theme, exact: true }).click();
    await page.locator(`html.${theme.toLowerCase()}`).waitFor();
    await playground.getByRole('button', { name: 'Reset playground' }).click();
    for (const width of [1440, 320]) {
      await page.setViewportSize({ width, height: 900 });
      await choosePlaygroundOption(playground, 'Fallback delay', '0');
      const prefix = `/tmp/yads-avatar-lifecycle-${theme}-${width}`;
      await verifyAvatarLifecycle(playground, page, prefix);
      await choosePlaygroundOption(playground, 'Fallback delay', '600');
      await verifyAvatarDelay(playground, page, prefix);
    }
    await choosePlaygroundOption(playground, 'Identity', 'decorative');
    assert.equal(await playground.getByRole('img').count(), 0);
    await playground.getByRole('button', { name: 'Copy sample' }).click();
    assert.match(await page.evaluate(() => navigator.clipboard.readText()), /aria-hidden="true"/);
    await playground.getByRole('button', { name: 'Reset playground' }).click();
    await playground.locator('[data-image-status]').filter({ hasText: 'loaded' }).waitFor();
    await verifyAvatar(playground.locator('[data-avatar-preview]'), { theme: theme.toLowerCase() });
    assert.equal(await playground.getByRole('img', { name: 'Alex Morgan', exact: true }).count(), 1);
    const composition = page.locator('#avatar-composition');
    assert.equal(await composition.getByRole('img').count(), 0);
    assert.equal(await composition.locator('img').getAttribute('alt'), '');
    for (const suffix of ['playground', 'composition', 'customization']) {
      const section = page.locator(`#avatar-${suffix}`);
      assert.equal(await section.getByRole('button', { name: 'Expand sample' }).getAttribute('aria-expanded'), 'false');
      await section.getByRole('button', { name: 'Copy sample' }).click();
      const source = await page.evaluate(() => navigator.clipboard.readText());
      assert.match(source, /from "@\/components\/ui\/yads-avatar"/);
      assert.match(source, /export default function/);
      assert.ok(source.startsWith("'use client';"));
      await section.getByRole('button', { name: 'Expand sample' }).click();
      await section.getByRole('button', { name: 'Collapse sample' }).click();
    }
    await verifyAvatar(page.locator('#avatar-customization .contributorAvatar'), { size: 72, theme: theme.toLowerCase() });
    assert.equal(await page.locator('#avatar-customization img').evaluate(el => getComputedStyle(el).objectPosition), '50% 0%');
    for (const width of [1440, 1024, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${theme}/${width} fits`);
      await page.screenshot({ path: `/tmp/yads-avatar-${theme}-${width}.png`, fullPage: true });
      await page.getByRole('region', { name: 'Avatar props', exact: true }).focus();
      assert.ok(await page.getByRole('region', { name: 'Avatar props', exact: true }).evaluate(el => el === document.activeElement));
      if (width === 390) {
        const nav = page.getByRole('navigation', { name: 'Page sections', exact: true });
        await nav.locator('summary').click();
        await nav.getByRole('link', { name: 'Identity beside text', exact: true }).click();
        assert.equal(await page.evaluate(() => document.activeElement.id), 'avatar-composition');
        assert.equal(await nav.locator('details').getAttribute('open'), null);
        await nav.locator('summary').click();
        await page.keyboard.press('Escape');
        assert.equal(await nav.locator('details').getAttribute('open'), null);
        assert.ok(await nav.locator('summary').evaluate(el => el === document.activeElement));
      }
    }
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.getByRole('navigation', { name: 'On this page', exact: true }).getByRole('link', { name: 'API reference' }).click();
    await page.waitForFunction(() => document.querySelector('nav[aria-label="On this page"] a[href="#avatar-api"]').getAttribute('aria-current') === 'location');
  }
  await page.goto(`${site.url}/avatar/#avatar-composition`);
  await page.waitForFunction(() => Math.abs(document.querySelector('#avatar-composition').getBoundingClientRect().top - parseFloat(getComputedStyle(document.querySelector('#avatar-composition')).scrollMarginTop)) < 5);
  assert.deepEqual(errors, []);
  console.log('Passed Avatar registry closure, discovery, pinned install/resources/clipboard, success/loading/error/source recovery/stale cancellation/delay, meaningful/decorative names, cropping/sizing, navigation/API and light/dark 1440/1024/768/390/320px layouts.');
} finally { await browser?.close(); await site.close(); }
