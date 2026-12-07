import assert from 'node:assert/strict';

export async function assertRatio(frame, ratio) {
  const box = await frame.evaluate(el => {
    const inner = el.getBoundingClientRect();
    const wrapper = el.parentElement.getBoundingClientRect();
    const style = getComputedStyle(el);
    return { width: inner.width, height: inner.height, outerWidth: wrapper.width, outerHeight: wrapper.height, wrapper: el.parentElement.hasAttribute('data-radix-aspect-ratio-wrapper'), position: style.position, overflow: style.overflow, radius: style.borderRadius };
  });
  assert.ok(box.wrapper, 'Sizing wrapper remains');
  assert.ok(box.width > 0 && box.height > 0, 'Usable parent width');
  assert.ok(Math.abs(box.width / ratio - box.height) <= 1, `${box.width} / ${ratio} ≈ ${box.height}`);
  assert.ok(Math.abs(box.width - box.outerWidth) <= 1 && Math.abs(box.height - box.outerHeight) <= 1, 'Inner frame fills reserved wrapper');
  assert.equal(box.position, 'absolute');
  assert.equal(box.overflow, 'visible', 'No implicit clipping');
  assert.equal(box.radius, '0px', 'Square geometry');
  return box;
}
export async function assertUnclippedFocus(element) {
  assert.ok(await element.evaluate(el => {
    if (document.activeElement !== el || !el.matches(':focus-visible')) return false;
    const style = getComputedStyle(el);
    if (parseFloat(style.outlineWidth) < 1 || style.outlineStyle === 'none') return false;
    const box = el.getBoundingClientRect();
    const gap = parseFloat(style.outlineWidth) + Math.max(0, parseFloat(style.outlineOffset) || 0);
    for (let parent = el.parentElement; parent; parent = parent.parentElement) {
      const s = getComputedStyle(parent), p = parent.getBoundingClientRect();
      if (s.overflowX !== 'visible' && (box.left - gap < p.left || box.right + gap > p.right)) return false;
      if (s.overflowY !== 'visible' && (box.top - gap < p.top || box.bottom + gap > p.bottom)) return false;
    }
    return true;
  }), 'Keyboard focus is visible and not clipped by ancestors');
}
export async function verifyContent(root) {
  const button = root.getByRole('button', { name: 'Save chart', exact: true });
  await button.focus();
  await button.press('Enter');
  assert.equal(await button.getAttribute('aria-pressed'), 'true');
  assert.match(await root.locator('[data-content-preview]').getByRole('status').innerText(), /Saved locally/);
  await button.press('Space');
  assert.equal(await button.getAttribute('aria-pressed'), 'false');
  await assertUnclippedFocus(button);
  const bounds = await root.locator('[data-content-preview]').evaluate(el => {
    const outer = el.getBoundingClientRect(), inner = el.firstElementChild.getBoundingClientRect();
    return inner.left >= outer.left && inner.right <= outer.right && inner.top >= outer.top && inner.bottom <= outer.bottom && el.scrollWidth <= el.clientWidth && el.scrollHeight <= el.clientHeight;
  });
  assert.ok(bounds, 'Interactive content fits without cropping');
}
export async function verifyComposition(root) {
  const trigger = root.getByRole('button', { name: 'Focus frame ref' });
  await trigger.focus();
  await trigger.press('Enter');
  const frame = root.getByRole('group', { name: 'Calibration frame' });
  assert.equal(await frame.getAttribute('title'), 'Forwarded frame title');
  assert.ok((await frame.getAttribute('class')).includes('chartFrame'));
  assert.match(await root.getByRole('status').filter({ hasText: 'Ref target:' }).innerText(), /Ref target: DIV/);
  await assertRatio(frame, 7 / 5);
  await assertUnclippedFocus(frame);
}
