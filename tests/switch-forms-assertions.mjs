import assert from 'node:assert/strict';

// Public browser seam, shared by rendered documentation and actual copied modules.
export async function assertSwitchSubmission(page, scope) {
  const toggle = (name) => scope.getByRole('switch', { name, exact: true });
  const result = scope.getByRole('status');
  const submit = scope.getByRole('button', {
    name: 'Submit preferences',
    exact: true,
  });
  const form = scope.locator('form');
  await form.evaluate((node) => {
    node.dataset.submissions = '0';
    node.addEventListener('submit', () => {
      node.dataset.submissions = String(Number(node.dataset.submissions) + 1);
    });
  });
  assert.equal(
    await toggle('Product updates').getAttribute('aria-checked'),
    'true',
  );
  assert.equal(
    await toggle('Weekly digest').getAttribute('aria-checked'),
    'true',
  );
  assert.equal(
    await toggle('Usage tips').getAttribute('aria-checked'),
    'false',
  );
  assert.ok(await toggle('Managed alerts').isDisabled());
  assert.equal(
    await toggle('Managed alerts').getAttribute('aria-checked'),
    'true',
  );
  assert.equal(
    await toggle('Preview only').getAttribute('aria-checked'),
    'true',
  );
  await submit.click();
  assert.equal(
    await result.innerText(),
    'Submitted FormData: [["updates","on"],["digest","weekly"]]',
  );
  assert.equal(await form.getAttribute('data-submissions'), '1');
  await scope.getByText('Product updates', { exact: true }).click();
  await toggle('Weekly digest').focus();
  await page.keyboard.press('Space');
  await toggle('Usage tips').click();
  await toggle('Preview only').click();
  await submit.click();
  assert.equal(await result.innerText(), 'Submitted FormData: [["tips","on"]]');
  assert.equal(await form.getAttribute('data-submissions'), '2');
  await toggle('Usage tips').click();
  await submit.click();
  assert.equal(await result.innerText(), 'Submitted FormData: []');
  assert.equal(await form.getAttribute('data-submissions'), '3');
}
