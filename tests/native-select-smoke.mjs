import { choosePlaygroundOption, playgroundChoice } from './helpers/playground-choice.mjs';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { registrySchema } from 'shadcn/schema';
import { chromium } from 'playwright-core';
import { serveNativeSelectArtifact } from './helpers/native-select-static-server.mjs';

const manifest = registrySchema.parse(JSON.parse(readFileSync('registry.json', 'utf8')));
const item = manifest.items.find(item => item.name === 'native-select');
assert.ok(item);
assert.deepEqual(item.dependencies, ['@fontsource-variable/jetbrains-mono@5.3.0']);
assert.deepEqual(item.files.map(file => file.target), ['@ui/yads-native-select.tsx', '@ui/native-select.module.css']);
for (const file of item.files) {
  assert.equal(execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '--', file.path], { encoding: 'utf8' }).trim(), file.path);
  assert.ok(readFileSync(file.path).length);
}
const component = readFileSync(item.files[0].path, 'utf8');
assert.doesNotMatch(component, /@\/|\.\.\/|clsx|tailwind|radix/);
const css = readFileSync(item.files[1].path, 'utf8');
assert.doesNotMatch(css, /@tailwind|var\(--(?!yads-native-select-)/);

const server = await serveNativeSelectArtifact('out');
console.log(`NativeSelect built showcase: ${server.url}`);
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'], reducedMotion: 'reduce' });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(server.url);
  await page.getByRole('link', { name: 'Native Select', exact: true }).first().click();
  await page.waitForURL(`${server.url}/native-select/`);
  await page.reload();
  await page.getByRole('heading', { level: 1, name: 'Native Select' }).waitFor();
  const command = await page.locator('[data-install-command]').innerText();
  assert.match(command, /^pnpm dlx shadcn@4\.23\.1 add biehlio\/yet-another-design-system\/native-select#[a-f0-9]{40}$/);
  await page.getByRole('button', { name: 'Copy command' }).click();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), command);
  for (const [name, path] of [['Storybook setup', '/README.md#storybook-reference'], ['Component source', '/src/components/ui/native-select.tsx'], ['Style source', '/src/components/ui/native-select.module.css']]) {
    assert.ok((await page.getByRole('link', { name, exact: true }).getAttribute('href')).endsWith(path));
  }
  const sections = ['native-select-introduction', 'native-select-playground', 'native-select-installation', 'native-select-groups', 'native-select-helper', 'native-select-form', 'native-select-multiple', 'native-select-customization', 'native-select-accessibility', 'native-select-api'];
  for (const id of sections) {
    assert.equal(await page.locator(`#${id}`).getAttribute('tabindex'), '-1');
    assert.ok(await page.locator(`#${id}`).getByRole('heading').first().getByRole('link').getAttribute('href') === `#${id}`);
  }
  for (const theme of ['Light', 'Dark']) {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.getByRole('button', { name: 'Toggle theme' }).click();
    await page.getByRole('menuitem', { name: theme, exact: true }).click();
    await page.locator(`html.${theme.toLowerCase()}`).waitFor();
    const playground = page.locator('#native-select-playground');
    const status = playground.getByRole('combobox', { name: 'Status', exact: true });
    await playground.getByRole('button', { name: 'Reset playground' }).click();
    await playground.locator('label[for]').click();
    assert.ok(await status.evaluate(el => el === document.activeElement), 'Native label focuses select');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Shift+Tab');
    assert.equal(await status.evaluate(el => getComputedStyle(el).outlineWidth), '2px');
    assert.equal(await status.evaluate(el => el.matches(':focus-visible')), true);
    assert.equal(await status.evaluate(el => getComputedStyle(el).backgroundColor), theme === 'Dark' ? 'rgb(32, 34, 29)' : 'rgb(247, 247, 239)');
    await status.selectOption('done');
    assert.equal(await status.inputValue(), 'done');
    await choosePlaygroundOption(playground, 'Field state', 'disabled');
    assert.ok(await status.isDisabled());
    await playgroundChoice(playground, 'Field state').focus();
    await page.keyboard.press('Shift+Tab');
    assert.equal(await status.evaluate(el => el === document.activeElement), false);
    await choosePlaygroundOption(playground, 'Field state', 'invalid');
    assert.equal(await status.getAttribute('aria-invalid'), 'true');
    assert.match(await status.getAttribute('aria-describedby'), /-error$/);
    await status.focus();
    assert.equal(await status.evaluate(el => getComputedStyle(el).borderTopColor), theme === 'Dark' ? 'rgb(255, 170, 163)' : 'rgb(170, 34, 34)');
    await playground.getByRole('button', { name: 'Reset playground' }).click();
    assert.equal(await status.inputValue(), 'todo');
    const groups = page.locator('#native-select-groups');
    assert.equal(await groups.locator('optgroup[label=Operations]').isDisabled(), true);
    assert.equal(await groups.locator('option[value=security]').isDisabled(), true);
    const helper = page.locator('#native-select-helper').getByRole('combobox');
    await helper.selectOption('');
    assert.equal(await helper.getAttribute('aria-invalid'), 'true');
    const description = await helper.getAttribute('aria-describedby');
    assert.equal(description.split(' ').length, 2);
    assert.deepEqual(await helper.evaluate(el => el.getAttribute('aria-describedby').split(' ').map(id => document.getElementById(id).textContent)), ['Choose the access needed for this project.', 'Choose a role.']);
    await helper.selectOption('editor');
    assert.equal(await helper.getAttribute('aria-invalid'), null);
    const form = page.locator('#native-select-form');
    const priority = form.getByRole('combobox');
    await priority.selectOption('');
    await form.getByRole('button', { name: 'Save priority' }).click();
    assert.equal(await form.locator('form > [role=status]').innerText(), '');
    assert.equal(await priority.evaluate(el => el.validity.valueMissing), true);
    await priority.selectOption('high');
    await form.getByRole('button', { name: 'Save priority' }).click();
    await form.getByText('Submitted locally: high', { exact: true }).waitFor();
    await form.getByRole('button', { name: 'Reset form' }).click();
    assert.equal(await priority.inputValue(), 'normal');
    assert.equal(await form.locator('form > [role=status]').innerText(), '');
    const multiple = page.locator('#native-select-multiple');
    const topics = multiple.getByRole('listbox');
    assert.equal(await topics.getAttribute('size'), '4');
    assert.equal(await topics.evaluate(el => getComputedStyle(el).backgroundImage), 'none');
    await topics.selectOption(['design', 'engineering']);
    await multiple.getByRole('button', { name: 'Show topics' }).click();
    assert.equal(await multiple.locator('form > [role=status]').innerText(), 'design, engineering');
    await multiple.getByRole('button', { name: 'Reset topics' }).click();
    assert.deepEqual(await topics.evaluate(el => [...el.selectedOptions].map(option => option.value)), ['design']);
    for (const id of ['native-select-playground', 'native-select-groups', 'native-select-helper', 'native-select-form', 'native-select-multiple', 'native-select-customization']) {
      const section = page.locator(`#${id}`);
      assert.equal(await section.getByRole('button', { name: 'Expand sample' }).getAttribute('aria-expanded'), 'false');
      await section.getByRole('button', { name: 'Copy sample' }).click();
      const source = await page.evaluate(() => navigator.clipboard.readText());
      assert.match(source, /from "@\/components\/ui\/yads-native-select"/);
      assert.match(source, /export default function/);
      assert.ok(source.split('\n').length > 6);
      await section.getByRole('button', { name: 'Expand sample' }).click();
      assert.equal(await section.getByRole('button', { name: 'Collapse sample' }).getAttribute('aria-expanded'), 'true');
      await section.getByRole('button', { name: 'Collapse sample' }).click();
    }
    for (const width of [1440, 1024, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `No page overflow ${theme}/${width}`);
      await page.locator('#native-select-api').scrollIntoViewIfNeeded();
      const table = page.getByRole('region', { name: 'NativeSelect props', exact: true });
      await table.focus();
      assert.ok(await table.evaluate(el => el === document.activeElement));
      await page.evaluate(async () => { await document.fonts.ready; scrollTo(0, 0); });
      await page.screenshot({ path: `/tmp/yads-native-select-${theme}-${width}.png`, fullPage: true, animations: 'disabled' });
      await page.screenshot({ path: `/tmp/yads-native-select-viewport-${theme.toLowerCase()}-${width}.png`, animations: 'disabled' });
      if (width === 390) {
        const nav = page.getByRole('navigation', { name: 'Page sections', exact: true });
        await nav.locator('summary').click();
        await nav.getByRole('link', { name: 'Helper text and errors', exact: true }).click();
        assert.equal(await nav.locator('details').getAttribute('open'), null);
        assert.equal(await page.evaluate(() => document.activeElement.id), 'native-select-helper');
        await nav.locator('summary').click();
        await page.keyboard.press('Escape');
        assert.equal(await nav.locator('details').getAttribute('open'), null);
        assert.ok(await nav.locator('summary').evaluate(el => el === document.activeElement));
      }
    }
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.getByRole('navigation', { name: 'On this page', exact: true }).getByRole('link', { name: 'API reference' }).click();
    await page.waitForFunction(() => document.querySelector('nav[aria-label="On this page"] a[href="#native-select-api"]').getAttribute('aria-current') === 'location');
  }
  await page.goto(`${server.url}/native-select/#native-select-form`);
  await page.waitForFunction(() => Math.abs(document.querySelector('#native-select-form').getBoundingClientRect().top - parseFloat(getComputedStyle(document.querySelector('#native-select-form')).scrollMarginTop)) < 5);
  assert.deepEqual(errors, []);
  console.log('Passed NativeSelect manifest/source isolation, discovery, pinned command/complete clipboard examples, native label/focus/controlled states, disabled groups/options, validation, numeric size/multiple and uncontrolled form submit/reset, resources/API/navigation/fragments and light/dark 1440/1024/768/390/320 layouts.');
} finally { await browser.close(); await server.close(); }
