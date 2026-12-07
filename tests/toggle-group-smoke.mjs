import { choosePlaygroundOption } from './helpers/playground-choice.mjs';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { registrySchema } from 'shadcn/schema';
import { chromium } from 'playwright-core';
import { serveInputArtifact } from './helpers/input-static-server.mjs';
import { verifySingle, verifyMultiple, verifyNavigation, verifyExamples } from './helpers/toggle-group-contract.mjs';

const item = registrySchema.parse(JSON.parse(readFileSync('registry.json', 'utf8'))).items.find(item => item.name === 'toggle-group');
assert.deepEqual(item.dependencies, ['@radix-ui/react-toggle-group@1.2.2', '@fontsource-variable/jetbrains-mono@5.3.0']);
assert.deepEqual(item.files.map(file => file.target), ['@ui/yads-toggle-group.tsx', '@ui/toggle-group.module.css']);
assert.ok(!item.registryDependencies?.length);
for (const file of item.files) {
  assert.equal(execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '--', file.path], { encoding: 'utf8' }).trim(), file.path);
  assert.ok(readFileSync(file.path).length);
}
assert.doesNotMatch(readFileSync(item.files[0].path, 'utf8'), /@\/|\.\.\/|clsx|tailwind/);
assert.doesNotMatch(readFileSync(item.files[1].path, 'utf8'), /@tailwind|var\(--(?!yads-toggle-group-)/);
const site = await serveInputArtifact('out');
let browser;
console.log(`Toggle Group built showcase: ${site.url}`);
try {
  browser = await chromium.launch({ channel: 'chrome' });
  const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'], reducedMotion: 'reduce' });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(site.url);
  await page.getByRole('link', { name: 'Toggle Group', exact: true }).first().click();
  await page.waitForURL(`${site.url}/toggle-group/`);
  await page.locator('#toggle-group-title').waitFor();
  await page.waitForLoadState('networkidle');
  await page.reload();
  const revision = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
  const command = `pnpm dlx shadcn@4.23.1 add biehlio/yet-another-design-system/toggle-group#${revision}`;
  assert.equal(await page.locator('[data-install-command]').innerText(), command);
  await page.getByRole('button', { name: 'Copy command' }).click();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), command);
  for (const [name, path] of [['Storybook setup', '/README.md#storybook-reference'], ['Component source', '/src/components/ui/toggle-group.tsx'], ['Style source', '/src/components/ui/toggle-group.module.css']]) {
    assert.equal(await page.getByRole('link', { name, exact: true }).getAttribute('href'), `https://github.com/biehlio/yet-another-design-system/blob/${revision}${path}`);
  }
  assert.equal(await page.getByRole('link', { name: 'shadcn reference' }).getAttribute('href'), 'https://ui.shadcn.com/docs/components/toggle-group');
  const sections = ['introduction', 'playground', 'installation', 'uncontrolled', 'customization', 'accessibility', 'api'];
  for (const suffix of sections) {
    const section = page.locator(`#toggle-group-${suffix}`);
    assert.equal(await section.getAttribute('tabindex'), '-1');
    assert.equal(await section.getByRole('heading').first().getByRole('link').getAttribute('href'), `#toggle-group-${suffix}`);
  }
  const playground = page.locator('#toggle-group-playground');
  for (const theme of ['Light', 'Dark']) {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.getByRole('button', { name: 'Toggle theme' }).click();
    await page.getByRole('menuitem', { name: theme, exact: true }).click();
    await page.locator(`html.${theme.toLowerCase()}`).waitFor();
    await playground.getByRole('button', { name: 'Reset playground' }).click();
    const single = playground.getByRole('radiogroup', { name: 'Preview layers' });
    await verifySingle(single);
    await verifyNavigation(single);
    await choosePlaygroundOption(playground, 'Availability', 'disabled');
    assert.ok(await single.getByRole('radio', { name: 'Notes' }).isDisabled());
    assert.equal(await single.getByRole('radio', { name: 'Notes' }).getAttribute('aria-checked'), 'true');
    await playground.getByRole('button', { name: 'Reset playground' }).click();
    for (const orientation of ['horizontal', 'vertical']) for (const dir of ['ltr', 'rtl']) {
      await choosePlaygroundOption(playground, 'Orientation', orientation);
      await choosePlaygroundOption(playground, 'Direction', dir);
      await verifyNavigation(single, { vertical: orientation === 'vertical', rtl: dir === 'rtl' });
    }
    await playground.getByRole('button', { name: 'Reset playground' }).click();
    await choosePlaygroundOption(playground, 'Selection', 'multiple');
    await verifyMultiple(playground.getByRole('toolbar', { name: 'Preview layers' }));
    await playground.getByRole('button', { name: 'Reset playground' }).click();
    const trigger = single.getByRole('radio', { name: 'Notes', exact: true });
    await verifyExamples(page.locator('#toggle-group-uncontrolled'), page.locator('#toggle-group-customization'));
    for (const suffix of ['playground', 'uncontrolled', 'customization']) {
      const section = page.locator(`#toggle-group-${suffix}`);
      assert.equal(await section.getByRole('button', { name: 'Expand sample' }).getAttribute('aria-expanded'), 'false');
      await section.getByRole('button', { name: 'Copy sample' }).click();
      const source = await page.evaluate(() => navigator.clipboard.readText());
      assert.match(source, /from "@\/components\/ui\/yads-toggle-group"/);
      assert.match(source, /export default function/);
      assert.ok(source.startsWith("'use client';"));
      assert.doesNotMatch(source, /@tailwind|className="(?:flex|grid|gap-|space-)/);
      await section.getByRole('button', { name: 'Expand sample' }).click();
      await section.getByRole('button', { name: 'Collapse sample' }).click();
    }
    for (const width of [1440, 1024, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      await verifyNavigation(single);
      for (const preview of await page.getByRole('region', { name: 'Live preview', exact: true }).all()) {
        assert.ok(await preview.evaluate(el => el.scrollWidth <= el.clientWidth), `${theme}/${width} live preview fits without clipping`);
      }
      assert.equal(await trigger.evaluate(el => getComputedStyle(el).animationName), 'none');
      assert.equal(await trigger.evaluate(el => getComputedStyle(el).transitionDuration), '0s');
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${theme}/${width} fits`);
      await page.screenshot({ path: `/tmp/yads-toggle-group-evidence/docs-${theme}-${width}.png`, fullPage: true });
      await page.getByRole('region', { name: 'Toggle Group Root props', exact: true }).focus();
      assert.ok(await page.getByRole('region', { name: 'Toggle Group Root props', exact: true }).evaluate(el => el === document.activeElement));
      if (width === 390) {
        const nav = page.getByRole('navigation', { name: 'Page sections', exact: true });
        await nav.locator('summary').click();
        await nav.getByRole('link', { name: 'Customization and composition', exact: true }).click();
        assert.equal(await page.evaluate(() => document.activeElement.id), 'toggle-group-customization');
        assert.equal(await nav.locator('details').getAttribute('open'), null);
        await nav.locator('summary').click();
        await page.keyboard.press('Escape');
        assert.equal(await nav.locator('details').getAttribute('open'), null);
        assert.ok(await nav.locator('summary').evaluate(el => el === document.activeElement));
      }
    }
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.getByRole('navigation', { name: 'On this page', exact: true }).getByRole('link', { name: 'API reference' }).click();
    await page.waitForFunction(() => document.querySelector('nav[aria-label="On this page"] a[href="#toggle-group-api"]').getAttribute('aria-current') === 'location');
  }
  await page.goto(`${site.url}/toggle-group/#toggle-group-customization`);
  await page.waitForFunction(() => Math.abs(document.querySelector('#toggle-group-customization').getBoundingClientRect().top - parseFloat(getComputedStyle(document.querySelector('#toggle-group-customization')).scrollMarginTop)) < 5);
  assert.deepEqual(errors, []);
  console.log('Passed Toggle Group isolated registry/discovery, pinned command/resources/clipboard, controlled/uncontrolled/disabled/Enter/Space/aria-pressed/focus/reduced motion, customization, navigation/fragments/API and light/dark 1440/1024/768/390/320px layouts.');
} finally { await browser?.close(); await site.close(); }
