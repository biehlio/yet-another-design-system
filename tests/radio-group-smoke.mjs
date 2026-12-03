import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registrySchema } from 'shadcn/schema';
import { chromium } from 'playwright-core';
import { serveInputArtifact } from './helpers/input-static-server.mjs';
import { choosePlaygroundOption } from './helpers/playground-choice.mjs';

const manifest = registrySchema.parse(JSON.parse(readFileSync('registry.json', 'utf8')));
const item = manifest.items.find(item => item.name === 'radio-group');
assert.deepEqual(item.dependencies, ['@radix-ui/react-radio-group@^1.5.1', '@fontsource-variable/jetbrains-mono@5.3.0']);
assert.doesNotMatch(readFileSync(item.files[0].path, 'utf8'), /@\/|lucide|clsx|tailwind/);
assert.doesNotMatch(readFileSync(item.files[1].path, 'utf8'), /@tailwind|var\(--(?!yads-radio-)/);
const server = await serveInputArtifact('out');
const browser = await chromium.launch({ channel: 'chrome' });
try {
  console.log(`Radio Group built docs: ${server.url}`);
  const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'], reducedMotion: 'reduce' });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(server.url);
  await page.getByRole('link', { name: 'Radio Group', exact: true }).first().click();
  await page.waitForURL(`${server.url}/radio-group/`);
  await page.reload();
  await page.getByRole('heading', { level: 1, name: 'Radio Group' }).waitFor();
  const command = await page.locator('[data-install-command]').innerText();
  assert.match(command, /^pnpm dlx shadcn@4\.23\.1 add biehlio\/yet-another-design-system\/radio-group#[a-f0-9]{40}$/);
  await page.getByRole('button', { name: 'Copy command' }).click();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), command);
  for (const [name, path] of [['Storybook setup', '/README.md#storybook-reference'], ['Component source', '/src/components/ui/radio-group.tsx'], ['Style source', '/src/components/ui/radio-group.module.css']]) {
    assert.ok((await page.getByRole('link', { name, exact: true }).getAttribute('href')).endsWith(path));
  }
  const sections = ['introduction', 'playground', 'installation', 'helper', 'form', 'customization', 'accessibility', 'api'];
  for (const section of sections) {
    const id = `radio-group-${section}`;
    assert.equal(await page.locator(`#${id}`).getAttribute('tabindex'), '-1');
    assert.equal(await page.locator(`#${id}`).getByRole('heading').first().getByRole('link').getAttribute('href'), `#${id}`);
  }
  for (const theme of ['Light', 'Dark']) {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.getByRole('button', { name: 'Toggle theme' }).click();
    await page.getByRole('menuitem', { name: theme, exact: true }).click();
    await page.locator(`html.${theme.toLowerCase()}`).waitFor();
    await page.reload();
    const playground = page.locator('#radio-group-playground');
    await playground.getByRole('button', { name: 'Reset playground' }).click();
    const group = playground.getByRole('radiogroup', { name: 'Delivery speed', exact: true });
    const express = group.getByRole('radio', { name: 'Express', exact: true });
    await playground.getByText('Express', { exact: true }).click();
    assert.equal(await express.getAttribute('aria-checked'), 'true');
    await choosePlaygroundOption(playground, 'Orientation', 'horizontal');
    assert.equal(await group.getAttribute('aria-orientation'), 'horizontal');
    assert.equal(await group.evaluate(el => getComputedStyle(el).display), 'flex');
    await choosePlaygroundOption(playground, 'Group state', 'disabled');
    assert.ok(await express.isDisabled());
    await choosePlaygroundOption(playground, 'Group state', 'invalid');
    assert.equal(await group.getAttribute('aria-invalid'), 'true');
    assert.match(await group.getAttribute('aria-describedby'), /-error/);
    assert.equal(await express.evaluate(el => getComputedStyle(el).borderTopColor), theme === 'Dark' ? 'rgb(255, 170, 163)' : 'rgb(170, 34, 34)');
    await playground.getByRole('button', { name: 'Reset playground' }).click();
    const helper = page.locator('#radio-group-helper').getByRole('radiogroup');
    assert.equal(await helper.getAttribute('aria-invalid'), 'true');
    assert.equal((await helper.getAttribute('aria-describedby')).split(' ').length, 2);
    await helper.getByRole('radio', { name: 'Express', exact: true }).click();
    assert.equal(await helper.getAttribute('aria-invalid'), null);
    const form = page.locator('#radio-group-form');
    await form.getByRole('radio', { name: 'Express', exact: true }).click();
    await form.getByRole('button', { name: 'Save delivery' }).click();
    await form.getByText('Submitted locally: express', { exact: true }).waitFor();
    await form.getByRole('button', { name: 'Reset form' }).click();
    assert.equal(await form.getByRole('radio', { name: 'Standard', exact: true }).getAttribute('aria-checked'), 'true');
    for (const section of ['playground', 'helper', 'form', 'customization']) {
      const frame = page.locator(`#radio-group-${section}`);
      assert.equal(await frame.getByRole('button', { name: 'Expand sample' }).getAttribute('aria-expanded'), 'false');
      await frame.getByRole('button', { name: 'Copy sample' }).click();
      const source = await page.evaluate(() => navigator.clipboard.readText());
      assert.match(source, /from ['"]@\/components\/ui\/yads-radio-group['"]/);
      assert.match(source, /'use client'/);
      assert.match(source, /export default function/);
      await frame.getByRole('button', { name: 'Expand sample' }).click();
      assert.equal((await frame.getByRole('region', { name: 'React sample' }).innerText()).trim(), source.trim());
      await frame.getByRole('button', { name: 'Collapse sample' }).click();
    }
    for (const width of [1440, 1024, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${theme}/${width} no overflow`);
      await page.locator('#radio-group-playground').screenshot({ path: `/tmp/yads-radio-group-playground-${theme}-${width}.png` });
      await page.getByRole('region', { name: 'Radio Group props', exact: true }).focus();
      await page.screenshot({ path: `/tmp/yads-radio-group-docs-${theme}-${width}.png`, fullPage: true });
      if (width === 390) {
        const nav = page.getByRole('navigation', { name: 'Page sections', exact: true });
        await nav.locator('summary').click();
        await nav.getByRole('link', { name: 'Helper text and errors', exact: true }).click();
        assert.equal(await nav.locator('details').getAttribute('open'), null);
        assert.equal(await page.evaluate(() => document.activeElement.id), 'radio-group-helper');
        await nav.locator('summary').click(); await page.keyboard.press('Escape');
        assert.ok(await nav.locator('summary').evaluate(el => el === document.activeElement));
      }
    }
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.getByRole('navigation', { name: 'On this page', exact: true }).getByRole('link', { name: 'API reference' }).click();
    await page.waitForFunction(() => document.querySelector('nav[aria-label="On this page"] a[href="#radio-group-api"]').getAttribute('aria-current') === 'location');
  }
  await page.goto(`${server.url}/radio-group/#radio-group-form`);
  await page.waitForFunction(() => Math.abs(document.querySelector('#radio-group-form').getBoundingClientRect().top - parseFloat(getComputedStyle(document.querySelector('#radio-group-form')).scrollMarginTop)) < 5);
  assert.deepEqual(errors, []);
  console.log('Passed Radio Group discovery, pinned installation/resources, controlled states, labels/help/errors, form/reset, complete samples, shared navigation and light/dark responsive docs.');
} finally { await browser.close(); await server.close(); }
