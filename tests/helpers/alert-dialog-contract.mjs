import assert from 'node:assert/strict';

export const alertTitle = 'Are you absolutely sure?';
export const alertDescription = 'This action cannot be undone. This will permanently delete your workspace and its saved notes.';

export async function assertAlertBounds(page) {
  const dialog = page.getByRole('alertdialog');
  const box = await dialog.boundingBox();
  const viewport = page.viewportSize();
  assert.ok(box.x >= 15 && box.x + box.width <= viewport.width - 15, 'Viewport gutter');
  assert.ok(box.y >= 15 && box.y + box.height <= viewport.height - 15, 'Viewport height boundary');
}

export async function assertAlertDialog(page, { theme = 'light', title = alertTitle, description = alertDescription, scope = page } = {}) {
  const trigger = scope.getByRole('button', { name: 'Delete workspace', exact: true, includeHidden: true });
  await trigger.focus();
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('alertdialog', { name: title, exact: true });
  await dialog.waitFor();
  assert.equal(await dialog.evaluate(el => el.parentElement === document.body), true);
  assert.equal(await dialog.evaluate(el => document.getElementById(el.getAttribute('aria-describedby'))?.textContent), description);
  assert.equal(await dialog.evaluate(el => document.getElementById(el.getAttribute('aria-labelledby'))?.textContent), title);
  assert.equal(await dialog.getAttribute('data-yads-alert-dialog-theme'), theme);
  assert.equal(await dialog.evaluate(el => getComputedStyle(el).backgroundColor), theme === 'dark' ? 'rgb(32, 34, 29)' : 'rgb(247, 247, 239)');
  assert.equal(await dialog.evaluate(el => getComputedStyle(el).color), theme === 'dark' ? 'rgb(238, 238, 226)' : 'rgb(18, 18, 18)');
  assert.match(await dialog.evaluate(el => getComputedStyle(el).fontFamily), /JetBrains Mono/);
  await page.evaluate(() => document.fonts.ready);
  assert.equal(await page.evaluate(() => document.fonts.check('14px "JetBrains Mono Variable"')), true);
  assert.equal(await trigger.evaluate(el => !!el.closest('[aria-hidden="true"]')), true);
  assert.equal(await page.evaluate(() => getComputedStyle(document.body).pointerEvents), 'none');
  const cancel = dialog.getByRole('button', { name: 'Cancel', exact: true });
  const action = dialog.getByRole('button', { name: 'Continue', exact: true });
  assert.equal(await cancel.evaluate(el => el === document.activeElement), true, 'Safe cancel autofocus');
  assert.equal(await cancel.evaluate(el => getComputedStyle(el).outlineWidth), '2px', 'Visible keyboard focus');
  assert.ok((await cancel.boundingBox()).height >= 44);
  await page.keyboard.press('Shift+Tab');
  assert.equal(await action.evaluate(el => el === document.activeElement), true);
  await page.keyboard.press('Tab');
  assert.equal(await cancel.evaluate(el => el === document.activeElement), true);
  await trigger.evaluate(el => el.focus());
  assert.equal(await dialog.evaluate(el => el.contains(document.activeElement)), true, 'Background cannot take focus');
  assert.equal(await dialog.evaluate(el => getComputedStyle(el).animationName), 'none', 'Reduced motion');
  await assertAlertBounds(page);
  await page.waitForTimeout(100); // Radix defers its document outside-pointer listener.
  await page.mouse.click(4, 4);
  assert.equal(await dialog.count(), 1, 'Outside click cannot dismiss');
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'detached' });
  await page.waitForFunction(el => el === document.activeElement, await trigger.elementHandle());
  await trigger.click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Cancel', exact: true }).click();
  await dialog.waitFor({ state: 'detached' });
  await page.waitForFunction(el => el === document.activeElement, await trigger.elementHandle());
  await trigger.click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Continue', exact: true }).click();
  await dialog.waitFor({ state: 'detached' });
  await page.waitForFunction(el => el === document.activeElement, await trigger.elementHandle());
  assert.notEqual(await page.evaluate(() => getComputedStyle(document.body).pointerEvents), 'none');
}

export async function assertControlledAlert(page, scope = page) {
  const trigger = scope.getByRole('button', { name: 'Review deletion', exact: true });
  await trigger.click();
  let dialog = page.getByRole('alertdialog');
  await dialog.waitFor();
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'detached' });
  assert.equal(await scope.getByRole('status').filter({ hasText: 'Spring launch' }).innerText(), 'Spring launch is unchanged.');
  await trigger.click();
  dialog = page.getByRole('alertdialog');
  await dialog.getByRole('button', { name: 'Cancel' }).click();
  assert.equal(await scope.getByRole('status').filter({ hasText: 'Spring launch' }).innerText(), 'Spring launch is unchanged.');
  await trigger.click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Delete project' }).click();
  await page.getByRole('alertdialog').waitFor({ state: 'detached' });
  assert.equal(await scope.getByRole('status').filter({ hasText: 'Spring launch' }).innerText(), 'Spring launch deleted locally.');
  await page.waitForFunction(el => el === document.activeElement, await trigger.elementHandle());
  await scope.getByRole('button', { name: 'Reset local result' }).click();
}

export async function assertAsyncAlert(page, scope = page) {
  const trigger = scope.getByRole('button', { name: 'Try async deletion' });
  await trigger.click();
  let dialog = page.getByRole('alertdialog');
  await dialog.getByRole('button', { name: 'Delete reports' }).click();
  assert.equal(await dialog.getByRole('button', { name: 'Deleting…' }).isDisabled(), true);
  assert.equal(await dialog.getAttribute('aria-busy'), 'true');
  await dialog.getByRole('alert').waitFor();
  assert.match(await dialog.getByRole('alert').innerText(), /Deletion failed locally/);
  assert.equal(await dialog.getAttribute('aria-busy'), 'false');
  await dialog.getByRole('checkbox').uncheck();
  // Escape/cancel during pending invalidate work, including after reopening.
  await dialog.getByRole('button', { name: 'Delete reports' }).click();
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'detached' });
  await trigger.click();
  await page.waitForTimeout(700);
  assert.equal(await page.getByRole('alertdialog').count(), 1, 'Stale attempt does not close reopened dialog');
  assert.equal(await scope.getByRole('status', { includeHidden: true }).filter({ hasText: 'Reports' }).innerText(), 'Reports are unchanged.');
  dialog = page.getByRole('alertdialog');
  await dialog.getByRole('button', { name: 'Delete reports' }).click();
  await dialog.getByRole('button', { name: 'Cancel' }).click();
  await dialog.waitFor({ state: 'detached' });
  await page.waitForTimeout(700);
  assert.equal(await scope.getByRole('status').filter({ hasText: 'Reports' }).innerText(), 'Reports are unchanged.');
  await trigger.click();
  await page.getByRole('alertdialog').getByRole('button', { name: 'Delete reports' }).click();
  await page.getByRole('alertdialog').waitFor({ state: 'detached' });
  assert.equal(await scope.getByRole('status').filter({ hasText: 'Reports' }).innerText(), 'Reports deleted locally.');
  await page.waitForFunction(el => el === document.activeElement, await trigger.elementHandle());
}
