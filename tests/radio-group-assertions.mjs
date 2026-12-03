import assert from 'node:assert/strict';

export async function assertRadioGroupContract(page) {
  const native = page.getByRole('region', { name: 'Native contract', exact: true });
  const composed = native.getByRole('radiogroup', { name: 'Composed selection', exact: true });
  assert.equal(await composed.evaluate(el => el.tagName), 'SECTION');
  const composedItem = composed.getByRole('radio', { name: 'Composed option', exact: true });
  assert.equal(await composedItem.getAttribute('data-child'), 'preserved');
  assert.equal(await composedItem.locator('[aria-hidden=true]').count(), 1);
  const group = native.getByRole('radiogroup', { name: 'Native selection', exact: true });
  const alpha = group.getByRole('radio', { name: 'Alpha', exact: true });
  const charlie = group.getByRole('radio', { name: 'Charlie', exact: true });
  const selected = async (radio) => {
    await radio.and(page.locator('[aria-checked=true]')).waitFor();
    assert.equal(await radio.getAttribute('aria-checked'), 'true');
  };
  await native.getByRole('button', { name: 'Focus forwarded ref' }).click();
  assert.ok(await alpha.evaluate(el => el === document.activeElement));
  assert.equal(await native.locator('[data-events]').innerText(), 'forwarded');
  assert.equal(await group.getAttribute('class').then(value => value.includes('consumer-root')), true);
  assert.equal(await alpha.evaluate(el => el.style.borderWidth), '2px');
  await native.getByRole('button', { name: 'Before group' }).focus();
  await page.keyboard.press('Tab');
  assert.ok(await alpha.evaluate(el => el === document.activeElement));
  assert.equal(await alpha.evaluate(el => getComputedStyle(el).outlineWidth), '2px');
  await page.keyboard.down('ArrowDown');
  await selected(charlie);
  await page.keyboard.up('ArrowDown');
  assert.ok(await charlie.evaluate(el => el === document.activeElement), 'Arrows skip disabled item');
  assert.equal(await group.locator('[role=radio][aria-checked=true]').count(), 1);
  await page.keyboard.press('Tab');
  assert.ok(await native.getByRole('button', { name: 'After group' }).evaluate(el => el === document.activeElement));
  await page.keyboard.press('Shift+Tab');
  assert.ok(await charlie.evaluate(el => el === document.activeElement));
  await page.keyboard.press('Shift+Tab');
  assert.ok(await native.getByRole('button', { name: 'Before group' }).evaluate(el => el === document.activeElement));
  await alpha.focus();
  await page.keyboard.press('Space');
  await selected(alpha);
  assert.equal(await native.locator('[data-events]').innerText(), 'clicked');
  await native.locator('label[for=native-c]').click();
  await selected(charlie);
  const controlled = native.getByRole('radiogroup', { name: 'Controlled selection', exact: true });
  await controlled.getByRole('radio', { name: 'Controlled Charlie' }).click();
  await selected(controlled.getByRole('radio', { name: 'Controlled Charlie' }));
  assert.ok(await native.getByRole('radio', { name: 'Unavailable', exact: true }).isDisabled());
  await native.getByRole('button', { name: 'Submit contract' }).click();
  assert.equal(await native.locator('[data-submitted]').innerText(), '', 'Actual browser validation blocks empty required group');
  assert.equal(await native.locator('form').evaluate(el => el.checkValidity()), false);
  await native.getByRole('radio', { name: 'Required yes' }).focus();
  await page.keyboard.press('Space');
  const external = native.getByRole('radiogroup', { name: 'External selection', exact: true });
  await external.getByRole('radio', { name: 'External Charlie' }).click();
  await native.getByRole('button', { name: 'Submit contract' }).click();
  assert.deepEqual(JSON.parse(await native.locator('[data-submitted]').innerText()), { selection: 'c', controlled: 'c', required: 'yes', external: 'c' });
  await native.getByRole('button', { name: 'Reset contract' }).click();
  await selected(alpha);
  await selected(controlled.getByRole('radio', { name: 'Controlled Alpha' }));
  await selected(external.getByRole('radio', { name: 'External Alpha' }));
  assert.equal(await native.getByRole('radio', { name: 'Required yes' }).getAttribute('aria-checked'), 'false');
  assert.deepEqual(await native.locator('form').evaluate(el => Object.fromEntries(new FormData(el))), { selection: 'a', controlled: 'a', external: 'a' });
  for (const [orientation, wrong, right] of [['Horizontal', 'ArrowDown', 'ArrowRight'], ['Vertical', 'ArrowRight', 'ArrowDown']]) {
    const oriented = native.getByRole('radiogroup', { name: `${orientation} selection`, exact: true });
    const first = oriented.getByRole('radio').first();
    await first.focus(); await page.keyboard.press(wrong); await selected(first);
    await page.keyboard.down(right); await selected(oriented.getByRole('radio').last()); await page.keyboard.up(right);
    await page.keyboard.down(right); await selected(first); await page.keyboard.up(right); // default loop=true
  }
}
