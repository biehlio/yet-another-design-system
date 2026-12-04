import assert from 'node:assert/strict';

export async function verifySeparator(line, { orientation = 'horizontal', decorative = true, width, height, theme } = {}) {
  assert.equal(await line.getAttribute('role'), decorative ? 'none' : 'separator');
  assert.equal(await line.getAttribute('data-orientation'), orientation);
  assert.equal(await line.getAttribute('aria-orientation'), !decorative && orientation === 'vertical' ? 'vertical' : null);
  assert.equal(await line.getAttribute('tabindex'), null);
  const style = await line.evaluate(el => {
    const css = getComputedStyle(el);
    return { width: el.getBoundingClientRect().width, height: el.getBoundingClientRect().height, color: css.backgroundColor, radius: css.borderRadius, shrink: css.flexShrink };
  });
  assert.equal(style.radius, '0px');
  assert.equal(style.shrink, '0');
  if (width !== undefined) assert.ok(Math.abs(style.width - width) < 1, `width ${style.width} ≈ ${width}`);
  if (height !== undefined) assert.ok(Math.abs(style.height - height) < 1, `height ${style.height} ≈ ${height}`);
  if (orientation === 'horizontal' && height === undefined) assert.equal(style.height, 1);
  if (orientation === 'vertical' && width === undefined) assert.equal(style.width, 1);
  if (theme) assert.equal(style.color, theme === 'dark' ? 'rgb(86, 92, 75)' : 'rgb(216, 220, 205)');
}

export async function verifyComposition(region, theme) {
  const lines = region.locator('[data-orientation]');
  assert.equal(await lines.count(), 3);
  const available = await lines.first().evaluate(el => el.parentElement.getBoundingClientRect().width);
  await verifySeparator(lines.nth(0), { width: available, theme });
  await verifySeparator(lines.nth(1), { orientation: 'vertical', height: 20, theme });
  await verifySeparator(lines.nth(2), { orientation: 'vertical', height: 20, theme });
}
