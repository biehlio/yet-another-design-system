import assert from 'node:assert/strict';

export async function verifyRepositories(scope) {
  const trigger = scope.getByRole('button', { name: 'Toggle repositories', exact: true });
  assert.equal(await trigger.getAttribute('aria-expanded'), 'false');
  assert.equal(await trigger.getAttribute('aria-controls'), null, 'Radix associates only expanded content');
  const content = scope.locator('div[id][data-state]');
  assert.equal(await content.count(), 1, 'Closed wrapper stays mounted');
  assert.equal(await content.locator('a').count(), 0, 'Default closed children unmount');
  await trigger.focus();
  await trigger.press('Enter');
  assert.equal(await trigger.getAttribute('aria-expanded'), 'true');
  assert.equal(await trigger.getAttribute('aria-controls'), await content.getAttribute('id'));
  assert.ok(await trigger.evaluate(el => el === document.activeElement), 'Opening keeps focus on trigger');
  assert.ok(await scope.getByRole('link', { name: 'radix-ui/primitives' }).isVisible());
  assert.equal(await content.getAttribute('data-state'), 'open');
  await trigger.press('Tab');
  assert.ok(await scope.getByRole('link', { name: 'radix-ui/primitives' }).evaluate(el => el === document.activeElement));
  await trigger.press('Space');
  assert.equal(await trigger.getAttribute('aria-expanded'), 'false');
  assert.equal(await content.locator('a').count(), 0);
  assert.equal(await scope.getByRole('status').filter({ hasText: 'Repositories:' }).innerText(), 'Repositories: collapsed');
  assert.ok(await trigger.evaluate(el => el.matches(':focus-visible')));
  assert.equal(await trigger.evaluate(el => getComputedStyle(el).outlineWidth), '2px');
}

export async function verifyExamples(uncontrolled, mounting, custom) {
  const trigger = uncontrolled.getByRole('button', { name: 'Delivery details' });
  assert.equal(await trigger.getAttribute('aria-expanded'), 'true');
  await trigger.press('Enter');
  await trigger.press('Tab');
  assert.ok(await uncontrolled.getByRole('button', { name: 'Next action' }).evaluate(el => el === document.activeElement), 'Closed content excluded from focus order');
  assert.equal(await uncontrolled.getByRole('link', { name: 'Contact the workshop', exact: true }).count(), 0);
  await trigger.press('Space');
  assert.equal(await trigger.getAttribute('aria-expanded'), 'true');
  for (const kind of ['Unmounted', 'Retained']) {
    const toggle = mounting.getByRole('button', { name: `${kind} draft` });
    const input = mounting.getByRole('textbox', { name: `${kind} note` });
    await input.fill('Edited draft');
    const contentId = await toggle.getAttribute('aria-controls');
    await toggle.click();
    assert.equal(await input.count(), 0, 'Closed input absent from accessibility tree');
    const closed = mounting.locator(`[id="${contentId}"]`);
    assert.equal(await closed.locator('input').count(), kind === 'Retained' ? 1 : 0);
    await toggle.press('Tab');
    const next = mounting.getByRole('button', { name: kind === 'Retained' ? 'After drafts' : 'Retained draft' });
    assert.ok(await next.evaluate(el => el === document.activeElement));
    await toggle.press('Enter');
    assert.equal(await input.inputValue(), kind === 'Retained' ? 'Edited draft' : 'Assembly notes');
  }
  await custom.getByRole('button', { name: 'Open and focus details' }).click();
  const focused = custom.getByRole('button', { name: 'Assembly details' });
  assert.ok(await focused.evaluate(el => el === document.activeElement));
  assert.equal(await focused.getAttribute('aria-expanded'), 'true');
  assert.equal(await focused.locator('..').evaluate(el => getComputedStyle(el).borderInlineStartWidth), '3px');
  await focused.press('Tab');
  assert.ok(await custom.getByRole('link', { name: 'Ask about assembly' }).evaluate(el => el === document.activeElement));
  await focused.press('Enter');
  assert.equal(await custom.getByRole('link', { name: 'Ask about assembly', exact: true }).count(), 0);
}
