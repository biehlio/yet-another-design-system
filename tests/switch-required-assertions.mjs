import assert from 'node:assert/strict';

export async function assertSwitchRequired(page, scope) {
  const toggle = scope.getByRole('switch', {
    name: 'Enable safety alerts',
    exact: true,
  });
  const submit = scope.getByRole('button', {
    name: 'Submit required setting',
    exact: true,
  });
  const disabled = scope.getByRole('checkbox', {
    name: 'Disable required setting',
    exact: true,
  });
  const form = scope.locator('form');
  const result = scope.getByRole('status');
  await form.evaluate((node) => {
    node.dataset.submissions = '0';
    node.dataset.invalids = '0';
    node.addEventListener('submit', () => {
      node.dataset.submissions = String(Number(node.dataset.submissions) + 1);
    });
    node.addEventListener(
      'invalid',
      (event) => {
        node.dataset.invalids = String(Number(node.dataset.invalids) + 1);
        node.dataset.valueMissing = String(event.target.validity.valueMissing);
      },
      true,
    );
  });
  assert.equal(await toggle.getAttribute('aria-checked'), 'false');
  await submit.click();
  assert.equal(
    await form.getAttribute('data-submissions'),
    '0',
    'Native validation blocks the submit event',
  );
  assert.equal(
    await form.getAttribute('data-invalids'),
    '1',
    'Real browser constraint validation fires invalid',
  );
  assert.equal(await form.getAttribute('data-value-missing'), 'true');
  assert.equal(
    await scope.getByRole('alert').innerText(),
    'Enable safety alerts before submitting, or disable this setting to exclude it.',
  );
  assert.equal(
    await toggle.evaluate((node) => node === document.activeElement),
    true,
    'Invalid focus goes to the visible switch, not the hidden checkbox',
  );
  assert.equal(await toggle.getAttribute('aria-invalid'), 'true');
  assert.equal(
    await toggle.evaluate((node) =>
      node
        .getAttribute('aria-describedby')
        .split(' ')
        .map((id) => document.getElementById(id).textContent)
        .join(' '),
    ),
    'Required while enabled. Disabled settings are excluded from validation and submission. Enable safety alerts before submitting, or disable this setting to exclude it.',
  );
  assert.equal(await result.innerText(), 'Submission blocked.');
  await page.keyboard.press('Space');
  assert.equal(await toggle.getAttribute('aria-checked'), 'true');
  await scope.getByRole('alert').waitFor({ state: 'hidden' });
  await submit.click();
  assert.equal(await form.getAttribute('data-submissions'), '1');
  assert.equal(
    await result.innerText(),
    'Submitted FormData: [["safety","on"]]',
  );
  await toggle.click();
  await submit.click();
  assert.equal(await form.getAttribute('data-submissions'), '1');
  assert.equal(await form.getAttribute('data-invalids'), '2');
  await disabled.check();
  assert.ok(await toggle.isDisabled());
  await scope.getByRole('alert').waitFor({ state: 'hidden' });
  await disabled.focus();
  await page.keyboard.press('Tab');
  assert.equal(
    await submit.evaluate((node) => node === document.activeElement),
    true,
  );
  await submit.click();
  assert.equal(await form.getAttribute('data-submissions'), '2');
  assert.equal(
    await form.getAttribute('data-invalids'),
    '2',
    'Disabled required setting is excluded from validation',
  );
  assert.equal(await result.innerText(), 'Submitted FormData: []');
  await disabled.uncheck();
  await submit.click();
  assert.equal(await form.getAttribute('data-submissions'), '2');
  assert.equal(await form.getAttribute('data-invalids'), '3');
  assert.equal(
    await toggle.evaluate((node) => node === document.activeElement),
    true,
  );
  await page.keyboard.press('Space');
  assert.equal(await toggle.getAttribute('aria-checked'), 'true');
  await disabled.check();
  await submit.click();
  assert.equal(await form.getAttribute('data-submissions'), '3');
  assert.equal(await form.getAttribute('data-invalids'), '3');
  assert.equal(
    await result.innerText(),
    'Submitted FormData: []',
    'Even a checked required control is omitted when disabled',
  );
}
