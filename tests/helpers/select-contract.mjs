import assert from 'node:assert/strict';

/** Exercise actual Radix keyboard/portal behavior, shared by docs and copied modules. */
export async function verifySelectKeyboard(page, trigger) {
  await trigger.focus();
  await trigger.press('ArrowDown');
  const list = page.getByRole('listbox');
  async function focused(name) {
    await page.waitForFunction(el => el === document.activeElement, await page.getByRole('option', { name, exact: true }).elementHandle());
  }
  await list.waitFor();
  assert.equal(await trigger.getAttribute('aria-expanded'), 'true');
  assert.equal(await page.getByRole('option', { name: 'Blueberry (unavailable)', exact: true }).getAttribute('aria-disabled'), 'true');
  await page.keyboard.press('Home');
  await focused('Apple');
  await page.keyboard.press('ArrowDown');
  await focused('Banana');
  await page.keyboard.press('ArrowDown');
  await focused('Carrot');
  assert.ok(await page.getByRole('option', { name: 'Carrot', exact: true }).evaluate(el => el === document.activeElement), 'Arrows skip disabled Blueberry');
  await page.keyboard.press('End');
  await focused('Pepper');
  assert.ok(await page.getByRole('option', { name: 'Pepper', exact: true }).evaluate(el => el === document.activeElement));
  await page.keyboard.press('Tab');
  assert.ok(await page.getByRole('option', { name: 'Pepper', exact: true }).evaluate(el => el === document.activeElement), 'Tab is prevented in open listbox');
  await page.keyboard.type('ban');
  await focused('Banana');
  assert.ok(await page.getByRole('option', { name: 'Banana', exact: true }).evaluate(el => el === document.activeElement), 'Open typeahead');
  await page.keyboard.press('Enter');
  await list.waitFor({ state: 'hidden' });
  await page.waitForFunction(el => el === document.activeElement, await trigger.elementHandle());
  assert.equal(await trigger.innerText(), 'Banana');
  assert.ok(await trigger.evaluate(el => el === document.activeElement), 'Selection returns trigger focus');
  await trigger.press('Space');
  await list.waitFor();
  await page.keyboard.press('End');
  await focused('Pepper');
  await page.keyboard.press('Escape');
  await list.waitFor({ state: 'hidden' });
  await page.waitForFunction(el => el === document.activeElement, await trigger.elementHandle());
  assert.equal(await trigger.innerText(), 'Banana', 'Escape does not commit focused option');
  assert.ok(await trigger.evaluate(el => el === document.activeElement), 'Escape returns trigger focus');
  await trigger.press('c');
  await page.waitForFunction(el => el.textContent === 'Carrot', await trigger.elementHandle());
  await trigger.click();
  await page.getByRole('option', { name: 'Apple', exact: true }).click();
  assert.equal(await trigger.innerText(), 'Apple', 'Pointer selection');
}

export async function verifySelectForm(page, section) {
  const trigger = section.getByRole('combobox');
  await trigger.focus();
  await trigger.press('ArrowDown');
  await page.keyboard.press('End');
  await page.waitForFunction(el => el === document.activeElement, await page.getByRole('option', { name: 'Pepper', exact: true }).elementHandle());
  await page.keyboard.press('Enter');
  assert.equal(await trigger.innerText(), 'Pepper');
  await section.getByRole('button', { name: 'Save choice', exact: true }).click();
  await section.locator('form').getByRole('status').filter({ hasText: 'Submitted locally: pepper' }).waitFor();
  await section.getByRole('button', { name: 'Reset form', exact: true }).click();
  await page.waitForFunction(el => el.textContent === 'Apple', await trigger.elementHandle());
  assert.equal(await section.locator('form').getByRole('status').innerText(), '');
  assert.deepEqual(await section.locator('form').evaluate(form => Object.fromEntries(new FormData(form))), { produce: 'apple' });
}
