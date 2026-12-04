import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { registrySchema } from 'shadcn/schema';
import { chromium } from 'playwright-core';
import { serveInputArtifact } from './helpers/input-static-server.mjs';
import { choosePlaygroundOption } from './helpers/playground-choice.mjs';
import { verifySeparator, verifyComposition } from './helpers/separator-contract.mjs';

const item = registrySchema.parse(JSON.parse(readFileSync('registry.json', 'utf8'))).items.find(item => item.name === 'separator');
assert.deepEqual(item.dependencies, ['@radix-ui/react-separator@1.2.0']);
assert.deepEqual(item.files.map(file => file.target), ['@ui/yads-separator.tsx', '@ui/separator.module.css']);
assert.ok(!item.registryDependencies?.length);
for (const file of item.files) {
  assert.equal(execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '--', file.path], { encoding: 'utf8' }).trim(), file.path);
  assert.ok(readFileSync(file.path).length);
}
assert.doesNotMatch(readFileSync(item.files[0].path, 'utf8'), /@\/|\.\.\/|clsx|tailwind/);
assert.doesNotMatch(readFileSync(item.files[1].path, 'utf8'), /@tailwind|var\(--(?!yads-separator-)/);
const site = await serveInputArtifact('out');
let browser;
console.log(`Separator built showcase: ${site.url}`);
try {
  browser = await chromium.launch({ channel: 'chrome' });
  const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'], reducedMotion: 'reduce' });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(site.url);
  await page.getByRole('link', { name: 'Separator', exact: true }).first().click();
  await page.waitForURL(`${site.url}/separator/`);
  await page.reload();
  const revision = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
  const command = `pnpm dlx shadcn@4.23.1 add biehlio/yet-another-design-system/separator#${revision}`;
  assert.equal(await page.locator('[data-install-command]').innerText(), command);
  await page.getByRole('button', { name: 'Copy command' }).click();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), command);
  for (const [name, path] of [['Storybook setup', '/README.md#storybook-reference'], ['Component source', '/src/components/ui/separator.tsx'], ['Style source', '/src/components/ui/separator.module.css']]) {
    assert.equal(await page.getByRole('link', { name, exact: true }).getAttribute('href'), `https://github.com/biehlio/yet-another-design-system/blob/${revision}${path}`);
  }
  assert.equal(await page.getByRole('link', { name: 'shadcn reference' }).getAttribute('href'), 'https://ui.shadcn.com/docs/components/separator');
  const sections = ['introduction', 'playground', 'installation', 'composition', 'customization', 'accessibility', 'api'];
  for (const suffix of sections) {
    const section = page.locator(`#separator-${suffix}`);
    assert.equal(await section.getAttribute('tabindex'), '-1');
    assert.equal(await section.getByRole('heading').first().getByRole('link').getAttribute('href'), `#separator-${suffix}`);
  }
  const playground = page.locator('#separator-playground');
  for (const theme of ['Light', 'Dark']) {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.getByRole('button', { name: 'Toggle theme' }).click();
    await page.getByRole('menuitem', { name: theme, exact: true }).click();
    await page.locator(`html.${theme.toLowerCase()}`).waitFor();
    await playground.getByRole('button', { name: 'Reset playground' }).click();
    for (const orientation of ['horizontal', 'vertical']) for (const meaning of ['decorative', 'semantic']) {
      await choosePlaygroundOption(playground, 'Orientation', orientation);
      await choosePlaygroundOption(playground, 'Meaning', meaning);
      await verifySeparator(playground.getByRole('region', { name: 'Live preview', exact: true }).locator('[data-orientation]'), { orientation, decorative: meaning === 'decorative', theme: theme.toLowerCase(), ...(orientation === 'vertical' ? { height: 96 } : {}) });
      await playground.getByRole('button', { name: 'Copy sample' }).click();
      const source = await page.evaluate(() => navigator.clipboard.readText());
      assert.ok(source.includes(`orientation="${orientation}" decorative={${meaning === 'decorative'}}`));
    }
    await playground.getByRole('button', { name: 'Reset playground' }).click();
    await verifySeparator(playground.locator('[data-orientation]'), { theme: theme.toLowerCase() });
    for (const suffix of ['playground', 'composition', 'customization']) {
      const section = page.locator(`#separator-${suffix}`);
      assert.equal(await section.getByRole('button', { name: 'Expand sample' }).getAttribute('aria-expanded'), 'false');
      await section.getByRole('button', { name: 'Copy sample' }).click();
      const source = await page.evaluate(() => navigator.clipboard.readText());
      assert.match(source, /from "@\/components\/ui\/yads-separator"/);
      assert.match(source, /export default function/);
      assert.ok(source.startsWith("'use client';"));
      await section.getByRole('button', { name: 'Expand sample' }).click();
      await section.getByRole('button', { name: 'Collapse sample' }).click();
    }
    const custom = page.locator('#separator-customization [data-orientation]');
    await verifySeparator(custom, { decorative: false, height: 3, theme: theme.toLowerCase() });
    for (const width of [1440, 1024, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      await verifyComposition(page.locator('#separator-composition'), theme.toLowerCase());
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${theme}/${width} fits`);
      await page.screenshot({ path: `/tmp/yads-separator-${theme}-${width}.png`, fullPage: true });
      await page.getByRole('region', { name: 'Separator props', exact: true }).focus();
      assert.ok(await page.getByRole('region', { name: 'Separator props', exact: true }).evaluate(el => el === document.activeElement));
      if (width === 390) {
        const nav = page.getByRole('navigation', { name: 'Page sections', exact: true });
        await nav.locator('summary').click();
        await nav.getByRole('link', { name: 'Horizontal and vertical composition', exact: true }).click();
        assert.equal(await page.evaluate(() => document.activeElement.id), 'separator-composition');
        assert.equal(await nav.locator('details').getAttribute('open'), null);
        await nav.locator('summary').click();
        await page.keyboard.press('Escape');
        assert.equal(await nav.locator('details').getAttribute('open'), null);
        assert.ok(await nav.locator('summary').evaluate(el => el === document.activeElement));
      }
    }
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.getByRole('navigation', { name: 'On this page', exact: true }).getByRole('link', { name: 'API reference' }).click();
    await page.waitForFunction(() => document.querySelector('nav[aria-label="On this page"] a[href="#separator-api"]').getAttribute('aria-current') === 'location');
  }
  await page.goto(`${site.url}/separator/#separator-composition`);
  await page.waitForFunction(() => Math.abs(document.querySelector('#separator-composition').getBoundingClientRect().top - parseFloat(getComputedStyle(document.querySelector('#separator-composition')).scrollMarginTop)) < 5);
  assert.deepEqual(errors, []);
  console.log('Passed Separator isolated registry/discovery, pinned command/resources/clipboard, four orientation/meaning states, decorative/semantic role/orientation/dimensions, customization, navigation/fragments/API and light/dark 1440/1024/768/390/320px layouts.');
} finally { await browser?.close(); await site.close(); }
