import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { registrySchema } from 'shadcn/schema';
import { chromium } from 'playwright-core';
import { serveInputArtifact } from './helpers/input-static-server.mjs';
import { choosePlaygroundOption } from './helpers/playground-choice.mjs';
import { verifySelectKeyboard, verifySelectForm } from './helpers/select-contract.mjs';

const manifest = registrySchema.parse(JSON.parse(readFileSync('registry.json', 'utf8')));
const item = manifest.items.find(item => item.name === 'select');
assert.ok(item);
assert.ok(manifest.items.find(item => item.name === 'native-select'), 'Native Select remains independent');
assert.deepEqual(item.dependencies, ['@radix-ui/react-select@2.4.1', '@fontsource-variable/jetbrains-mono@5.3.0']);
assert.deepEqual(item.files.map(file => file.target), ['@ui/yads-select.tsx', '@ui/select.module.css']);
for (const file of item.files) {
  assert.equal(execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '--', file.path], { encoding: 'utf8' }).trim(), file.path);
  assert.ok(readFileSync(file.path).length);
}
assert.doesNotMatch(readFileSync(item.files[0].path, 'utf8'), /@\/|\.\.\/|clsx|tailwind|lucide|from ['"]radix-ui/);
assert.doesNotMatch(readFileSync(item.files[1].path, 'utf8'), /@tailwind|var\(--(?!yads-select-|radix-select-)/);
const server = await serveInputArtifact('out');
console.log(`Select built showcase: ${server.url}`);
let browser;
try {
  browser = await chromium.launch({ channel: 'chrome' });
  const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'], reducedMotion: 'reduce' });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(server.url);
  await page.getByRole('link', { name: 'Select', exact: true }).first().click();
  await page.waitForURL(`${server.url}/select/`);
  await page.reload();
  await page.getByRole('heading', { level: 1, name: 'Select' }).waitFor();
  const command = await page.locator('[data-install-command]').innerText();
  assert.match(command, /^pnpm dlx shadcn@4\.23\.1 add biehlio\/yet-another-design-system\/select#[a-f0-9]{40}$/);
  await page.getByRole('button', { name: 'Copy command' }).click();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), command);
  for (const [name, path] of [['Storybook setup', '/README.md#storybook-reference'], ['Component source', '/src/components/ui/select.tsx'], ['Style source', '/src/components/ui/select.module.css']]) assert.ok((await page.getByRole('link', { name, exact: true }).getAttribute('href')).endsWith(path));
  assert.equal(await page.getByRole('link', { name: 'Native Select', exact: true }).last().getAttribute('href'), '/native-select/');
  for (const id of ['select-introduction', 'select-playground', 'select-installation', 'select-form', 'select-focus', 'select-customization', 'select-accessibility', 'select-api']) {
    assert.equal(await page.locator(`#${id}`).getAttribute('tabindex'), '-1');
    assert.equal(await page.locator(`#${id}`).getByRole('heading').first().getByRole('link').getAttribute('href'), `#${id}`);
  }
  for (const theme of ['Light', 'Dark']) {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.getByRole('button', { name: 'Toggle theme' }).click();
    await page.getByRole('menuitem', { name: theme, exact: true }).click();
    await page.locator(`html.${theme.toLowerCase()}`).waitFor();
    const playground = page.locator('#select-playground');
    const trigger = playground.locator('button[role=combobox]');
    await playground.getByRole('button', { name: 'Reset playground' }).click();
    await playground.locator('label[for]').click();
    // A label's synthesized click can open Radix until a mouse pointer has
    // established its input modality. Either way, dismissal returns label focus.
    if (await page.getByRole('listbox').isVisible()) await page.keyboard.press('Escape');
    await page.waitForFunction(el => el === document.activeElement, await trigger.elementHandle());
    assert.ok(await trigger.evaluate(el => el === document.activeElement));
    await trigger.press('Tab');
    await page.keyboard.press('Shift+Tab');
    assert.equal(await trigger.evaluate(el => getComputedStyle(el).outlineWidth), '2px');
    const background = theme === 'Dark' ? 'rgb(32, 34, 29)' : 'rgb(247, 247, 239)';
    assert.equal(await trigger.evaluate(el => getComputedStyle(el).backgroundColor), background);
    await verifySelectKeyboard(page, trigger);
    await trigger.press('ArrowUp');
    const list = page.getByRole('listbox');
    assert.equal(await list.evaluate(el => getComputedStyle(el).backgroundColor), background);
    assert.equal(await list.getAttribute('data-yads-theme'), theme.toLowerCase());
    await page.keyboard.press('Escape');
    await choosePlaygroundOption(playground, 'Select state', 'disabled');
    assert.ok(await trigger.isDisabled());
    await choosePlaygroundOption(playground, 'Select state', 'invalid');
    assert.equal(await trigger.getAttribute('aria-invalid'), 'true');
    assert.match(await trigger.getAttribute('aria-describedby'), /-error$/);
    assert.equal(await trigger.evaluate(el => getComputedStyle(el).borderTopColor), theme === 'Dark' ? 'rgb(255, 170, 163)' : 'rgb(170, 34, 34)');
    await playground.getByRole('button', { name: 'Reset playground' }).click();
    assert.equal(await trigger.innerText(), 'Choose produce');
    await verifySelectForm(page, page.locator('#select-form'));
    const focus = page.locator('#select-focus');
    await focus.getByRole('button', { name: 'Focus select' }).click();
    assert.ok(await focus.locator('button[role=combobox]').evaluate(el => el === document.activeElement));
    for (const id of ['select-playground', 'select-form', 'select-focus', 'select-customization']) {
      const section = page.locator(`#${id}`);
      assert.equal(await section.getByRole('button', { name: 'Expand sample' }).getAttribute('aria-expanded'), 'false');
      await section.getByRole('button', { name: 'Copy sample' }).click();
      const source = await page.evaluate(() => navigator.clipboard.readText());
      assert.match(source, /from "@\/components\/ui\/yads-select"/);
      assert.match(source, /export default function/);
      await section.getByRole('button', { name: 'Expand sample' }).click();
      await section.getByRole('button', { name: 'Collapse sample' }).click();
    }
    for (const width of [1440, 1024, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `No page overflow ${theme}/${width}`);
      await trigger.click();
      const rect = await page.getByRole('listbox').boundingBox();
      assert.ok(rect.x >= 0 && rect.x + rect.width <= width, `Popup fits ${theme}/${width}`);
      await page.screenshot({ path: `/tmp/yads-select-${theme}-${width}-open.png`, fullPage: false });
      await page.keyboard.press('Escape');
      await page.getByRole('listbox').waitFor({ state: 'hidden' });
      await page.waitForFunction(el => el === document.activeElement, await trigger.elementHandle());
      const table = page.getByRole('region', { name: 'Select props', exact: true });
      await table.focus();
      assert.ok(await table.evaluate(el => el === document.activeElement));
      await page.screenshot({ path: `/tmp/yads-select-${theme}-${width}.png`, fullPage: true });
      if (width === 390) {
        const nav = page.getByRole('navigation', { name: 'Page sections', exact: true });
        await nav.locator('summary').click();
        await nav.getByRole('link', { name: 'Focus and feedback', exact: true }).click();
        assert.equal(await nav.locator('details').getAttribute('open'), null);
        assert.equal(await page.evaluate(() => document.activeElement.id), 'select-focus');
        await nav.locator('summary').click();
        await page.keyboard.press('Escape');
        assert.equal(await nav.locator('details').getAttribute('open'), null);
      }
    }
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.getByRole('navigation', { name: 'On this page', exact: true }).getByRole('link', { name: 'API reference' }).click();
    await page.waitForFunction(() => document.querySelector('nav[aria-label="On this page"] a[href="#select-api"]').getAttribute('aria-current') === 'location');
  }
  await page.goto(`${server.url}/select/#select-form`);
  await page.waitForFunction(() => Math.abs(document.querySelector('#select-form').getBoundingClientRect().top - parseFloat(getComputedStyle(document.querySelector('#select-form')).scrollMarginTop)) < 5);
  assert.deepEqual(errors, []);
  console.log('Passed Select manifest isolation, pinned delivery, clipboard, keyboard/typeahead/focus, groups/disabled/invalid, controlled and uncontrolled form/reset, refs, portal themes, documentation navigation and 1440/1024/768/390/320 light/dark layouts.');
} finally { await browser?.close(); await server.close(); }
