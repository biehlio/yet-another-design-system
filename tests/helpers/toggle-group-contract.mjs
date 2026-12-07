import assert from 'node:assert/strict';
import { choosePlaygroundOption } from './playground-choice.mjs';

export async function chooseGroupOption(scope, label, value) {
  await choosePlaygroundOption(scope, label, value);
  // Menu closing restores focus asynchronously; do not race the next keyboard probe.
  await assertFocus(scope.getByRole('button', { name: label, exact: true }));
}

export async function verifySingle(group) {
  const notes = group.getByRole('radio', { name: 'Notes', exact: true });
  const warnings = group.getByRole('radio', { name: 'Warnings', exact: true });
  assert.equal(await notes.getAttribute('type'), 'button');
  assert.equal(await notes.getAttribute('aria-pressed'), null);
  assert.equal(await notes.getAttribute('aria-checked'), 'true');
  await notes.press('Space');
  assert.equal(await notes.getAttribute('aria-checked'), 'false', 'Single clears to empty');
  await notes.press('Enter');
  assert.equal(await notes.getAttribute('aria-checked'), 'true');
  await notes.press('End');
  await assertFocus(warnings);
  assert.equal(await notes.getAttribute('aria-checked'), 'true', 'Focus is not selection');
  await warnings.press('Enter');
  assert.equal(await warnings.getAttribute('aria-checked'), 'true');
  assert.equal(await notes.getAttribute('aria-checked'), 'false');
  await warnings.press('Home');
  await assertFocus(notes);
  await notes.press('Enter');
}
export async function verifyMultiple(group) {
  const notes = group.getByRole('button', { name: 'Notes', exact: true });
  const warnings = group.getByRole('button', { name: 'Warnings', exact: true });
  assert.equal(await notes.getAttribute('aria-pressed'), 'true');
  await warnings.click();
  assert.equal(await notes.getAttribute('aria-pressed'), 'true');
  assert.equal(await warnings.getAttribute('aria-pressed'), 'true');
  await notes.click();
  await warnings.press('Space');
  assert.equal(await notes.getAttribute('aria-pressed'), 'false');
  assert.equal(await warnings.getAttribute('aria-pressed'), 'false', 'Multiple clears to empty');
  await notes.press('Enter');
}
export async function verifyExamples(uncontrolled, customization) {
  const group = uncontrolled.getByRole('toolbar', { name: 'Review tools', exact: true });
  await verifyMultiple(group);
  const notes = group.getByRole('button', { name: 'Notes', exact: true });
  const warnings = group.getByRole('button', { name: 'Warnings', exact: true });
  assert.ok(await group.getByRole('button', { name: 'Guides', exact: true }).isDisabled());
  await notes.press('ArrowRight');
  await warnings.waitFor();
  // Radix schedules focus after the key event.
  await assertFocus(warnings);
  const locked = uncontrolled.getByRole('radiogroup', { name: 'Unavailable tools', exact: true });
  for (const item of await locked.getByRole('radio').all()) assert.ok(await item.isDisabled());
  assert.equal(await locked.getByRole('radio', { name: 'Notes' }).getAttribute('aria-checked'), 'true');
  const item = customization.getByRole('button', { name: 'Annotations', exact: true });
  await customization.getByRole('button', { name: 'Focus annotations' }).click();
  assert.ok(await item.evaluate(el => el === document.activeElement));
  assert.equal(await item.getAttribute('title'), 'Forwarded title');
  assert.equal(await item.evaluate(el => getComputedStyle(el).borderInlineStartWidth), '4px');
  const status = customization.getByRole('status').filter({ hasText: /^Activations:/ });
  const initial = Number((await status.innerText()).split(': ')[1]);
  await item.press('Enter');
  assert.equal(await item.getAttribute('aria-pressed'), 'true');
  await item.press('Space');
  assert.equal(await item.getAttribute('aria-pressed'), 'false');
  assert.equal(await status.innerText(), `Activations: ${initial + 2}`);
}
export async function assertFocus(item) {
  await item.page().waitForFunction(el => el === document.activeElement, await item.elementHandle());
}
export async function verifyNavigation(group, { vertical = false, rtl = false, loop = true, roving = true } = {}) {
  const items = group.locator('button:not(:disabled)');
  const first = items.first(), last = items.last();
  await first.focus();
  if (!roving) {
    await first.press('End');
    assert.ok(await first.evaluate(el => el === document.activeElement));
    await first.press('Tab');
    await assertFocus(items.nth(1));
    await items.nth(1).press('Shift+Tab');
    await assertFocus(first);
    return;
  }
  const next = vertical ? 'ArrowDown' : rtl ? 'ArrowLeft' : 'ArrowRight';
  const previous = vertical ? 'ArrowUp' : rtl ? 'ArrowRight' : 'ArrowLeft';
  await first.press(vertical ? 'ArrowRight' : 'ArrowDown');
  assert.ok(await first.evaluate(el => el === document.activeElement), 'Wrong-axis arrow does not move focus');
  await first.press('End'); await assertFocus(last);
  await last.press(next); await assertFocus(loop ? first : last);
  await first.press('Home'); await assertFocus(first);
  await first.press(previous); await assertFocus(loop ? last : first);
  await first.focus();
  await first.press(next); await assertFocus(items.nth(1));
  assert.equal(await items.nth(1).evaluate(el => getComputedStyle(el).outlineWidth), '2px');
  const outlineClear = await items.nth(1).evaluate(el => {
    const rect = el.getBoundingClientRect();
    for (let parent = el.parentElement; parent; parent = parent.parentElement) {
      const style = getComputedStyle(parent), boundary = parent.getBoundingClientRect();
      if (['hidden', 'clip', 'auto', 'scroll'].includes(style.overflowX) && (rect.left - 4 < boundary.left || rect.right + 4 > boundary.right)) return false;
      if (['hidden', 'clip', 'auto', 'scroll'].includes(style.overflowY) && (rect.top - 4 < boundary.top || rect.bottom + 4 > boundary.bottom)) return false;
    }
    return true;
  });
  assert.ok(outlineClear, 'Focus outline is not clipped');
}
