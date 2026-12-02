import assert from 'node:assert/strict';

export const checkboxExamples = [
  ['checkbox-playground', 'Usage playground'],
  ['checkbox-select-all', 'Indeterminate select all'],
  ['checkbox-forms', 'Forms and disabled states'],
  ['checkbox-customization', 'Customization'],
];

export async function assertCheckboxExamples(page, theme) {
  const selectAll = page.getByRole('region', { name: 'Indeterminate select all', exact: true });
  const parent = selectAll.getByRole('checkbox', { name: 'Select all formats' });
  assert.equal(await parent.getAttribute('aria-checked'), 'mixed');
  assert.equal(await parent.locator('svg path').nth(0).evaluate(el => getComputedStyle(el).display), 'none');
  assert.equal(await parent.locator('svg path').nth(1).evaluate(el => getComputedStyle(el).display), 'block');
  await parent.focus();
  await page.keyboard.press('Space');
  for (const checkbox of await selectAll.getByRole('checkbox').all()) assert.equal(await checkbox.getAttribute('aria-checked'), 'true');
  await page.keyboard.press('Enter');
  assert.equal(await parent.getAttribute('aria-checked'), 'true');
  await selectAll.getByText('Select all formats', { exact: true }).click();
  for (const checkbox of await selectAll.getByRole('checkbox').all()) assert.equal(await checkbox.getAttribute('aria-checked'), 'false');
  await selectAll.locator('label').filter({ hasText: /^PDF$/ }).click();
  assert.equal(await parent.getAttribute('aria-checked'), 'mixed');

  const form = page.getByRole('region', { name: 'Forms and disabled states', exact: true }).locator('form');
  const weekly = form.getByRole('checkbox', { name: 'Weekly newsletter' });
  const terms = form.getByRole('checkbox', { name: 'Accept terms (required)' });
  assert.equal(await weekly.getAttribute('aria-checked'), 'true');
  assert.equal(await terms.getAttribute('aria-checked'), 'false');
  const disabled = form.getByRole('checkbox', { name: 'Unavailable option' });
  const disabledChecked = form.getByRole('checkbox', { name: 'Included in your plan' });
  for (const [checkbox, state] of [[disabled, 'false'], [disabledChecked, 'true']]) {
    assert.equal(await checkbox.isDisabled(), true);
    await checkbox.dispatchEvent('click');
    assert.equal(await checkbox.getAttribute('aria-checked'), state);
    assert.equal(await checkbox.evaluate(el => getComputedStyle(el).opacity), '0.5');
  }
  await form.getByRole('button', { name: 'Save preferences' }).click();
  assert.equal(await form.getByRole('status').innerText(), 'Not submitted.');
  assert.equal(await form.evaluate(el => el.checkValidity()), false);
  await terms.focus();
  await page.keyboard.press('Tab');
  assert.equal(await form.getByRole('button', { name: 'Save preferences' }).evaluate(el => el === document.activeElement), true, 'Tab skips both disabled controls');
  await page.keyboard.press('Shift+Tab');
  assert.equal(await terms.evaluate(el => el.matches(':focus-visible')), true);
  assert.equal(await terms.evaluate(el => getComputedStyle(el).outlineWidth), '2px');
  await page.keyboard.press('Enter');
  assert.equal(await terms.getAttribute('aria-checked'), 'false', 'Enter neither toggles nor submits');
  await page.keyboard.press('Space');
  await form.getByRole('button', { name: 'Save preferences' }).click();
  assert.equal(await form.getByRole('status').innerText(), 'Submitted: [["newsletter","weekly"],["terms","accepted"]]');
  await weekly.click();
  await form.getByRole('button', { name: 'Save preferences' }).click();
  assert.equal(await form.getByRole('status').innerText(), 'Submitted: [["terms","accepted"]]');
  await form.getByRole('button', { name: 'Reset form' }).click();
  await page.waitForFunction(el => el.getAttribute('aria-checked') === 'true', await weekly.elementHandle());
  assert.equal(await terms.getAttribute('aria-checked'), 'false');
  assert.equal(await form.getByRole('status').innerText(), 'Not submitted.');

  const custom = page.getByRole('checkbox', { name: 'Mark as reviewed' });
  const style = await custom.evaluate(el => {
    const css = getComputedStyle(el);
    return { width: css.width, height: css.height, border: css.borderTopStyle, radius: css.borderRadius, background: css.backgroundColor };
  });
  assert.deepEqual(style, { width: '24px', height: '24px', border: 'dashed', radius: '0px', background: theme === 'dark' ? 'rgb(255, 233, 122)' : 'rgb(18, 18, 18)' });
  await custom.evaluate(el => el.style.setProperty('--primary', '300 100% 50%'));
  assert.equal(await custom.evaluate(el => getComputedStyle(el).backgroundColor), style.background);
}
