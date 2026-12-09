import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { serveInputArtifact } from './helpers/input-static-server.mjs';
import { choosePlaygroundOption, playgroundChoice } from './helpers/playground-choice.mjs';

// Current rendered consumers: field, initial displayed label, next value, next displayed label.
const consumers = [
  ['button', [['Variant', 'default', 'outline', 'outline'], ['Size', 'default', 'sm', 'sm'], ['Icon placement', 'None', 'start', 'Leading']]],
  ['switch', [['Label position', 'After switch', 'start', 'Before switch']]],
  ['checkbox', [['State', 'Unchecked', 'indeterminate', 'Indeterminate']]],
  ['input', [['Field state', 'Editable', 'readOnly', 'Read only']]],
  ['textarea', [['Field state', 'Editable', 'readOnly', 'Read only']]],
  ['native-select', [['Field state', 'Enabled', 'invalid', 'Invalid']]],
  ['input-group', [['Field state', 'Editable', 'readOnly', 'Read only']]],
  ['field', [['Orientation', 'Vertical', 'horizontal', 'Horizontal']]],
  ['radio-group', [['Orientation', 'vertical', 'horizontal', 'horizontal'], ['Group state', 'enabled', 'invalid', 'invalid']]],
  ['select', [['Select state', 'Enabled', 'invalid', 'Invalid']]],
  ['slider', [['Thumbs', 'Single', 'range', 'Range'], ['Orientation', 'Horizontal', 'vertical', 'Vertical'], ['Availability', 'Enabled', 'disabled', 'Disabled']]],
  ['accordion', [['Expansion mode', 'single', 'multiple', 'multiple'], ['Single collapse', 'Allow closing', 'required', 'Keep one open'], ['Availability', 'All enabled', 'disabled-item', 'Shipping disabled']]],
  ['tabs', [['Orientation', 'horizontal', 'vertical', 'vertical'], ['Activation mode', 'automatic', 'manual', 'manual'], ['Access tab', 'disabled', 'enabled', 'enabled']]],
  ['popover', [['Side', 'bottom', 'left', 'left'], ['Mode', 'Nonmodal', 'modal', 'Modal']]],
  ['tooltip', [['Side', 'top', 'right', 'right'], ['Hover delay', '700 ms', '0', 'Immediate']]],
  ['badge', [['Variant', 'default', 'outline', 'outline']]],
  ['alert', [['Variant', 'default', 'destructive', 'destructive'], ['Semantics', 'status', 'region', 'region'], ['Content', 'Title and description', 'description', 'Description only']]],
  ['progress', [['Value', 'Partial', 'indeterminate', 'Indeterminate'], ['Maximum', '100', '8', '8 items']]],
  ['table', [['Data', 'invoices', 'empty', 'empty']]],
  ['avatar', [['Fallback delay', 'Immediate', '600', '600ms'], ['Identity', 'Meaningful', 'decorative', 'Decorative']]],
  ['skeleton', [['Preview state', 'Loading', 'ready', 'Ready']]],
  ['separator', [['Orientation', 'Horizontal', 'vertical', 'Vertical'], ['Meaning', 'Decorative', 'semantic', 'Semantic']]],
  ['breadcrumb', [['Separator', 'Chevron', '/', 'Slash']]],
  ['collapsible', [['Availability', 'enabled', 'disabled', 'disabled'], ['Mounting', 'Unmount closed children', 'retained', 'Retain closed children']]],
  ['toggle', [['Availability', 'enabled', 'disabled', 'disabled'], ['Label', 'text', 'icon', 'icon']]],
  ['toggle-group', [['Selection', 'single', 'multiple', 'multiple'], ['Availability', 'enabled', 'disabled', 'disabled'], ['Orientation', 'horizontal', 'vertical', 'vertical'], ['Direction', 'ltr', 'rtl', 'rtl']]],
  ['aspect-ratio', [['Ratio', 'wide', 'square', 'square'], ['Parent width', 'full', 'compact', 'compact'], ['Media fit', 'contain', 'cover', 'cover']]],
];

const escapeName = text => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
async function namedChoice(scope, field, displayed) {
  // Computed accessible name must contain both literals, without prescribing punctuation or ARIA technique.
  const name = new RegExp(`(?=.*\\b${escapeName(field)}\\b)(?=.*${escapeName(displayed)})`);
  const trigger = scope.getByRole('button', { name });
  assert.equal(await trigger.count(), 1, `${field} must include ${displayed}: ${await scope.ariaSnapshot()}`);
  assert.equal((await trigger.innerText()).trim(), displayed);
  return trigger;
}
async function restored(page, trigger) {
  await page.getByRole('menu').waitFor({ state: 'hidden' });
  await page.waitForFunction(element => element === document.activeElement, await trigger.elementHandle());
}

const site = await serveInputArtifact('out');
let browser;
try {
  browser = await chromium.launch({ channel: 'chrome' });
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  for (const theme of ['Light', 'Dark']) {
    for (const [component, fields] of consumers) {
      await page.goto(`${site.url}/${component}/`);
      await page.getByRole('button', { name: 'Toggle theme', exact: true }).click();
      await page.getByRole('menuitem', { name: theme, exact: true }).click();
      await page.locator(`html.${theme.toLowerCase()}`).waitFor();
      await page.getByRole('menu').waitFor({ state: 'hidden' });
      const scope = page.locator(`#${component}-playground`);
      for (const [field, initial, value, displayed] of fields) {
        await scope.getByRole('button', { name: 'Reset playground', exact: true }).click();
        const trigger = await namedChoice(scope, field, initial);
        await trigger.focus();
        await page.keyboard.press('Enter');
        const menu = page.getByRole('menu');
        assert.equal(await menu.getByRole('menuitemradio', { name: initial, exact: true }).getAttribute('aria-checked'), 'true');
        await page.keyboard.press('Escape');
        await restored(page, trigger);
        await choosePlaygroundOption(scope, field, value);
        const changed = await namedChoice(scope, field, displayed);
        if (component === 'accordion' && field === 'Expansion mode') {
          assert.ok(await (await namedChoice(scope, 'Single collapse', 'Allow closing')).isDisabled());
        }
        assert.ok(await changed.evaluate(el => el === document.activeElement), `${component}/${field}: selection restores actual focus`);
        await page.keyboard.press('Space');
        assert.equal(await menu.getByRole('menuitemradio', { name: displayed, exact: true }).getAttribute('aria-checked'), 'true');
        await page.keyboard.press('Escape');
        await restored(page, changed);
        await scope.getByRole('button', { name: 'Reset playground', exact: true }).click();
        await namedChoice(scope, field, initial);
      }
      console.log(`Passed ${theme}/${component}: ${fields.map(([label]) => label).join(', ')} initial/changed/reset names, checked selection, Enter/Space/Escape, restored focus`);
    }
    // Button-specific dependent disabled presentation and independent icon-only action name.
    await page.goto(`${site.url}/button/`);
    await page.locator(`html.${theme.toLowerCase()}`).waitFor();
    const scope = page.getByRole('region', { name: 'Usage playground', exact: true });
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 900 });
      await scope.getByRole('button', { name: 'Reset playground', exact: true }).click();
      await choosePlaygroundOption(scope, 'Icon placement', 'start');
      await choosePlaygroundOption(scope, 'Icon placement', 'end');
      const trailing = await namedChoice(scope, 'Icon placement', 'Trailing');
      await trailing.focus();
      await page.keyboard.press('Enter');
      await page.getByRole('menuitemradio', { name: 'Trailing', exact: true }).focus();
      await page.keyboard.press('ArrowDown');
      await page.waitForFunction(element => element === document.activeElement,
        await page.getByRole('menuitemradio', { name: 'Icon only', exact: true }).elementHandle());
      await page.keyboard.press('Space');
      await restored(page, playgroundChoice(scope, 'Icon placement'));
      await namedChoice(scope, 'Icon placement', 'Icon only');
      const action = scope.getByRole('region', { name: 'Live preview', exact: true }).getByRole('button', { name: 'Add item', exact: true });
      assert.equal(await action.innerText(), '');
      assert.equal(await action.locator('svg[aria-hidden=true]').count(), 1);
      await choosePlaygroundOption(scope, 'Size', 'icon');
      const disabled = await namedChoice(scope, 'Icon placement', 'Icon only');
      assert.ok(await disabled.isDisabled());
      const box = await disabled.boundingBox();
      await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
      assert.equal(await page.getByRole('menu').count(), 0, 'Disabled choice does not open');
      await scope.getByRole('textbox', { name: 'Label', exact: true }).focus();
      await page.keyboard.press('Tab');
      assert.ok(await scope.getByRole('checkbox', { name: 'Disabled', exact: true }).evaluate(el => el === document.activeElement), 'Tab skips disabled icon placement');
      await scope.getByRole('button', { name: 'Reset playground', exact: true }).click();
      await namedChoice(scope, 'Variant', 'default');
      await namedChoice(scope, 'Size', 'default');
      assert.equal(await (await namedChoice(scope, 'Icon placement', 'None')).isDisabled(), false);
    }
    await page.setViewportSize({ width: 1280, height: 720 });
  }
  assert.deepEqual(errors, []);
  console.log(`Passed ${consumers.length} built-page consumers / ${consumers.reduce((n, [, fields]) => n + fields.length, 0)} shared choices in both themes; Button disabled/icon names at desktop and narrow widths`);
} finally {
  await browser?.close();
  await site.close();
}
