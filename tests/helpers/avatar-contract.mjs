import assert from 'node:assert/strict';

export const portraitSvg = '<svg xmlns="http://www.w3.org/2000/svg" width="160" height="80"><path fill="#727a60" d="M0 0h160v80H0z"/><path fill="#ffe97a" d="M40 0h80v80H40z"/></svg>';
let fixtureId = 0;

export async function verifyAvatar(root, { theme = 'light', size = 40 } = {}) {
  const style = await root.evaluate(el => {
    const css = getComputedStyle(el);
    return { width: css.width, height: css.height, radius: css.borderRadius, overflow: css.overflow, font: css.fontFamily, scheme: css.colorScheme };
  });
  assert.equal(style.width, `${size}px`);
  assert.equal(style.height, `${size}px`);
  assert.equal(style.radius, '0px');
  assert.equal(style.overflow, 'hidden');
  assert.match(style.font, /JetBrains Mono Variable/);
  assert.equal(style.scheme, theme);
  const fallback = root.locator('span[role="img"], span:not([role])');
  if (await fallback.count()) {
    assert.equal(await fallback.first().evaluate(el => getComputedStyle(el).backgroundColor), theme === 'dark' ? 'rgb(65, 70, 56)' : 'rgb(216, 220, 205)');
    assert.equal(await fallback.first().evaluate(el => getComputedStyle(el).color), theme === 'dark' ? 'rgb(238, 238, 226)' : 'rgb(18, 18, 18)');
  }
  const image = root.locator('img');
  if (await image.count()) {
    assert.equal(await image.evaluate(el => getComputedStyle(el).objectFit), 'cover');
    assert.equal(await image.evaluate(el => getComputedStyle(el).width), `${size}px`);
    assert.equal(await image.evaluate(el => el.naturalWidth > el.naturalHeight), true);
  }
}

/** Hold a same-origin request and fulfill from an in-process SVG, never an external service. */
export async function holdAvatarImage(page) {
  const path = `/avatar-fixture-${++fixtureId}.svg`;
  let release;
  const gate = new Promise(resolve => { release = resolve; });
  await page.route(`**${path}`, async route => { await gate; await route.fulfill({ contentType: 'image/svg+xml', body: portraitSvg }); });
  return { path, release };
}

export async function verifyAvatarLifecycle(scope, page, screenshotPrefix) {
  const input = scope.getByRole('textbox', { name: 'Image source', exact: true });
  const status = scope.locator('[data-image-status]');
  await scope.getByRole('button', { name: 'Use portrait', exact: true }).click();
  await status.filter({ hasText: 'loaded' }).waitFor();
  assert.equal(await scope.getByRole('img', { name: 'Alex Morgan', exact: true }).count(), 1);
  assert.equal(await scope.locator('img').getAttribute('alt'), 'Alex Morgan');
  if (screenshotPrefix) await page.screenshot({ path: `${screenshotPrefix}-success.png`, fullPage: true });
  await scope.getByRole('button', { name: 'Use broken image', exact: true }).click();
  await status.filter({ hasText: 'error' }).waitFor();
  assert.equal(await scope.locator('img').count(), 0);
  assert.equal(await scope.getByRole('img', { name: 'Alex Morgan', exact: true }).innerText(), 'AM');
  if (screenshotPrefix) await page.screenshot({ path: `${screenshotPrefix}-error.png`, fullPage: true });
  await scope.getByRole('button', { name: 'Remove image', exact: true }).click();
  await status.filter({ hasText: 'error' }).waitFor();
  assert.equal(await scope.getByRole('img', { name: 'Alex Morgan', exact: true }).count(), 1);
  const pending = await holdAvatarImage(page);
  try {
    await input.fill(pending.path);
    await status.filter({ hasText: 'loading' }).waitFor();
    assert.equal(await scope.locator('img').count(), 0);
    assert.equal(await scope.getByRole('img', { name: 'Alex Morgan', exact: true }).innerText(), 'AM');
    if (screenshotPrefix) await page.screenshot({ path: `${screenshotPrefix}-loading.png`, fullPage: true });
    pending.release();
    await status.filter({ hasText: 'loaded' }).waitFor();
    assert.equal(await scope.locator('img').count(), 1);
    assert.equal(await scope.getByRole('img', { name: 'Alex Morgan', exact: true }).count(), 1);
  } finally { pending.release(); }
  const stale = await holdAvatarImage(page);
  try {
    await input.fill(stale.path);
    await status.filter({ hasText: 'loading' }).waitFor();
    await scope.getByRole('button', { name: 'Use broken image', exact: true }).click();
    await status.filter({ hasText: 'error' }).waitFor();
    stale.release();
    await page.waitForTimeout(100);
    assert.match(await status.innerText(), /error/);
    assert.equal(await scope.locator('img').count(), 0, 'Obsolete source cannot replace current error');
  } finally { stale.release(); }
  await scope.getByRole('button', { name: 'Use portrait', exact: true }).click();
  await status.filter({ hasText: 'loaded' }).waitFor();
  assert.equal(await scope.locator('img').count(), 1);
}

export async function verifyAvatarDelay(scope, page, screenshotPrefix) {
  const pending = await holdAvatarImage(page);
  try {
    await scope.getByRole('textbox', { name: 'Image source', exact: true }).fill(pending.path);
    await scope.locator('[data-image-status]').filter({ hasText: 'loading' }).waitFor();
    await scope.getByRole('button', { name: 'Remount avatar', exact: true }).click();
    assert.equal(await scope.getByRole('img', { name: 'Alex Morgan', exact: true }).count(), 0, 'No image or fallback during initial delay');
    await page.waitForTimeout(150);
    assert.equal(await scope.getByRole('img', { name: 'Alex Morgan', exact: true }).count(), 0, 'Fallback is delayed, not immediate');
    if (screenshotPrefix) await page.screenshot({ path: `${screenshotPrefix}-delay.png`, fullPage: true });
    await scope.getByRole('img', { name: 'Alex Morgan', exact: true }).waitFor();
    assert.equal(await scope.locator('img').count(), 0);
    pending.release();
    await scope.locator('[data-image-status]').filter({ hasText: 'loaded' }).waitFor();
    assert.equal(await scope.locator('img').count(), 1, 'Delayed fallback is replaced on success');
    await scope.getByRole('button', { name: 'Use broken image', exact: true }).click();
    await scope.locator('[data-image-status]').filter({ hasText: 'error' }).waitFor();
    assert.equal(await scope.getByRole('img', { name: 'Alex Morgan', exact: true }).innerText(), 'AM', 'Elapsed delay does not restart on source changes');
  } finally { pending.release(); }
}
