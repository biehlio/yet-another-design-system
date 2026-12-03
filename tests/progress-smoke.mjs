import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { registrySchema } from 'shadcn/schema';
import { chromium } from 'playwright-core';
import { serveInputArtifact } from './helpers/input-static-server.mjs';
import { choosePlaygroundOption } from './helpers/playground-choice.mjs';
import { verifyProgress, verifyProgressTheme } from './helpers/progress-contract.mjs';

const item = registrySchema.parse(JSON.parse(readFileSync('registry.json', 'utf8'))).items.find(item => item.name === 'progress');
assert.deepEqual(item.dependencies, ['@radix-ui/react-progress@1.2.1', '@fontsource-variable/jetbrains-mono@5.3.0']);
assert.deepEqual(item.files.map(file => file.target), ['@ui/yads-progress.tsx', '@ui/progress.module.css']);
assert.ok(!item.registryDependencies?.length);
for (const file of item.files) {
  assert.equal(execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '--', file.path], { encoding: 'utf8' }).trim(), file.path);
  assert.ok(readFileSync(file.path).length);
}
assert.doesNotMatch(readFileSync(item.files[0].path, 'utf8'), /@\/|\.\.\/|clsx|tailwind/);
assert.doesNotMatch(readFileSync(item.files[1].path, 'utf8'), /@tailwind|var\(--(?!yads-progress-)/);
const site = await serveInputArtifact('out');
let browser;
console.log(`Progress built showcase: ${site.url}`);
try {
  browser = await chromium.launch({ channel: 'chrome' });
  const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'], reducedMotion: 'reduce' });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(site.url);
  await page.getByRole('link', { name: 'Progress', exact: true }).first().click();
  await page.waitForURL(`${site.url}/progress/`);
  await page.reload();
  const revision = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
  const command = `pnpm dlx shadcn@4.23.1 add biehlio/yet-another-design-system/progress#${revision}`;
  assert.equal(await page.locator('[data-install-command]').innerText(), command);
  await page.getByRole('button', { name: 'Copy command' }).click();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), command);
  for (const [name, path] of [['Storybook setup', '/README.md#storybook-reference'], ['Component source', '/src/components/ui/progress.tsx'], ['Style source', '/src/components/ui/progress.module.css']]) {
    assert.equal(await page.getByRole('link', { name, exact: true }).getAttribute('href'), `https://github.com/biehlio/yet-another-design-system/blob/${revision}${path}`);
  }
  assert.equal(await page.getByRole('link', { name: 'shadcn reference' }).getAttribute('href'), 'https://ui.shadcn.com/docs/components/progress');
  const sections = ['introduction', 'playground', 'installation', 'values', 'indeterminate', 'customization', 'accessibility', 'api'];
  for (const suffix of sections) {
    const section = page.locator(`#progress-${suffix}`);
    assert.equal(await section.getAttribute('tabindex'), '-1');
    assert.equal(await section.getByRole('heading').first().getByRole('link').getAttribute('href'), `#progress-${suffix}`);
  }
  const playground = page.locator('#progress-playground');
  const bar = playground.getByRole('progressbar', { name: 'Review completion' });
  for (const theme of ['Light', 'Dark']) {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.getByRole('button', { name: 'Toggle theme' }).click();
    await page.getByRole('menuitem', { name: theme, exact: true }).click();
    await playground.getByRole('button', { name: 'Reset playground' }).click();
    await verifyProgress(bar, 40);
    await verifyProgressTheme(bar, theme.toLowerCase());
    await playground.getByRole('button', { name: 'Advance example' }).click();
    await verifyProgress(bar, 50);
    for (const maximum of ['8', '100']) {
      await choosePlaygroundOption(playground, 'Maximum', maximum);
      for (const [state, value] of [['zero', 0], ['partial', Number(maximum) * .4], ['complete', Number(maximum)], ['indeterminate', null]]) {
        await choosePlaygroundOption(playground, 'Value', state);
        await verifyProgress(bar, value, Number(maximum));
        await playground.getByRole('button', { name: 'Copy sample' }).click();
        const source = await page.evaluate(() => navigator.clipboard.readText());
        assert.match(source, /useState<number \| null>/);
        assert.ok(source.includes(`(${value === null ? 'null' : value})`));
      }
    }
    await playground.getByRole('button', { name: 'Advance example' }).click();
    await verifyProgress(bar, 0);
    for (const [index, value] of [0, 3, 8].entries()) await verifyProgress(page.locator('#progress-values').getByRole('progressbar').nth(index), value, 8, `${value} of 8 chapters`);
    const unknown = page.locator('#progress-indeterminate').getByRole('progressbar');
    await verifyProgress(unknown, null);
    assert.equal(await unknown.getAttribute('aria-describedby'), await page.locator('#progress-indeterminate').getByText('Example of an unknown amount of work; no task is running.').getAttribute('id'));
    assert.equal(await unknown.locator(':scope > div').evaluate(el => getComputedStyle(el).animationName), 'none');
    assert.equal(await bar.locator(':scope > div').evaluate(el => getComputedStyle(el).transitionDuration), '0s');
    const custom = page.locator('#progress-customization').getByRole('progressbar');
    assert.equal(await custom.evaluate(el => getComputedStyle(el).height), '14px');
    for (const suffix of ['playground', 'values', 'indeterminate', 'customization']) {
      const section = page.locator(`#progress-${suffix}`);
      assert.equal(await section.getByRole('button', { name: 'Expand sample' }).getAttribute('aria-expanded'), 'false');
      await section.getByRole('button', { name: 'Copy sample' }).click();
      const source = await page.evaluate(() => navigator.clipboard.readText());
      assert.match(source, /from "@\/components\/ui\/yads-progress"/);
      assert.match(source, /export default function/);
      assert.ok(source.startsWith("'use client';"));
      await section.getByRole('button', { name: 'Expand sample' }).click();
      await section.getByRole('button', { name: 'Collapse sample' }).click();
    }
    for (const width of [1440, 1024, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${theme}/${width} fits`);
      await page.screenshot({ path: `/tmp/yads-progress-${theme}-${width}.png`, fullPage: true });
      await page.getByRole('region', { name: 'Progress props', exact: true }).focus();
      assert.ok(await page.getByRole('region', { name: 'Progress props', exact: true }).evaluate(el => el === document.activeElement));
      if (width === 390) {
        const nav = page.getByRole('navigation', { name: 'Page sections', exact: true });
        await nav.locator('summary').click();
        await nav.getByRole('link', { name: 'Values and maximum', exact: true }).click();
        assert.equal(await page.evaluate(() => document.activeElement.id), 'progress-values');
        assert.equal(await nav.locator('details').getAttribute('open'), null);
        await nav.locator('summary').click();
        await page.keyboard.press('Escape');
        assert.equal(await nav.locator('details').getAttribute('open'), null);
        assert.ok(await nav.locator('summary').evaluate(el => el === document.activeElement));
      }
    }
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.getByRole('navigation', { name: 'On this page', exact: true }).getByRole('link', { name: 'API reference' }).click();
    await page.waitForFunction(() => document.querySelector('nav[aria-label="On this page"] a[href="#progress-api"]').getAttribute('aria-current') === 'location');
  }
  await page.goto(`${site.url}/progress/#progress-values`);
  await page.waitForFunction(() => Math.abs(document.querySelector('#progress-values').getBoundingClientRect().top - parseFloat(getComputedStyle(document.querySelector('#progress-values')).scrollMarginTop)) < 5);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const moving = page.locator('#progress-indeterminate').getByRole('progressbar').locator(':scope > div');
  assert.notEqual(await moving.evaluate(el => getComputedStyle(el).animationName), 'none');
  assert.equal(await moving.evaluate(el => getComputedStyle(el).transitionDuration), '0.2s');
  const start = await moving.evaluate(el => getComputedStyle(el).transform);
  await page.waitForTimeout(150);
  assert.notEqual(await moving.evaluate(el => getComputedStyle(el).transform), start);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  assert.equal(await moving.evaluate(el => getComputedStyle(el).animationName), 'none');
  assert.deepEqual(errors, []);
  console.log('Passed Progress isolated registry, discovery, pinned install/resources/clipboard modules, all playground states/maxima, value/ARIA/fill semantics, customization, navigation/fragments/API, motion and light/dark 1440/1024/768/390/320px layouts.');
} finally { await browser?.close(); await site.close(); }
