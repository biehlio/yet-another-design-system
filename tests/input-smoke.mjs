import { choosePlaygroundOption, playgroundChoice } from './helpers/playground-choice.mjs';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { registrySchema } from 'shadcn/schema';
import { chromium } from 'playwright-core';
import { serveInputArtifact } from './helpers/input-static-server.mjs';

const manifest = registrySchema.parse(JSON.parse(readFileSync('registry.json', 'utf8')));
const item = manifest.items.find(item => item.name === 'input');
assert.ok(item);
assert.deepEqual(item.dependencies, ['@fontsource-variable/jetbrains-mono@5.3.0']);
assert.deepEqual(item.files.map(file => file.target), ['@ui/yads-input.tsx', '@ui/input.module.css']);
for (const file of item.files) {
  assert.equal(execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '--', file.path], { encoding: 'utf8' }).trim(), file.path);
  assert.ok(readFileSync(file.path).length);
}
const component = readFileSync(item.files[0].path, 'utf8');
assert.doesNotMatch(component, /@\/|\.\.\/|clsx|tailwind|radix/);
const css = readFileSync(item.files[1].path, 'utf8');
assert.doesNotMatch(css, /@tailwind|var\(--(?!yads-input-)/);

const server = await serveInputArtifact('out');
console.log(`Input built showcase: ${server.url}`);
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'], reducedMotion: 'reduce' });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(server.url);
  await page.getByRole('link', { name: 'Input', exact: true }).first().click();
  await page.waitForURL(`${server.url}/input/`);
  await page.reload();
  await page.getByRole('heading', { level: 1, name: 'Input' }).waitFor();
  const command = await page.locator('[data-install-command]').innerText();
  assert.match(command, /^pnpm dlx shadcn@4\.23\.1 add biehlio\/yet-another-design-system\/input#[a-f0-9]{40}$/);
  await page.getByRole('button', { name: 'Copy command' }).click();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), command);
  for (const [name, path] of [['Storybook setup', '/README.md#storybook-reference'], ['Component source', '/src/components/ui/input.tsx'], ['Style source', '/src/components/ui/input.module.css']]) {
    assert.ok((await page.getByRole('link', { name, exact: true }).getAttribute('href')).endsWith(path));
  }
  const sections = ['input-introduction', 'input-playground', 'input-installation', 'input-helper', 'input-form', 'input-customization', 'input-accessibility', 'input-api'];
  for (const id of sections) {
    assert.equal(await page.locator(`#${id}`).getAttribute('tabindex'), '-1');
    assert.ok(await page.locator(`#${id}`).getByRole('heading').first().getByRole('link').getAttribute('href') === `#${id}`);
  }
  for (const theme of ['Light', 'Dark']) {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.getByRole('button', { name: 'Toggle theme' }).click();
    await page.getByRole('menuitem', { name: theme, exact: true }).click();
    await page.locator(`html.${theme.toLowerCase()}`).waitFor();
    const playground = page.locator('#input-playground');
    const email = playground.getByRole('textbox', { name: 'Email', exact: true });
    await playground.getByRole('button', { name: 'Reset playground' }).click();
    await playground.locator('label[for]').click();
    assert.ok(await email.evaluate(el => el === document.activeElement), 'Native label focuses input');
    await page.keyboard.press('Tab');
    await page.keyboard.press('Shift+Tab');
    assert.equal(await email.evaluate(el => getComputedStyle(el).outlineWidth), '2px');
    assert.equal(await email.evaluate(el => el.matches(':focus-visible')), true);
    assert.equal(await email.evaluate(el => getComputedStyle(el).backgroundColor), theme === 'Dark' ? 'rgb(32, 34, 29)' : 'rgb(247, 247, 239)');
    await email.fill('controlled@example.com');
    assert.equal(await email.inputValue(), 'controlled@example.com');
    await choosePlaygroundOption(playground, 'Field state', 'disabled');
    assert.ok(await email.isDisabled());
    await playgroundChoice(playground, 'Field state').focus();
    await page.keyboard.press('Shift+Tab');
    assert.equal(await email.evaluate(el => el === document.activeElement), false);
    await choosePlaygroundOption(playground, 'Field state', 'readOnly');
    assert.ok(await email.evaluate(el => el.readOnly));
    await email.focus();
    await page.keyboard.type('ignored');
    assert.equal(await email.inputValue(), 'controlled@example.com');
    await choosePlaygroundOption(playground, 'Field state', 'invalid');
    assert.equal(await email.getAttribute('aria-invalid'), 'true');
    assert.match(await email.getAttribute('aria-describedby'), /-error$/);
    await email.focus();
    assert.equal(await email.evaluate(el => getComputedStyle(el).borderTopColor), theme === 'Dark' ? 'rgb(255, 170, 163)' : 'rgb(170, 34, 34)');
    await playground.getByRole('button', { name: 'Reset playground' }).click();
    assert.equal(await email.inputValue(), 'hello@example.com');
    const helper = page.locator('#input-helper').getByRole('textbox');
    await helper.fill('invalid');
    assert.equal(await helper.getAttribute('aria-invalid'), 'true');
    const description = await helper.getAttribute('aria-describedby');
    assert.equal(description.split(' ').length, 2);
    await helper.fill('valid@example.com');
    assert.equal(await helper.getAttribute('aria-invalid'), null);
    const form = page.locator('#input-form');
    const newsletter = form.getByRole('textbox');
    await newsletter.fill('invalid');
    await form.getByRole('button', { name: 'Subscribe' }).click();
    assert.equal(await form.locator('form > [role=status]').innerText(), '');
    assert.equal(await newsletter.evaluate(el => el.validity.valid), false);
    await newsletter.fill('submit@example.com');
    await newsletter.press('Enter');
    await form.getByText('Submitted locally: submit@example.com', { exact: true }).waitFor();
    await form.getByRole('button', { name: 'Reset form' }).click();
    assert.equal(await newsletter.inputValue(), 'reader@example.com');
    assert.equal(await form.locator('form > [role=status]').innerText(), '');
    for (const id of ['input-playground', 'input-helper', 'input-form', 'input-customization']) {
      const section = page.locator(`#${id}`);
      assert.equal(await section.getByRole('button', { name: 'Expand sample' }).getAttribute('aria-expanded'), 'false');
      await section.getByRole('button', { name: 'Copy sample' }).click();
      const source = await page.evaluate(() => navigator.clipboard.readText());
      assert.match(source, /from "@\/components\/ui\/yads-input"/);
      assert.match(source, /export default function/);
      assert.ok(source.split('\n').length > 6);
      await section.getByRole('button', { name: 'Expand sample' }).click();
      assert.equal(await section.getByRole('button', { name: 'Collapse sample' }).getAttribute('aria-expanded'), 'true');
      await section.getByRole('button', { name: 'Collapse sample' }).click();
    }
    for (const width of [1440, 1024, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `No page overflow ${theme}/${width}`);
      await page.locator('#input-api').scrollIntoViewIfNeeded();
      const table = page.getByRole('region', { name: 'Input props', exact: true });
      await table.focus();
      assert.ok(await table.evaluate(el => el === document.activeElement));
      await page.screenshot({ path: `/tmp/yads-input-${theme}-${width}.png`, fullPage: true });
      if (width === 390) {
        const nav = page.getByRole('navigation', { name: 'Page sections', exact: true });
        await nav.locator('summary').click();
        await nav.getByRole('link', { name: 'Helper text and errors', exact: true }).click();
        assert.equal(await nav.locator('details').getAttribute('open'), null);
        assert.equal(await page.evaluate(() => document.activeElement.id), 'input-helper');
        await nav.locator('summary').click();
        await page.keyboard.press('Escape');
        assert.equal(await nav.locator('details').getAttribute('open'), null);
        assert.ok(await nav.locator('summary').evaluate(el => el === document.activeElement));
      }
    }
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.getByRole('navigation', { name: 'On this page', exact: true }).getByRole('link', { name: 'API reference' }).click();
    await page.waitForFunction(() => document.querySelector('nav[aria-label="On this page"] a[href="#input-api"]').getAttribute('aria-current') === 'location');
  }
  await page.goto(`${server.url}/input/#input-form`);
  await page.waitForFunction(() => Math.abs(document.querySelector('#input-form').getBoundingClientRect().top - parseFloat(getComputedStyle(document.querySelector('#input-form')).scrollMarginTop)) < 5);
  assert.deepEqual(errors, []);
  console.log('Passed Input manifest/source isolation, discovery, pinned command/complete clipboard examples, native label/focus/controlled states, validation and uncontrolled form submit/reset, resources/API/navigation/fragments and light/dark 1440/1024/768/390/320 layouts.');
} finally { await browser.close(); await server.close(); }
