import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { registrySchema } from 'shadcn/schema';
import { chromium } from 'playwright-core';
import { serveInputArtifact } from './helpers/input-static-server.mjs';
import { choosePlaygroundOption } from './helpers/playground-choice.mjs';
import { verifyDimensionsInteraction, verifyPopoverBounds } from './helpers/popover-contract.mjs';

const manifest = registrySchema.parse(JSON.parse(readFileSync('registry.json', 'utf8')));
const item = manifest.items.find(item => item.name === 'popover');
assert.deepEqual(item.dependencies, ['@radix-ui/react-popover@1.3.1', '@fontsource-variable/jetbrains-mono@5.3.0']);
assert.deepEqual(item.files.map(file => file.target), ['@ui/yads-popover.tsx', '@ui/popover.module.css']);
for (const file of item.files) {
  assert.equal(execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '--', file.path], { encoding: 'utf8' }).trim(), file.path);
  assert.ok(readFileSync(file.path).length);
}
assert.doesNotMatch(readFileSync(item.files[0].path, 'utf8'), /@\/|\.\.\/|clsx|tailwind|yads-button/);
assert.doesNotMatch(readFileSync(item.files[1].path, 'utf8'), /@tailwind|var\(--(?!radix-popover-)/);
const site = await serveInputArtifact('out');
let browser;
console.log(`Popover built showcase: ${site.url}`);
try {
  browser = await chromium.launch({ channel: 'chrome' });
  const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'], reducedMotion: 'reduce' });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(site.url);
  await page.getByRole('link', { name: 'Popover', exact: true }).first().click();
  await page.waitForURL(`${site.url}/popover/`);
  await page.reload();
  const revision = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
  const command = await page.locator('[data-install-command]').innerText();
  assert.equal(command, `pnpm dlx shadcn@4.23.1 add biehlio/yet-another-design-system/popover#${revision}`);
  await page.getByRole('button', { name: 'Copy command' }).click();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), command);
  for (const [name, path] of [['Storybook setup', '/README.md#storybook-reference'], ['Component source', '/src/components/ui/popover.tsx'], ['Style source', '/src/components/ui/popover.module.css']]) {
    assert.equal(await page.getByRole('link', { name, exact: true }).getAttribute('href'), `https://github.com/biehlio/yet-another-design-system/blob/${revision}${path}`);
  }
  for (const id of ['introduction', 'playground', 'installation', 'controlled', 'customization', 'accessibility', 'api']) {
    const section = page.locator(`#popover-${id}`);
    assert.equal(await section.getAttribute('tabindex'), '-1');
    assert.equal(await section.getByRole('heading').first().getByRole('link').getAttribute('href'), `#popover-${id}`);
  }
  const playground = page.locator('#popover-playground');
  const trigger = playground.getByRole('button', { name: 'Edit dimensions', exact: true, includeHidden: true });
  for (const theme of ['Light', 'Dark']) {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.getByRole('button', { name: 'Toggle theme' }).click();
    await page.getByRole('menuitem', { name: theme, exact: true }).click();
    await playground.getByRole('button', { name: 'Reset playground' }).click();
    await verifyDimensionsInteraction(page, trigger);
    await choosePlaygroundOption(playground, 'Mode', 'modal');
    await verifyDimensionsInteraction(page, trigger, true);
    await choosePlaygroundOption(playground, 'Mode', 'nonmodal');
    for (const side of ['top', 'right', 'bottom', 'left']) {
      await choosePlaygroundOption(playground, 'Side', side);
      await trigger.click();
      await page.getByRole('dialog').waitFor();
      await verifyPopoverBounds(page, 1440);
      assert.ok(['top', 'right', 'bottom', 'left'].includes(await page.getByRole('dialog').getAttribute('data-side')));
      await page.keyboard.press('Escape');
      await page.waitForFunction(el => el === document.activeElement, await trigger.elementHandle());
    }
    const controlled = page.locator('#popover-controlled');
    const rename = controlled.getByRole('button', { name: 'Rename draft' });
    await rename.click();
    const name = page.getByRole('textbox', { name: 'Name (required)' });
    await name.fill('Local draft');
    await name.press('Enter');
    await page.getByRole('dialog').waitFor({ state: 'detached' });
    assert.equal(await controlled.getByRole('status').filter({ hasText: 'Closed:' }).innerText(), 'Closed: Local draft');
    await page.waitForFunction(el => el === document.activeElement, await rename.elementHandle());
    await rename.click();
    await page.getByRole('button', { name: 'Cancel', exact: true }).click();
    await page.getByRole('dialog').waitFor({ state: 'detached' });
    await page.waitForFunction(el => el === document.activeElement, await rename.elementHandle());
    for (const id of ['popover-playground', 'popover-controlled', 'popover-customization']) {
      const section = page.locator(`#${id}`);
      assert.equal(await section.getByRole('button', { name: 'Expand sample' }).getAttribute('aria-expanded'), 'false');
      await section.getByRole('button', { name: 'Copy sample' }).click();
      const source = await page.evaluate(() => navigator.clipboard.readText());
      assert.match(source, /from "@\/components\/ui\/yads-popover"/);
      assert.match(source, /export default function/);
      assert.ok(source.startsWith("'use client';"));
      await section.getByRole('button', { name: 'Expand sample' }).click();
      await section.getByRole('button', { name: 'Collapse sample' }).click();
    }
    for (const width of [1440, 1024, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${theme}/${width} fits`);
      await trigger.click();
      await verifyPopoverBounds(page, width);
      assert.equal(await page.getByRole('dialog').evaluate(el => getComputedStyle(el).backgroundColor), theme === 'Dark' ? 'rgb(32, 34, 29)' : 'rgb(247, 247, 239)');
      assert.equal(await page.getByRole('textbox', { name: 'Width', exact: true }).evaluate(el => getComputedStyle(el).backgroundColor), theme === 'Dark' ? 'rgb(32, 34, 29)' : 'rgb(247, 247, 239)');
      await page.screenshot({ path: `/tmp/yads-popover-${theme}-${width}.png`, fullPage: true });
      await page.keyboard.press('Escape');
      await page.waitForFunction(el => el === document.activeElement, await trigger.elementHandle());
      await page.getByRole('region', { name: 'Popover props', exact: true }).focus();
      assert.ok(await page.getByRole('region', { name: 'Popover props', exact: true }).evaluate(el => el === document.activeElement));
      if (width === 390) {
        const nav = page.getByRole('navigation', { name: 'Page sections', exact: true });
        await nav.locator('summary').click();
        await nav.getByRole('link', { name: 'Controlled editing', exact: true }).click();
        assert.equal(await page.evaluate(() => document.activeElement.id), 'popover-controlled');
        assert.equal(await nav.locator('details').getAttribute('open'), null);
        await nav.locator('summary').click();
        await page.keyboard.press('Escape');
        await page.waitForFunction(el => el === document.activeElement, await nav.locator('summary').elementHandle());
        assert.equal(await nav.locator('details').getAttribute('open'), null);
      }
    }
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.getByRole('navigation', { name: 'On this page', exact: true }).getByRole('link', { name: 'API reference' }).click();
    await page.waitForFunction(() => document.querySelector('nav[aria-label="On this page"] a[href="#popover-api"]').getAttribute('aria-current') === 'location');
  }
  await page.goto(`${site.url}/popover/#popover-controlled`);
  await page.waitForFunction(() => Math.abs(document.querySelector('#popover-controlled').getBoundingClientRect().top - parseFloat(getComputedStyle(document.querySelector('#popover-controlled')).scrollMarginTop)) < 5);
  const touch = await browser.newContext({ hasTouch: true, viewport: { width: 320, height: 900 } });
  const touchPage = await touch.newPage();
  await touchPage.goto(`${site.url}/popover/`);
  await touchPage.getByRole('button', { name: 'Edit dimensions', exact: true }).tap();
  await touchPage.getByRole('dialog').waitFor();
  await touch.close();
  const motion = await browser.newContext({ reducedMotion: 'no-preference' });
  const motionPage = await motion.newPage();
  await motionPage.goto(`${site.url}/popover/`);
  await motionPage.getByRole('button', { name: 'Edit dimensions', exact: true }).click();
  assert.notEqual(await motionPage.getByRole('dialog').evaluate(el => getComputedStyle(el).animationName), 'none');
  await motion.close();
  assert.deepEqual(errors, []);
  console.log('Passed isolated manifest, discovery/pinned resources/install clipboard, complete source frames, interactive keyboard/focus/return/Escape/outside/modal trap, controlled local form, four preferred sides, touch activation, navigation/fragments/API, reduced-motion and light/dark 1440/1024/768/390/320 layouts.');
} finally { await browser?.close(); await site.close(); }
