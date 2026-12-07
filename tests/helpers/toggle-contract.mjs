import assert from 'node:assert/strict';

export async function verifyFormatting(scope) {
  const toggle = scope.getByRole('button', { name: 'Italic', exact: true });
  assert.equal(await toggle.getAttribute('aria-pressed'), 'false');
  await toggle.focus();
  await toggle.press('Enter');
  assert.equal(await toggle.getAttribute('aria-pressed'), 'true');
  assert.match(await scope.getByRole('status').filter({ hasText: /^Italic:/ }).innerText(), /Italic: on/);
  assert.equal(await scope.getByText('A note from the workshop.', { exact: true }).evaluate(el => getComputedStyle(el).fontStyle), 'italic');
  await toggle.press('Space');
  assert.equal(await toggle.getAttribute('aria-pressed'), 'false');
  assert.ok(await toggle.evaluate(el => el === document.activeElement));
  assert.equal(await toggle.evaluate(el => getComputedStyle(el).outlineWidth), '2px');
}
export async function verifyExamples(uncontrolled, customization) {
  const bold = uncontrolled.getByRole('button', { name: 'Bold', exact: true });
  assert.equal(await bold.getAttribute('aria-pressed'), 'true');
  await bold.click();
  assert.equal(await bold.getAttribute('aria-pressed'), 'false');
  await bold.press('Space');
  assert.equal(await bold.getAttribute('aria-pressed'), 'true');
  const disabled = uncontrolled.getByRole('button', { name: 'Underline', exact: true });
  assert.ok(await disabled.isDisabled());
  await bold.focus();
  await bold.press('Tab');
  assert.ok(await uncontrolled.getByRole('button', { name: /^Keep annotations/ }).evaluate(el => el === document.activeElement));
  const toggle = customization.getByRole('button', { name: 'Annotations', exact: true });
  await customization.getByRole('button', { name: 'Focus annotations' }).click();
  assert.ok(await toggle.evaluate(el => el === document.activeElement));
  assert.equal(await toggle.getAttribute('title'), 'Review annotations');
  assert.equal(await toggle.evaluate(el => getComputedStyle(el).borderInlineStartWidth), '4px');
  const status = customization.getByRole('status').filter({ hasText: /^Activations:/ });
  const initialClicks = Number((await status.innerText()).split(': ')[1]);
  await toggle.press('Enter');
  assert.equal(await toggle.getAttribute('aria-pressed'), 'true');
  assert.equal(await status.innerText(), `Activations: ${initialClicks + 1}`);
  await toggle.press('Space');
  assert.equal(await toggle.getAttribute('aria-pressed'), 'false');
  assert.equal(await status.innerText(), `Activations: ${initialClicks + 2}`);
}
