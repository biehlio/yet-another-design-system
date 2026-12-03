import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { registrySchema } from 'shadcn/schema';
import { chromium } from 'playwright-core';
import { serveInputArtifact } from './helpers/input-static-server.mjs';
import { choosePlaygroundOption } from './helpers/playground-choice.mjs';
import { focusTooltip, tooltipSurface, verifyTooltipBounds, verifyTooltipInteraction } from './helpers/tooltip-contract.mjs';

const manifest = registrySchema.parse(JSON.parse(readFileSync('registry.json', 'utf8')));
const item = manifest.items.find(item => item.name === 'tooltip');
assert.deepEqual(item.dependencies, ['@radix-ui/react-tooltip@1.4.1', '@fontsource-variable/jetbrains-mono@5.3.0']);
assert.deepEqual(item.files.map(file => file.target), ['@ui/yads-tooltip.tsx', '@ui/tooltip.module.css']);
for (const file of item.files) {
  assert.equal(execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '--', file.path], { encoding: 'utf8' }).trim(), file.path);
  assert.ok(readFileSync(file.path).length);
}
assert.doesNotMatch(readFileSync(item.files[0].path, 'utf8'), /@\/|\.\.\/|clsx|tailwind|yads-button/);
assert.doesNotMatch(readFileSync(item.files[1].path, 'utf8'), /@tailwind|var\(--(?!radix-tooltip-)/);
const site = await serveInputArtifact('out');
let browser;
console.log(`Tooltip built showcase: ${site.url}`);
try {
  browser = await chromium.launch({ channel: 'chrome' });
  const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'], reducedMotion: 'reduce' });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(site.url);
  await page.getByRole('link', { name: 'Tooltip', exact: true }).first().click();
  await page.waitForURL(`${site.url}/tooltip/`);
  await page.reload();
  const command = await page.locator('[data-install-command]').innerText();
  assert.match(command, /^pnpm dlx shadcn@4\.23\.1 add biehlio\/yet-another-design-system\/tooltip#[a-f0-9]{40}$/);
  const revision = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
  assert.equal(command, `pnpm dlx shadcn@4.23.1 add biehlio/yet-another-design-system/tooltip#${revision}`);
  await page.getByRole('button', { name: 'Copy command' }).click();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), command);
  for (const [name, path] of [['Storybook setup', '/README.md#storybook-reference'], ['Component source', '/src/components/ui/tooltip.tsx'], ['Style source', '/src/components/ui/tooltip.module.css']]) {
    assert.equal(await page.getByRole('link', { name, exact: true }).getAttribute('href'), `https://github.com/biehlio/yet-another-design-system/blob/${revision}${path}`);
  }
  const sections = ['tooltip-introduction', 'tooltip-playground', 'tooltip-installation', 'tooltip-controlled', 'tooltip-provider', 'tooltip-customization', 'tooltip-accessibility', 'tooltip-api'];
  for (const id of sections) {
    assert.equal(await page.locator(`#${id}`).getAttribute('tabindex'), '-1');
    assert.equal(await page.locator(`#${id}`).getByRole('heading').first().getByRole('link').getAttribute('href'), `#${id}`);
  }
  const playground = page.locator('#tooltip-playground');
  const trigger = playground.getByRole('button', { name: 'Save draft', exact: true });
  for (const theme of ['Light', 'Dark']) {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.getByRole('button', { name: 'Toggle theme' }).click();
    await page.getByRole('menuitem', { name: theme, exact: true }).click();
    await playground.getByRole('button', { name: 'Reset playground' }).click();
    await verifyTooltipInteraction(page, trigger, 'Keeps a local copy on this device.');
    assert.equal(await page.getByRole('button', { name: 'Save draft', exact: true }).count(), 1, 'Description is not the accessible name');
    await choosePlaygroundOption(playground, 'Hover delay', '1200');
    await page.waitForTimeout(350); // Let the automatic provider's skip window expire.
    await trigger.hover();
    await page.waitForTimeout(850);
    assert.equal(await page.getByRole('tooltip').count(), 0, '1200ms delay does not open at default 700ms');
    await page.getByRole('tooltip').waitFor();
    await page.keyboard.press('Escape');
    await choosePlaygroundOption(playground, 'Hover delay', '0');
    for (const side of ['top', 'right', 'bottom', 'left']) {
      await choosePlaygroundOption(playground, 'Side', side);
      await trigger.hover();
      await tooltipSurface(page).waitFor();
      assert.equal(await tooltipSurface(page).getAttribute('data-side'), side);
      await page.keyboard.press('Escape');
      await page.mouse.move(0, 0);
    }
    const controlled = page.locator('#tooltip-controlled');
    await controlled.scrollIntoViewIfNeeded();
    await page.waitForTimeout(100); // Finish scroll dismissal before requesting controlled open.
    await controlled.getByRole('checkbox', { name: 'Show description' }).check();
    await page.getByRole('tooltip').waitFor();
    assert.equal(await controlled.getByRole('status').filter({ hasText: 'Description' }).innerText(), 'Description open');
    await page.keyboard.press('Escape');
    assert.equal(await controlled.getByRole('checkbox').isChecked(), false);
    assert.equal(await controlled.getByRole('status').filter({ hasText: 'Description' }).innerText(), 'Description closed');
    const provider = page.locator('#tooltip-provider');
    await provider.getByRole('button', { name: 'Archive', exact: true }).hover();
    await page.getByRole('tooltip').waitFor();
    const nextTrigger = await provider.getByRole('button', { name: 'Duplicate', exact: true }).boundingBox();
    await page.mouse.move(nextTrigger.x + nextTrigger.width / 2, nextTrigger.y + nextTrigger.height / 2, { steps: 10 });
    await page.waitForTimeout(120);
    assert.equal(await page.getByRole('tooltip').innerText(), 'Creates an editable copy of this report.', 'Provider shares skip-delay');
    await page.keyboard.press('Escape');
    for (const id of ['tooltip-playground', 'tooltip-controlled', 'tooltip-provider', 'tooltip-customization']) {
      const section = page.locator(`#${id}`);
      assert.equal(await section.getByRole('button', { name: 'Expand sample' }).getAttribute('aria-expanded'), 'false');
      await section.getByRole('button', { name: 'Copy sample' }).click();
      const source = await page.evaluate(() => navigator.clipboard.readText());
      assert.match(source, /from "@\/components\/ui\/yads-tooltip"/);
      assert.match(source, /export default function/);
      assert.ok(source.startsWith("'use client';"));
      await section.getByRole('button', { name: 'Expand sample' }).click();
      await section.getByRole('button', { name: 'Collapse sample' }).click();
    }
    for (const width of [1440, 1024, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${theme}/${width} fits`);
      await focusTooltip(page, trigger);
      await page.getByRole('tooltip').waitFor();
      await verifyTooltipBounds(page, width);
      assert.equal(await tooltipSurface(page).evaluate(el => getComputedStyle(el).backgroundColor), theme === 'Dark' ? 'rgb(32, 34, 29)' : 'rgb(247, 247, 239)');
      await page.screenshot({ path: `/tmp/yads-tooltip-${theme}-${width}.png`, fullPage: true });
      await page.keyboard.press('Escape');
      await page.getByRole('region', { name: 'Tooltip props', exact: true }).focus();
      assert.ok(await page.getByRole('region', { name: 'Tooltip props', exact: true }).evaluate(el => el === document.activeElement));
      if (width === 390) {
        const nav = page.getByRole('navigation', { name: 'Page sections', exact: true });
        await nav.locator('summary').click();
        await nav.getByRole('link', { name: 'Controlled description', exact: true }).click();
        assert.equal(await page.evaluate(() => document.activeElement.id), 'tooltip-controlled');
        assert.equal(await nav.locator('details').getAttribute('open'), null);
        await nav.locator('summary').click();
        await page.keyboard.press('Escape');
        assert.equal(await nav.locator('details').getAttribute('open'), null);
        assert.ok(await nav.locator('summary').evaluate(el => el === document.activeElement));
      }
    }
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.getByRole('navigation', { name: 'On this page', exact: true }).getByRole('link', { name: 'API reference' }).click();
    await page.waitForFunction(() => document.querySelector('nav[aria-label="On this page"] a[href="#tooltip-api"]').getAttribute('aria-current') === 'location');
  }
  await page.goto(`${site.url}/tooltip/#tooltip-controlled`);
  await page.waitForFunction(() => Math.abs(document.querySelector('#tooltip-controlled').getBoundingClientRect().top - parseFloat(getComputedStyle(document.querySelector('#tooltip-controlled')).scrollMarginTop)) < 5);
  const touch = await browser.newContext({ hasTouch: true, viewport: { width: 320, height: 900 } });
  const touchPage = await touch.newPage();
  await touchPage.goto(`${site.url}/tooltip/`);
  await touchPage.getByRole('button', { name: 'Save draft', exact: true }).tap();
  await touchPage.waitForTimeout(900);
  assert.equal(await touchPage.getByRole('tooltip').count(), 0, 'Touch tap is not a supported hover description');
  await touch.close();
  const motion = await browser.newContext({ reducedMotion: 'no-preference' });
  const motionPage = await motion.newPage();
  await motionPage.goto(`${site.url}/tooltip/`);
  await motionPage.getByRole('button', { name: 'Save draft', exact: true }).hover();
  await tooltipSurface(motionPage).waitFor();
  assert.notEqual(await tooltipSurface(motionPage).evaluate(el => getComputedStyle(el).animationName), 'none');
  await motionPage.waitForTimeout(150);
  assert.equal(await tooltipSurface(motionPage).evaluate(el => getComputedStyle(el).opacity), '1');
  await motion.close();
  assert.deepEqual(errors, []);
  console.log('Passed Tooltip isolated manifest, discovery/resources/pinned clipboard, all source frames, hover delay/keyboard/description/Escape/blur/click/pointer transit, controlled/provider timing, four sides, touch limitation, navigation/fragments/API and reduced-motion light/dark 1440/1024/768/390/320 layouts.');
} finally { await browser?.close(); await site.close(); }
