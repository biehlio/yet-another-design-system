import { choosePlaygroundOption } from './helpers/playground-choice.mjs';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { registrySchema } from 'shadcn/schema';
import { chromium } from 'playwright-core';
import { serveInputArtifact } from './helpers/input-static-server.mjs';

const manifest = registrySchema.parse(JSON.parse(readFileSync('registry.json', 'utf8')));
const item = manifest.items.find(item => item.name === 'slider');
assert.ok(item);
assert.deepEqual(item.dependencies, ['@radix-ui/react-slider@^1.6.1', '@fontsource-variable/jetbrains-mono@5.3.0']);
assert.deepEqual(item.files.map(file => file.target), ['@ui/yads-slider.tsx', '@ui/slider.module.css']);
for (const file of item.files) {
  assert.equal(execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '--', file.path], { encoding: 'utf8' }).trim(), file.path);
  assert.ok(readFileSync(file.path).length);
}
assert.doesNotMatch(readFileSync(item.files[0].path, 'utf8'), /@\/|\.\.\/|clsx|tailwind/);
assert.doesNotMatch(readFileSync(item.files[1].path, 'utf8'), /@tailwind|var\(--(?!yads-slider-)/);
const server = await serveInputArtifact('out');
console.log(`Slider built documentation: ${server.url}`);
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'], reducedMotion: 'reduce' });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(server.url);
  await page.getByRole('link', { name: 'Slider', exact: true }).first().click();
  await page.waitForURL(`${server.url}/slider/`);
  await page.reload();
  await page.getByRole('heading', { level: 1, name: 'Slider' }).waitFor();
  const installation = page.locator('#slider-installation');
  const command = await installation.locator('[data-install-command]').innerText();
  assert.match(command, /^pnpm dlx shadcn@4\.23\.1 add biehlio\/yet-another-design-system\/slider#[a-f0-9]{40}$/);
  await installation.getByRole('button', { name: 'Copy command' }).click();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), command);
  for (const [name, path] of [['Storybook setup', '/README.md#storybook-reference'], ['Component source', '/src/components/ui/slider.tsx'], ['Style source', '/src/components/ui/slider.module.css']]) {
    assert.ok((await page.getByRole('link', { name, exact: true }).getAttribute('href')).endsWith(path));
  }
  for (const suffix of ['introduction', 'playground', 'installation', 'range', 'form', 'customization', 'accessibility', 'api']) {
    const section = page.locator(`#slider-${suffix}`);
    assert.equal(await section.getAttribute('tabindex'), '-1');
    assert.equal(await section.getByRole('heading').first().getByRole('link').getAttribute('href'), `#slider-${suffix}`);
  }
  for (const theme of ['Light', 'Dark']) {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.getByRole('button', { name: 'Toggle theme' }).click();
    await page.getByRole('menuitem', { name: theme, exact: true }).click();
    await page.locator(`html.${theme.toLowerCase()}`).waitFor();
    const playground = page.locator('#slider-playground');
    await playground.getByRole('button', { name: 'Reset playground' }).click();
    const volume = playground.getByRole('slider', { name: 'Volume', exact: true });
    await volume.press('ArrowRight');
    assert.equal(await volume.getAttribute('aria-valuenow'), '45');
    assert.equal(await playground.locator('output').innerText(), '45%');
    assert.equal(await volume.evaluate(el => getComputedStyle(el).outlineWidth), '2px');
    assert.equal(await volume.evaluate(el => getComputedStyle(el).backgroundColor), theme === 'Dark' ? 'rgb(32, 34, 29)' : 'rgb(247, 247, 239)');
    await choosePlaygroundOption(playground, 'Thumbs', 'range');
    const low = playground.getByRole('slider', { name: 'Minimum volume', exact: true });
    assert.equal(await low.getAttribute('aria-labelledby'), null);
    assert.equal(await playground.getByRole('slider').count(), 2);
    await low.press('ArrowRight');
    assert.equal(await playground.locator('output').innerText(), '30% – 75%');
    await choosePlaygroundOption(playground, 'Orientation', 'vertical');
    assert.equal(await low.getAttribute('aria-orientation'), 'vertical');
    await choosePlaygroundOption(playground, 'Availability', 'disabled');
    assert.equal(await low.getAttribute('tabindex'), null);
    await playground.getByRole('button', { name: 'Reset playground' }).click();
    assert.equal(await volume.getAttribute('aria-valuenow'), '40');
    const range = page.locator('#slider-range');
    const price = range.getByRole('slider', { name: 'Minimum price', exact: true });
    if (theme === 'Light') {
      assert.equal(await price.getAttribute('aria-invalid'), 'true');
      const ids = (await price.getAttribute('aria-describedby')).split(' ');
      assert.equal(ids.length, 2);
      for (const id of ids) assert.ok(await page.locator(`[id="${id}"]`).innerText());
    }
    await price.press('ArrowRight');
    assert.equal(await price.getAttribute('aria-invalid'), null);
    const form = page.locator('#slider-form');
    const preferred = form.getByRole('slider', { name: 'Preferred volume', exact: true });
    await preferred.press('ArrowRight');
    await form.getByRole('button', { name: 'Save preferences' }).click();
    assert.equal(await form.locator('form > p[role=status]').innerText(), 'Submitted locally: [["volume","35"],["fixedVolume","50"]]');
    await form.getByRole('button', { name: 'Reset form' }).click();
    assert.equal(await preferred.getAttribute('aria-valuenow'), '30');
    assert.equal(await form.locator('output').innerText(), '30%');
    for (const suffix of ['playground', 'range', 'form', 'customization']) {
      const section = page.locator(`#slider-${suffix}`);
      assert.equal(await section.getByRole('button', { name: 'Expand sample' }).getAttribute('aria-expanded'), 'false');
      await section.getByRole('button', { name: 'Copy sample' }).click();
      const source = await page.evaluate(() => navigator.clipboard.readText());
      assert.match(source, /from ['"]@\/components\/ui\/yads-slider['"]/);
      assert.match(source, /^'use client';/);
      assert.match(source, /export default function/);
      await section.getByRole('button', { name: 'Expand sample' }).click();
      await section.getByRole('button', { name: 'Collapse sample' }).click();
    }
    for (const width of [1440, 1024, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `No overflow ${theme}/${width}`);
      await page.getByRole('region', { name: 'Slider props', exact: true }).focus();
      await page.screenshot({ path: `/tmp/yads-slider-${theme}-${width}.png`, fullPage: true });
      if ([1440, 390, 320].includes(width)) await playground.screenshot({ path: `/tmp/yads-slider-playground-${theme}-${width}.png` });
      if (width === 390) {
        const nav = page.getByRole('navigation', { name: 'Page sections', exact: true });
        await nav.locator('summary').click();
        await nav.getByRole('link', { name: 'Range, help and errors', exact: true }).click();
        assert.equal(await nav.locator('details').getAttribute('open'), null);
        assert.equal(await page.evaluate(() => document.activeElement.id), 'slider-range');
        await nav.locator('summary').click(); await page.keyboard.press('Escape');
        assert.equal(await nav.locator('details').getAttribute('open'), null);
        assert.ok(await nav.locator('summary').evaluate(el => el === document.activeElement));
      }
    }
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.getByRole('navigation', { name: 'On this page', exact: true }).getByRole('link', { name: 'API reference' }).click();
    await page.waitForFunction(() => document.querySelector('nav[aria-label="On this page"] a[href="#slider-api"]').getAttribute('aria-current') === 'location');
  }
  await page.goto(`${server.url}/slider/#slider-form`);
  await page.waitForFunction(() => Math.abs(document.querySelector('#slider-form').getBoundingClientRect().top - parseFloat(getComputedStyle(document.querySelector('#slider-form')).scrollMarginTop)) < 5);
  assert.deepEqual(errors, []);
  console.log('Passed Slider registry isolation, docs discovery/pinned commands/resources/clipboard, controlled state/range/vertical, help/error associations, form/reset and both-theme desktop/mobile navigation/layout.');
} finally { await browser.close(); await server.close(); }
