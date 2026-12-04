import assert from 'node:assert/strict';

export async function verifySkeleton(node, { width, height, theme, reduced = true } = {}) {
  assert.equal(await node.evaluate(el => el.tagName), 'DIV');
  assert.equal(await node.getAttribute('aria-hidden'), 'true');
  assert.equal(await node.getAttribute('inert'), '');
  assert.equal(await node.getAttribute('role'), null);
  assert.equal(await node.getAttribute('tabindex'), null);
  assert.equal(await node.getAttribute('aria-live'), null);
  assert.equal(await node.innerText(), '');
  assert.equal(await node.locator(':scope > *').count(), 0);
  const style = await node.evaluate(el => {
    const css = getComputedStyle(el);
    return { width: el.getBoundingClientRect().width, height: el.getBoundingClientRect().height, radius: css.borderRadius, color: css.backgroundColor, animation: css.animationName, opacity: css.opacity };
  });
  if (width !== undefined) assert.ok(Math.abs(style.width - width) < 1, `Width ${style.width} ≈ ${width}`);
  if (height !== undefined) assert.ok(Math.abs(style.height - height) < 1, `Height ${style.height} ≈ ${height}`);
  if (theme) assert.equal(style.color, theme === 'dark' ? 'rgb(86, 92, 75)' : 'rgb(216, 220, 205)');
  assert.equal(style.radius, '0px');
  if (reduced) { assert.equal(style.animation, 'none'); assert.equal(style.opacity, '1'); }
  else assert.notEqual(style.animation, 'none');
}

export async function verifyLoadingExample(region, page) {
  const content = region.getByRole('region', { name: 'Contributor profile', exact: true });
  const status = region.locator('[role="status"][id]');
  assert.equal(await content.getAttribute('aria-busy'), 'true');
  assert.equal(await content.getAttribute('aria-describedby'), await status.getAttribute('id'));
  assert.equal(await status.innerText(), 'Profile preview pending.');
  assert.equal(await content.locator('[aria-hidden="true"]').count(), 3);
  // Accessible tree contains region/status but no placeholder or progress role.
  assert.doesNotMatch(await content.ariaSnapshot(), /progressbar|Skeleton|Decorative/);
  await region.getByRole('button', { name: 'Show profile', exact: true }).focus();
  await page.keyboard.press('Enter');
  assert.equal(await content.getAttribute('aria-busy'), 'false');
  assert.equal(await content.locator('[aria-hidden="true"]').count(), 0);
  assert.equal(await content.getByText('Alex Morgan', { exact: true }).count(), 1);
  assert.equal(await status.innerText(), 'Profile preview ready.');
  assert.ok(await region.getByRole('button', { name: 'Show placeholders' }).evaluate(el => el === document.activeElement));
  await page.keyboard.press('Enter');
  assert.equal(await content.getAttribute('aria-busy'), 'true');
}
