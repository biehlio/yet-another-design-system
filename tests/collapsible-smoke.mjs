import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { registrySchema } from 'shadcn/schema';
import { chromium } from 'playwright-core';
import { serveInputArtifact } from './helpers/input-static-server.mjs';
import { choosePlaygroundOption } from './helpers/playground-choice.mjs';
import { verifyRepositories, verifyExamples } from './helpers/collapsible-contract.mjs';

const item = registrySchema.parse(JSON.parse(readFileSync('registry.json', 'utf8'))).items.find(item => item.name === 'collapsible');
assert.deepEqual(item.dependencies, ['@radix-ui/react-collapsible@1.2.1', '@fontsource-variable/jetbrains-mono@5.3.0']);
assert.deepEqual(item.files.map(file => file.target), ['@ui/yads-collapsible.tsx', '@ui/collapsible.module.css']);
assert.ok(!item.registryDependencies?.length);
for (const file of item.files) {
  assert.equal(execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '--', file.path], { encoding: 'utf8' }).trim(), file.path);
  assert.ok(readFileSync(file.path).length);
}
assert.doesNotMatch(readFileSync(item.files[0].path, 'utf8'), /@\/|\.\.\/|clsx|tailwind/);
assert.doesNotMatch(readFileSync(item.files[1].path, 'utf8'), /@tailwind|var\(--(?!yads-collapsible-)/);
const site = await serveInputArtifact('out');
let browser;
console.log(`Collapsible built showcase: ${site.url}`);
try {
  browser = await chromium.launch({ channel: 'chrome' });
  const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'], reducedMotion: 'reduce' });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(site.url);
  await page.getByRole('link', { name: 'Collapsible', exact: true }).first().click();
  await page.waitForURL(`${site.url}/collapsible/`);
  await page.reload();
  const revision = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
  const command = `pnpm dlx shadcn@4.23.1 add biehlio/yet-another-design-system/collapsible#${revision}`;
  assert.equal(await page.locator('[data-install-command]').innerText(), command);
  await page.getByRole('button', { name: 'Copy command' }).click();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), command);
  for (const [name, path] of [['Storybook setup', '/README.md#storybook-reference'], ['Component source', '/src/components/ui/collapsible.tsx'], ['Style source', '/src/components/ui/collapsible.module.css']]) {
    assert.equal(await page.getByRole('link', { name, exact: true }).getAttribute('href'), `https://github.com/biehlio/yet-another-design-system/blob/${revision}${path}`);
  }
  assert.equal(await page.getByRole('link', { name: 'shadcn reference' }).getAttribute('href'), 'https://ui.shadcn.com/docs/components/collapsible');
  const sections = ['introduction', 'playground', 'installation', 'uncontrolled', 'mounting', 'customization', 'accessibility', 'api'];
  for (const suffix of sections) {
    const section = page.locator(`#collapsible-${suffix}`);
    assert.equal(await section.getAttribute('tabindex'), '-1');
    assert.equal(await section.getByRole('heading').first().getByRole('link').getAttribute('href'), `#collapsible-${suffix}`);
  }
  const playground = page.locator('#collapsible-playground');
  for (const theme of ['Light', 'Dark']) {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.getByRole('button', { name: 'Toggle theme' }).click();
    await page.getByRole('menuitem', { name: theme, exact: true }).click();
    await page.locator(`html.${theme.toLowerCase()}`).waitFor();
    await playground.getByRole('button', { name: 'Reset playground' }).click();
    await verifyRepositories(playground);
    const trigger = playground.getByRole('button', { name: 'Toggle repositories', exact: true });
    await trigger.click();
    await choosePlaygroundOption(playground, 'Availability', 'disabled');
    assert.ok(await trigger.isDisabled());
    assert.equal(await trigger.getAttribute('aria-expanded'), 'true', 'Disabling preserves open state');
    await choosePlaygroundOption(playground, 'Availability', 'enabled');
    await choosePlaygroundOption(playground, 'Mounting', 'retained');
    await trigger.click();
    const content = playground.locator('div[id][data-state]');
    assert.equal(await content.locator('a').count(), 2, 'forceMount retains children');
    assert.equal(await playground.getByRole('link', { name: 'radix-ui/primitives' }).count(), 0);
    await playground.getByRole('button', { name: 'Reset playground' }).click();
    await verifyExamples(page.locator('#collapsible-uncontrolled'), page.locator('#collapsible-mounting'), page.locator('#collapsible-customization'));
    for (const suffix of ['playground', 'uncontrolled', 'mounting', 'customization']) {
      const section = page.locator(`#collapsible-${suffix}`);
      assert.equal(await section.getByRole('button', { name: 'Expand sample' }).getAttribute('aria-expanded'), 'false');
      await section.getByRole('button', { name: 'Copy sample' }).click();
      const source = await page.evaluate(() => navigator.clipboard.readText());
      assert.match(source, /from "@\/components\/ui\/yads-collapsible"/);
      assert.match(source, /export default function/);
      assert.ok(source.startsWith("'use client';"));
      assert.doesNotMatch(source, /@tailwind|className="(?:flex|grid|gap-|space-)/);
      await section.getByRole('button', { name: 'Expand sample' }).click();
      await section.getByRole('button', { name: 'Collapse sample' }).click();
    }
    for (const width of [1440, 1024, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      assert.equal(await trigger.evaluate(el => getComputedStyle(el).animationName), 'none');
      assert.equal(await trigger.evaluate(el => getComputedStyle(el).transitionDuration), '0s');
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${theme}/${width} fits`);
      await page.screenshot({ path: `/tmp/yads-collapsible-${theme}-${width}.png`, fullPage: true });
      await page.getByRole('region', { name: 'Collapsible props', exact: true }).focus();
      assert.ok(await page.getByRole('region', { name: 'Collapsible props', exact: true }).evaluate(el => el === document.activeElement));
      if (width === 390) {
        const nav = page.getByRole('navigation', { name: 'Page sections', exact: true });
        await nav.locator('summary').click();
        await nav.getByRole('link', { name: 'Mounting and retained drafts', exact: true }).click();
        assert.equal(await page.evaluate(() => document.activeElement.id), 'collapsible-mounting');
        assert.equal(await nav.locator('details').getAttribute('open'), null);
        await nav.locator('summary').click();
        await page.keyboard.press('Escape');
        assert.equal(await nav.locator('details').getAttribute('open'), null);
        assert.ok(await nav.locator('summary').evaluate(el => el === document.activeElement));
      }
    }
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.getByRole('navigation', { name: 'On this page', exact: true }).getByRole('link', { name: 'API reference' }).click();
    await page.waitForFunction(() => document.querySelector('nav[aria-label="On this page"] a[href="#collapsible-api"]').getAttribute('aria-current') === 'location');
  }
  await page.goto(`${site.url}/collapsible/#collapsible-mounting`);
  await page.waitForFunction(() => Math.abs(document.querySelector('#collapsible-mounting').getBoundingClientRect().top - parseFloat(getComputedStyle(document.querySelector('#collapsible-mounting')).scrollMarginTop)) < 5);
  assert.deepEqual(errors, []);
  console.log('Passed Collapsible isolated registry/discovery, pinned command/resources/clipboard, controlled/uncontrolled/disabled/Enter/Space/associations/mounting/focus/reduced motion, customization, navigation/fragments/API and light/dark 1440/1024/768/390/320px layouts.');
} finally { await browser?.close(); await site.close(); }
