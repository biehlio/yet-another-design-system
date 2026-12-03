import assert from 'node:assert/strict';

/** Radix selection, relationships and roving focus in docs and fresh copied modules. */
export async function verifyTabsKeyboard(page, scope, { orientation = 'horizontal', activation = 'automatic' } = {}) {
  const overview = scope.getByRole('tab', { name: 'Overview', exact: true });
  const activity = scope.getByRole('tab', { name: 'Activity', exact: true });
  const access = scope.getByRole('tab', { name: 'Access', exact: true });
  const list = scope.getByRole('tablist');
  assert.equal(await list.getAttribute('aria-orientation'), orientation);
  assert.ok(await access.isDisabled());
  await overview.click();
  await overview.focus();
  assert.equal(await overview.getAttribute('aria-selected'), 'true');
  const next = orientation === 'vertical' ? 'ArrowDown' : 'ArrowRight';
  const other = orientation === 'vertical' ? 'ArrowRight' : 'ArrowDown';
  async function focused(target) {
    await page.waitForFunction(el => document.activeElement === el, await target.elementHandle());
  }
  await overview.press(other);
  await focused(overview);
  await overview.press(next);
  await focused(activity);
  assert.equal(await overview.getAttribute('aria-selected'), activation === 'manual' ? 'true' : 'false');
  if (activation === 'manual') await activity.press('Enter');
  assert.equal(await activity.getAttribute('aria-selected'), 'true');
  assert.equal(await activity.getAttribute('tabindex'), '0');
  assert.equal(await overview.getAttribute('tabindex'), '-1');
  const panel = scope.getByRole('tabpanel');
  assert.equal(await panel.getAttribute('id'), await activity.getAttribute('aria-controls'));
  assert.equal(await panel.getAttribute('aria-labelledby'), await activity.getAttribute('id'));
  for (const trigger of [overview, activity, access]) {
    const id = await trigger.getAttribute('aria-controls');
    // Hidden panel wrappers still provide valid ID references, even without children.
    assert.equal(await page.evaluate(value => document.getElementById(value)?.getAttribute('aria-labelledby'), id), await trigger.getAttribute('id'));
  }
  await activity.press(next);
  await focused(overview);
  assert.ok(await overview.evaluate(el => el.matches(':focus-visible')));
  assert.equal(await overview.evaluate(el => getComputedStyle(el).outlineWidth), '2px');
  await overview.press('End'); await focused(activity);
  await activity.press('Home'); await focused(overview);
  await overview.press('Space');
  assert.equal(await overview.getAttribute('aria-selected'), 'true');
  await overview.press('Tab');
  await focused(scope.getByRole('tabpanel'));
  await page.keyboard.press('Shift+Tab');
  await focused(overview);
}

export async function verifyTabsExamples(page, account, retained, custom) {
  const name = account.getByRole('textbox', { name: 'Display name' });
  await account.locator('label').click();
  assert.ok(await name.evaluate(el => el === document.activeElement));
  await name.fill('Installed');
  await account.getByRole('button', { name: 'Save account' }).click();
  await account.getByRole('status').filter({ hasText: 'Saved locally: Installed' }).waitFor();
  await account.getByRole('tab', { name: 'Password' }).click();
  assert.equal(await name.count(), 0, 'Default inactive children unmount');
  const password = account.locator('input[type=password]');
  await password.fill('short');
  await account.getByRole('button', { name: 'Check password' }).click();
  assert.equal(await password.evaluate(el => el.validity.valid), false);
  await password.fill('long-password');
  await account.getByRole('button', { name: 'Check password' }).click();
  await account.getByRole('status').filter({ hasText: 'Password checked locally' }).waitFor();
  await account.getByRole('tab', { name: 'Account', exact: true }).click();
  assert.equal(await name.inputValue(), 'Alex');
  const note = retained.getByRole('textbox', { name: 'Retained note' });
  await note.fill('Retained edit');
  await retained.getByRole('tab', { name: 'Review' }).click();
  assert.equal(await note.count(), 0, 'Inactive forceMount input is absent from accessibility tree');
  assert.equal(await retained.locator('input').count(), 1, 'But remains in DOM');
  assert.equal(await retained.locator('input').isVisible(), false);
  await retained.getByRole('tab', { name: 'Review' }).press('Tab');
  assert.ok(await retained.getByRole('tabpanel').evaluate(el => el === document.activeElement), 'Hidden input is skipped');
  await retained.getByRole('tab', { name: 'Draft' }).click();
  assert.equal(await note.inputValue(), 'Retained edit');
  const first = custom.getByRole('tab', { name: 'Overview', exact: true });
  const second = custom.getByRole('tab', { name: 'Activity', exact: true });
  await first.click(); await first.focus(); await first.press('ArrowDown');
  await page.waitForFunction(el => el === document.activeElement, await second.elementHandle());
  assert.equal(await first.getAttribute('aria-selected'), 'true', 'Manual mode leaves selection');
  await second.press('ArrowDown');
  assert.ok(await second.evaluate(el => el === document.activeElement), 'loop=false stops at end');
  await second.press('Space');
  assert.equal(await second.getAttribute('aria-selected'), 'true');
  assert.equal(await second.evaluate(el => getComputedStyle(el).backgroundColor), 'rgb(201, 232, 195)');
  assert.equal(await second.evaluate(el => getComputedStyle(el).borderTopStyle), 'dashed');
}
