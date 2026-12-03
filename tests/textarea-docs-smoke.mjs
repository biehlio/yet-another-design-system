import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { serveInputArtifact } from './helpers/input-static-server.mjs';
import { choosePlaygroundOption } from './helpers/playground-choice.mjs';

const site = await serveInputArtifact('out');
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'], reducedMotion: 'reduce' });
  const page = await context.newPage();
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(`${site.url}/input/`);
  await page.getByRole('navigation', { name: 'Components', exact: true }).getByRole('link', { name: 'Textarea', exact: true }).click();
  await page.getByRole('heading', { level: 1, name: 'Textarea' }).waitFor();
  const playground = page.locator('#textarea-playground');
  const field = playground.getByRole('textbox', { name: 'Message', exact: true });
  assert.equal(await field.getAttribute('rows'), '3');
  const text = 'First line\n  "Quotes" <markup> {braces} & \\ slash\nLast line';
  await field.fill(text);
  await playground.getByRole('button', { name: 'Copy sample' }).click();
  const source = await page.evaluate(() => navigator.clipboard.readText());
  assert.match(source, /@\/components\/ui\/yads-textarea/);
  assert.match(source, /\\u003cmarkup\\u003e/);
  assert.doesNotMatch(source, /style=/);
  await playground.getByRole('button', { name: 'Expand sample' }).click();
  assert.equal((await playground.getByRole('region', { name: 'React sample' }).innerText()).trim(), source.trim());
  await playground.getByRole('button', { name: 'Collapse sample' }).click();
  await choosePlaygroundOption(playground, 'Field state', 'disabled');
  assert.ok(await field.isDisabled());
  await choosePlaygroundOption(playground, 'Field state', 'readOnly');
  await field.focus();
  await page.keyboard.type('ignored');
  assert.equal(await field.inputValue(), text);
  await choosePlaygroundOption(playground, 'Field state', 'invalid');
  assert.equal(await field.getAttribute('aria-invalid'), 'true');
  assert.ok(await field.getAttribute('aria-describedby'));
  await playground.getByRole('button', { name: 'Reset playground' }).click();
  assert.equal(await field.inputValue(), 'Tell us about your project.\nInclude any useful details.');
  assert.equal(await field.getAttribute('aria-invalid'), null);
  const command = await page.locator('[data-install-command]').innerText();
  assert.match(command, /add biehlio\/yet-another-design-system\/textarea#[a-f0-9]{40}$/);
  for (const id of ['textarea-introduction', 'textarea-playground', 'textarea-installation', 'textarea-helper', 'textarea-form', 'textarea-customization', 'textarea-accessibility', 'textarea-api']) {
    assert.equal(await page.locator(`#${id}`).getAttribute('tabindex'), '-1');
    assert.equal(await page.locator(`#${id}`).getByRole('heading').first().getByRole('link').getAttribute('href'), `#${id}`);
  }
  const helper = page.locator('#textarea-helper').getByRole('textbox');
  assert.equal(await helper.getAttribute('aria-invalid'), 'true');
  await helper.fill('A useful message');
  assert.equal(await helper.getAttribute('aria-invalid'), null);
  const form = page.locator('#textarea-form').getByRole('region', { name: 'Live preview' });
  await form.getByRole('button', { name: 'Send message' }).click();
  assert.equal(await form.getByRole('status').textContent(), '');
  const formMessage = form.getByRole('textbox', { name: 'Message (required)' });
  await formMessage.fill('Sent\n  with indentation');
  await formMessage.press('Enter');
  assert.equal(await form.getByRole('status').textContent(), '', 'Enter inserts a newline, not submit');
  await form.getByRole('textbox', { name: 'Additional context' }).fill('Outside\nform');
  await form.getByRole('button', { name: 'Send message' }).click();
  assert.deepEqual(JSON.parse(await form.getByRole('status').textContent()), { message: 'Sent\n  with indentation\n', context: 'Outside\nform' });
  await form.getByRole('button', { name: 'Reset form' }).click();
  assert.equal(await formMessage.inputValue(), '');
  assert.equal(await form.getByRole('textbox', { name: 'Additional context' }).inputValue(), '');
  const custom = page.locator('#textarea-customization').getByRole('textbox');
  assert.equal(await custom.getAttribute('rows'), '5');
  assert.equal(await custom.evaluate(el => getComputedStyle(el).resize), 'none');
  assert.equal(await custom.evaluate(el => getComputedStyle(el).borderTopStyle), 'dashed');
  for (const theme of ['Light', 'Dark']) {
    await page.getByRole('button', { name: 'Toggle theme' }).click();
    await page.getByRole('menuitem', { name: theme, exact: true }).click();
    for (const width of [1440, 1024, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      const nav = page.getByRole('navigation', { name: width >= 1280 ? 'On this page' : 'Page sections', exact: true });
      if (width < 1280) await nav.locator('summary').click();
      await nav.getByRole('link', { name: 'API reference', exact: true }).click();
      await page.waitForFunction(() => location.hash === '#textarea-api');
      if (width < 1280) assert.equal(await nav.locator('details').getAttribute('open'), null);
      await page.locator('#textarea-playground').screenshot({ path: `/tmp/yads-textarea-${theme}-${width}.png` });
    }
    await page.setViewportSize({ width: 1440, height: 900 });
  }
  assert.deepEqual(errors, []);
  console.log('Passed: Textarea documentation, playground/copy/states, labels/errors, native forms/reset, sizing/customization and light/dark responsive navigation.');
} finally { await browser.close(); await site.close(); }
