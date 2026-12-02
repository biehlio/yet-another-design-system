import assert from 'node:assert/strict';

// Public state + actual browser successful controls, shared with copied modules.
export async function assertSwitchReset(page, scope, controlled = false) {
  const form = scope.locator('form');
  const on = scope.getByRole('switch', { name: 'Initially on', exact: true });
  const off = scope.getByRole('switch', { name: 'Initially off', exact: true });
  const reset = scope.getByRole('button', {
    name: 'Reset settings',
    exact: true,
  });
  async function state(initial) {
    await page.waitForFunction(
      ({ onId, offId, initial }) =>
        document.getElementById(onId)?.getAttribute('aria-checked') ===
          String(initial) &&
        document.getElementById(offId)?.getAttribute('aria-checked') ===
          String(!initial),
      {
        onId: await on.getAttribute('id'),
        offId: await off.getAttribute('id'),
        initial,
      },
    );
    if (controlled)
      assert.equal(
        await scope
          .getByRole('status', { name: 'Parent state', exact: true })
          .innerText(),
        initial
          ? 'Parent state: on=true, off=false'
          : 'Parent state: on=false, off=true',
      );
    const expected = initial
      ? [['initialOn', 'on']]
      : [['initialOff', 'weekly']];
    assert.deepEqual(
      await form.evaluate((node) => Array.from(new FormData(node).entries())),
      expected,
    );
    await scope
      .getByRole('button', { name: 'Submit settings', exact: true })
      .click();
    assert.equal(
      await scope
        .getByRole('status', { name: 'Form result', exact: true })
        .innerText(),
      'Submitted FormData: ' + JSON.stringify(expected),
    );
  }
  await state(true);
  // Includes reset-already-initial, repeated resets and both change directions.
  await reset.click();
  await state(true);
  for (let i = 0; i < 2; i++) {
    await scope.getByText('Initially on', { exact: true }).click();
    await off.focus();
    await page.keyboard.press('Space');
    await state(false);
    await reset.click();
    await state(true);
    await reset.click();
    await state(true);
  }
}

export async function assertSwitchExternal(page, scope) {
  const toggle = scope.getByRole('switch', {
    name: 'External safety alerts',
    exact: true,
  });
  const form = scope.locator('form');
  const submit = scope.getByRole('button', {
    name: 'Submit external setting',
    exact: true,
  });
  const reset = scope.getByRole('button', {
    name: 'Reset external setting',
    exact: true,
  });
  const result = scope.getByRole('status', {
    name: 'Form result',
    exact: true,
  });
  assert.equal(
    await toggle.evaluate((node) => node.closest('form')),
    null,
    'Actually outside the form',
  );
  assert.equal(
    await form.evaluate(
      (node) => node.elements.namedItem('externalSafety')?.form === node,
    ),
    true,
    'Native successful control belongs to this form',
  );
  await form.evaluate((node) => {
    node.dataset.submits = '0';
    node.addEventListener('submit', () => {
      node.dataset.submits = String(Number(node.dataset.submits) + 1);
    });
  });
  for (let i = 0; i < 2; i++) {
    await submit.click();
    assert.equal(await form.getAttribute('data-submits'), String(i));
    assert.equal(await result.innerText(), 'Submission blocked.');
    assert.match(
      await scope.getByRole('alert').innerText(),
      /Enable external safety alerts/,
    );
    assert.ok(await toggle.evaluate((node) => node === document.activeElement));
    await page.keyboard.press('Space');
    assert.equal(await toggle.getAttribute('aria-checked'), 'true');
    await submit.click();
    assert.equal(await form.getAttribute('data-submits'), String(i + 1));
    assert.equal(
      await result.innerText(),
      'Submitted FormData: [["externalSafety","enabled"]]',
    );
    assert.deepEqual(
      await form.evaluate((node) => Array.from(new FormData(node).entries())),
      [['externalSafety', 'enabled']],
    );
    await reset.click();
    await page.waitForFunction(
      (id) =>
        document.getElementById(id)?.getAttribute('aria-checked') === 'false',
      await toggle.getAttribute('id'),
    );
    assert.equal(await scope.getByRole('alert').count(), 0);
    assert.deepEqual(
      await form.evaluate((node) => Array.from(new FormData(node).entries())),
      [],
    );
    await reset.click();
    assert.equal(await toggle.getAttribute('aria-checked'), 'false');
    assert.deepEqual(
      await form.evaluate((node) => Array.from(new FormData(node).entries())),
      [],
    );
  }
}
