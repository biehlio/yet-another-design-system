import { choosePlaygroundOption } from './helpers/playground-choice.mjs';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { registrySchema } from 'shadcn/schema';
import { chromium } from 'playwright-core';
import { serveInputArtifact } from './helpers/input-static-server.mjs';

const item = registrySchema.parse(JSON.parse(readFileSync('registry.json', 'utf8'))).items.find(item => item.name === 'field');
assert.ok(item);
assert.deepEqual(item.dependencies, ['@fontsource-variable/jetbrains-mono@5.3.0']);
assert.equal(item.registryDependencies?.length ?? 0, 0);
assert.deepEqual(item.files.map(file => file.target), ['@ui/yads-field.tsx', '@ui/field.module.css']);
for (const file of item.files) {
  assert.equal(execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '--', file.path], { encoding: 'utf8' }).trim(), file.path);
  assert.ok(readFileSync(file.path).length);
}
assert.doesNotMatch(readFileSync(item.files[0].path, 'utf8'), /@\/|\.\.\/|clsx|tailwind|radix/);
assert.doesNotMatch(readFileSync(item.files[1].path, 'utf8'), /@tailwind|var\(--(?!yads-field-)/);
const site = await serveInputArtifact('out');
console.log(`Field built documentation: ${site.url}`);
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'], reducedMotion: 'reduce' });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(site.url);
  await page.getByRole('link', { name: 'Field', exact: true }).first().click();
  await page.waitForURL(`${site.url}/field/`);
  await page.reload();
  await page.getByRole('heading', { level: 1, name: 'Field', exact: true }).waitFor();
  const command = await page.locator('[data-install-command]').innerText();
  assert.match(command, /^pnpm dlx shadcn@4\.23\.1 add biehlio\/yet-another-design-system\/field#[a-f0-9]{40}$/);
  await page.getByRole('button', { name: 'Copy command' }).click();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), command);
  for (const [name, path] of [['Storybook setup', '/README.md#storybook-reference'], ['Component source', '/src/components/ui/field.tsx'], ['Style source', '/src/components/ui/field.module.css']]) {
    assert.ok((await page.getByRole('link', { name, exact: true }).getAttribute('href')).endsWith(path));
  }
  for (const id of ['introduction', 'playground', 'installation', 'helper', 'form', 'customization', 'accessibility', 'api']) {
    const section = page.locator(`#field-${id}`);
    assert.equal(await section.getAttribute('tabindex'), '-1');
    assert.equal(await section.getByRole('heading').first().getByRole('link').getAttribute('href'), `#field-${id}`);
  }
  for (const theme of ['Light', 'Dark']) {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.getByRole('button', { name: 'Toggle theme' }).click();
    await page.getByRole('menuitem', { name: theme, exact: true }).click();
    await page.locator(`html.${theme.toLowerCase()}`).waitFor();
    const playground = page.locator('#field-playground');
    await playground.getByRole('button', { name: 'Reset playground' }).click();
    const input = playground.getByRole('textbox', { name: 'Email (required)' });
    await playground.locator('label[for]').click();
    assert.ok(await input.evaluate(el => el === document.activeElement));
    await input.press('Tab'); await page.keyboard.press('Shift+Tab');
    assert.equal(await input.evaluate(el => getComputedStyle(el).outlineWidth), '2px');
    await input.fill('edited@example.com');
    await playground.getByRole('button', { name: 'Show error' }).click();
    assert.equal(await input.getAttribute('aria-invalid'), 'true');
    assert.equal((await input.getAttribute('aria-describedby')).split(' ').length, 2);
    assert.equal(await playground.locator('label[for]').evaluate(el => getComputedStyle(el).color), theme === 'Dark' ? 'rgb(255, 170, 163)' : 'rgb(170, 34, 34)');
    await choosePlaygroundOption(playground, 'Orientation', 'responsive');
    await playground.getByRole('button', { name: 'Reset playground' }).click();
    assert.equal(await input.inputValue(), 'hello@example.com');
    const helper = page.locator('#field-helper').getByRole('textbox');
    await helper.fill('invalid');
    assert.equal(await helper.getAttribute('aria-invalid'), 'true');
    const described = await helper.evaluate(el => el.getAttribute('aria-describedby').split(' ').map(id => document.getElementById(id)?.textContent));
    assert.deepEqual(described, ['We only use this to reply to your message.', 'Enter a valid email address.']);
    await helper.fill('valid@example.com');
    assert.equal(await helper.getAttribute('aria-invalid'), null);
    assert.equal((await helper.getAttribute('aria-describedby')).split(' ').length, 1);
    const form = page.locator('#field-form');
    const profile = form.getByRole('group', { name: 'Profile', exact: true });
    assert.match(await profile.ariaSnapshot(), /Display name \(required\)/);
    assert.equal(await profile.evaluate(el => document.getElementById(el.getAttribute('aria-describedby')).textContent), 'Your public name and a short introduction.');
    const name = form.getByRole('textbox', { name: 'Display name (required)' });
    const checkbox = form.getByRole('checkbox', { name: 'Product updates' });
    assert.equal(await checkbox.evaluate(el => document.getElementById(el.getAttribute('aria-describedby')).textContent), 'Occasional release notes. Uncheck to opt out.');
    await form.locator('label').filter({ hasText: 'Product updates' }).click();
    assert.equal(await checkbox.isChecked(), false);
    await checkbox.focus(); await page.keyboard.press('Space');
    assert.ok(await checkbox.isChecked());
    await name.fill('');
    await form.getByRole('button', { name: 'Save profile' }).click();
    assert.equal(await form.locator('form [role=status]').innerText(), '');
    assert.equal(await name.evaluate(el => el.validity.valid), false);
    await name.fill('Taylor'); await name.press('Enter');
    await form.getByText('Saved locally: Taylor; updates on; Hello there', { exact: true }).waitFor();
    await form.getByRole('button', { name: 'Reset form' }).click();
    assert.equal(await name.inputValue(), 'Alex');
    assert.ok(await checkbox.isChecked());
    for (const id of ['playground', 'helper', 'form', 'customization']) {
      const section = page.locator(`#field-${id}`);
      assert.equal(await section.getByRole('button', { name: 'Expand sample' }).getAttribute('aria-expanded'), 'false');
      await section.getByRole('button', { name: 'Copy sample' }).click();
      const source = await page.evaluate(() => navigator.clipboard.readText());
      assert.match(source, /from '@\/components\/ui\/yads-field'/);
      assert.match(source, /export default function/);
      assert.doesNotMatch(source, /className="(?:grid|flex|gap-)/);
      await section.getByRole('button', { name: 'Expand sample' }).click();
      assert.equal(await section.getByRole('button', { name: 'Collapse sample' }).getAttribute('aria-expanded'), 'true');
      await section.getByRole('button', { name: 'Collapse sample' }).click();
    }
    for (const width of [1440, 1024, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${theme}/${width} page fits`);
      for (const preview of await page.getByRole('region', { name: 'Live preview', exact: true }).all()) {
        assert.ok(await preview.evaluate(el => el.scrollWidth <= el.clientWidth), `${theme}/${width} live preview fits`);
      }
      const field = form.locator('[data-orientation="responsive"]').first();
      const groupWidth = await field.evaluate(el => el.parentElement.getBoundingClientRect().width);
      assert.equal(await field.evaluate(el => getComputedStyle(el).flexDirection), groupWidth >= 512 ? 'row' : 'column');
      await page.locator('#field-api').scrollIntoViewIfNeeded();
      const table = page.getByRole('region', { name: 'Field parts and props', exact: true });
      await table.focus(); assert.ok(await table.evaluate(el => el === document.activeElement));
      await page.screenshot({ path: `/tmp/yads-field-${theme}-${width}.png`, fullPage: true });
      if (width === 390) {
        const nav = page.getByRole('navigation', { name: 'Page sections', exact: true });
        await nav.locator('summary').click();
        await nav.getByRole('link', { name: 'Helper text and errors', exact: true }).click();
        assert.equal(await nav.locator('details').getAttribute('open'), null);
        assert.equal(await page.evaluate(() => document.activeElement.id), 'field-helper');
        await nav.locator('summary').click(); await page.keyboard.press('Escape');
        assert.equal(await nav.locator('details').getAttribute('open'), null);
        assert.ok(await nav.locator('summary').evaluate(el => el === document.activeElement));
      }
    }
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.getByRole('navigation', { name: 'On this page', exact: true }).getByRole('link', { name: 'API reference' }).click();
    await page.waitForFunction(() => document.querySelector('nav[aria-label="On this page"] a[href="#field-api"]').getAttribute('aria-current') === 'location');
  }
  await page.goto(`${site.url}/field/#field-form`);
  await page.waitForFunction(() => Math.abs(document.querySelector('#field-form').getBoundingClientRect().top - parseFloat(getComputedStyle(document.querySelector('#field-form')).scrollMarginTop)) < 5);
  assert.deepEqual(errors, []);
  console.log('Passed Field source/registry isolation, discovery/resources, pinned command and complete clipboard samples, native labels/helper/errors/fieldset/legend, keyboard/focus/checkbox, form constraints/submit/reset, responsive layouts and navigation at light/dark 1440/1024/768/390/320.');
} finally { await browser.close(); await site.close(); }
