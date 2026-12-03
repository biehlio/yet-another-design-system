import { choosePlaygroundOption } from './helpers/playground-choice.mjs';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { registrySchema } from 'shadcn/schema';
import { chromium } from 'playwright-core';
import { serveInputArtifact } from './helpers/input-static-server.mjs';

const item = registrySchema.parse(JSON.parse(readFileSync('registry.json', 'utf8'))).items.find(item => item.name === 'input-group');
assert.ok(item);
assert.deepEqual(item.dependencies, ['@fontsource-variable/jetbrains-mono@5.3.0']);
assert.equal(item.files.length, 6);
for (const file of item.files) {
  assert.equal(execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '--', file.path], { encoding: 'utf8' }).trim(), file.path);
  const source = readFileSync(file.path, 'utf8');
  assert.doesNotMatch(source, /@tailwind|@\/|clsx|radix|var\(--(?!yads-)/);
  for (const match of source.matchAll(/from ['"]\.\/([^'"]+)['"]/g)) {
    const target = `@ui/${match[1]}${match[1].endsWith('.css') ? '' : '.tsx'}`;
    assert.ok(item.files.some(file => file.target === target), `Dependency closure contains ${target}`);
  }
}
const server = await serveInputArtifact('out');
console.log(`Input Group docs: ${server.url}`);
let browser;
try {
  browser = await chromium.launch({ channel: 'chrome' });
  const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'], reducedMotion: 'reduce' });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(server.url);
  await page.getByRole('link', { name: 'Input Group', exact: true }).first().click();
  await page.waitForURL(`${server.url}/input-group/`);
  await page.reload();
  await page.getByRole('heading', { level: 1, name: 'Input Group' }).waitFor();
  const command = await page.locator('[data-install-command]').innerText();
  assert.match(command, /^pnpm dlx shadcn@4\.23\.1 add biehlio\/yet-another-design-system\/input-group#[a-f0-9]{40}$/);
  assert.ok(command.endsWith(execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim()));
  await page.getByRole('button', { name: 'Copy command' }).click();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), command);
  for (const [name, path] of [['Storybook setup', '/README.md#storybook-reference'], ['Component source', '/src/components/ui/input-group.tsx'], ['Style source', '/src/components/ui/input-group.module.css']]) {
    assert.ok((await page.getByRole('link', { name, exact: true }).getAttribute('href')).endsWith(path));
  }
  for (const name of ['introduction', 'playground', 'installation', 'prefix', 'form', 'customization', 'accessibility', 'api']) {
    const id = `input-group-${name}`;
    assert.equal(await page.locator(`#${id}`).getAttribute('tabindex'), '-1');
    assert.equal(await page.locator(`#${id}`).getByRole('heading').first().getByRole('link').getAttribute('href'), `#${id}`);
  }
  for (const theme of ['Light', 'Dark']) {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.getByRole('button', { name: 'Toggle theme' }).click();
    await page.getByRole('menuitem', { name: theme, exact: true }).click();
    await page.locator(`html.${theme.toLowerCase()}`).waitFor();
    const playground = page.locator('#input-group-playground');
    const input = playground.getByRole('textbox', { name: 'Search components' });
    const group = playground.getByRole('group');
    await playground.getByRole('button', { name: 'Reset playground' }).click();
    await playground.locator('label[for]').click();
    assert.ok(await input.evaluate(el => el === document.activeElement));
    await input.press('Tab');
    assert.ok(await playground.getByRole('button', { name: 'Clear search' }).evaluate(el => el === document.activeElement));
    await page.keyboard.press('Shift+Tab');
    assert.equal(await group.evaluate(el => getComputedStyle(el).outlineWidth), '2px');
    assert.equal(await group.evaluate(el => getComputedStyle(el).backgroundColor), theme === 'Dark' ? 'rgb(32, 34, 29)' : 'rgb(247, 247, 239)');
    await input.fill('Input');
    await playground.getByRole('button', { name: 'Clear search' }).click();
    assert.equal(await input.inputValue(), '');
    assert.ok(await input.evaluate(el => el === document.activeElement));
    await input.fill('retained');
    for (const state of ['disabled', 'readOnly', 'invalid']) {
      await choosePlaygroundOption(playground, 'Field state', state);
      if (state === 'disabled') {
        assert.ok(await input.isDisabled());
        assert.ok(await playground.getByRole('button', { name: 'Clear search' }).isDisabled());
      } else if (state === 'readOnly') {
        await input.focus();
        await page.keyboard.type('ignored');
        assert.equal(await input.inputValue(), 'retained');
        assert.equal(await group.evaluate(el => getComputedStyle(el).borderTopStyle), 'dashed');
      } else {
        assert.equal(await input.getAttribute('aria-invalid'), 'true');
        assert.match(await input.getAttribute('aria-describedby'), /-error$/);
        assert.equal(await group.evaluate(el => getComputedStyle(el).borderTopColor), theme === 'Dark' ? 'rgb(255, 170, 163)' : 'rgb(170, 34, 34)');
      }
    }
    await playground.getByRole('button', { name: 'Reset playground' }).click();
    const form = page.locator('#input-group-form form');
    const textarea = form.getByRole('textbox');
    await textarea.fill('');
    await form.getByRole('button', { name: 'Send message' }).click();
    assert.equal(await form.getByRole('status').innerText(), '');
    assert.equal(await textarea.evaluate(el => el.validity.valid), false);
    await textarea.fill('Hello');
    await textarea.press('End');
    await textarea.press('Enter');
    await page.keyboard.type('again');
    assert.equal(await textarea.inputValue(), 'Hello\nagain');
    await form.getByRole('button', { name: 'Focus message' }).click();
    assert.ok(await textarea.evaluate(el => el === document.activeElement));
    assert.equal(await form.getByRole('button', { name: 'Focus message' }).getAttribute('type'), 'button');
    assert.equal(await form.getByRole('status').innerText(), '');
    await form.getByRole('button', { name: 'Send message' }).click();
    assert.equal(await form.getByRole('status').textContent(), 'Submitted locally: Hello\nagain');
    await form.getByRole('button', { name: 'Reset form' }).click();
    assert.equal(await textarea.inputValue(), 'Hello team');
    for (const name of ['playground', 'prefix', 'form', 'customization']) {
      const section = page.locator(`#input-group-${name}`);
      assert.equal(await section.getByRole('button', { name: 'Expand sample' }).getAttribute('aria-expanded'), 'false');
      await section.getByRole('button', { name: 'Copy sample' }).click();
      const source = await page.evaluate(() => navigator.clipboard.readText());
      assert.match(source, /from "@\/components\/ui\/yads-input-group"/);
      assert.match(source, /export default function/);
      assert.doesNotMatch(source, /className="(?:grid|flex|gap-)/);
      await section.getByRole('button', { name: 'Expand sample' }).click();
      await section.getByRole('button', { name: 'Collapse sample' }).click();
    }
    for (const width of [1440, 1024, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${theme}/${width} fits`);
      for (const name of ['Input Group parts', 'Input Group native props']) {
        const table = page.getByRole('region', { name, exact: true });
        await table.focus();
        assert.ok(await table.evaluate(el => el === document.activeElement));
      }
      await page.screenshot({ path: `/tmp/yads-input-group-${theme}-${width}.png`, fullPage: true });
      if (width === 390) {
        const nav = page.getByRole('navigation', { name: 'Page sections', exact: true });
        await nav.locator('summary').click();
        await nav.getByRole('link', { name: 'Prefix and suffix text', exact: true }).click();
        assert.equal(await nav.locator('details').getAttribute('open'), null);
        assert.equal(await page.evaluate(() => document.activeElement.id), 'input-group-prefix');
        await nav.locator('summary').click();
        await page.keyboard.press('Escape');
        assert.equal(await nav.locator('details').getAttribute('open'), null);
        assert.ok(await nav.locator('summary').evaluate(el => el === document.activeElement));
      }
    }
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.getByRole('navigation', { name: 'On this page', exact: true }).getByRole('link', { name: 'API reference' }).click();
    await page.waitForFunction(() => document.querySelector('nav[aria-label="On this page"] a[href="#input-group-api"]').getAttribute('aria-current') === 'location');
  }
  await page.goto(`${server.url}/input-group/#input-group-form`);
  await page.waitForFunction(() => Math.abs(document.querySelector('#input-group-form').getBoundingClientRect().top - parseFloat(getComputedStyle(document.querySelector('#input-group-form')).scrollMarginTop)) < 5);
  assert.deepEqual(errors, []);
  console.log('Passed Input Group registry/source audit, discovery, pinned clipboard command, complete samples, editing/actions/focus/states/native form/reset, navigation/API and light/dark 1440/1024/768/390/320 layouts.');
} finally { await browser?.close(); await server.close(); }
