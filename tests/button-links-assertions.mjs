import assert from 'node:assert/strict';

export const linkSections = [
  ['button-links', 'Link composition'],
  ['button-loading-links', 'Pending links'],
];

export async function assertButtonLinks(page) {
  const enabled = page.getByRole('link', { name: 'Visit destination', exact: true });
  const disabled = page.getByRole('link', { name: 'Unavailable destination', exact: true });
  const pending = page.getByRole('link', { name: 'Continue to destination', exact: true });
  const checkbox = page.getByRole('checkbox', { name: 'Navigation pending' });
  await checkbox.check();
  for (const link of [disabled, pending]) {
    assert.equal(await link.getAttribute('aria-disabled'), 'true');
    assert.equal(await link.getAttribute('disabled'), null);
    assert.equal(await link.getAttribute('href'), null);
    await page.evaluate(() => { location.hash = ''; });
    await link.click({ force: true });
    await link.click({ button: 'middle', force: true });
    await link.focus();
    await page.keyboard.press('Enter');
    await page.keyboard.press('Space');
    await link.evaluate((el) => el.click());
    assert.equal(new URL(page.url()).hash, '');
  }
  assert.equal(await disabled.getAttribute('tabindex'), '-1');
  assert.equal(await pending.getAttribute('aria-busy'), 'true');
  assert.equal(await pending.evaluate((el) => el === document.activeElement), true);
  const pendingSize = await pending.boundingBox();
  const pendingName = await pending.getAttribute('aria-label') || await pending.innerText();
  await page.keyboard.press('ArrowRight');
  assert.equal(await pending.evaluate((el) => getComputedStyle(el).outlineWidth), '2px');
  assert.notEqual(await pending.evaluate((el) => getComputedStyle(el).outlineColor), 'rgba(0, 0, 0, 0)');
  // A real state update without moving focus away from the link.
  await checkbox.evaluate((el) => el.click());
  assert.equal(await pending.evaluate((el) => el === document.activeElement), true);
  assert.equal(await pending.getAttribute('aria-busy'), null);
  assert.equal(await pending.getAttribute('href'), '#button-pending-destination');
  assert.equal(await pending.innerText(), pendingName);
  assert.equal((await pending.boundingBox()).width, pendingSize.width);
  assert.equal((await pending.boundingBox()).height, pendingSize.height);
  await pending.focus();
  await page.keyboard.press('Enter');
  assert.equal(new URL(page.url()).hash, '#button-pending-destination');
  await page.evaluate(() => { location.hash = ''; });
  await pending.click();
  assert.equal(new URL(page.url()).hash, '#button-pending-destination');
  await enabled.click();
  assert.equal(new URL(page.url()).hash, '#button-link-destination');
  await page.evaluate(() => { location.hash = ''; });
  await enabled.focus();
  await page.keyboard.press('Enter');
  assert.equal(new URL(page.url()).hash, '#button-link-destination');
  await page.keyboard.press('Tab');
  assert.equal(await disabled.evaluate((el) => el === document.activeElement), false, 'Disabled link skipped in tab order');
  await checkbox.check();
  await checkbox.focus();
  await page.keyboard.press('Tab');
  assert.equal(await pending.evaluate((el) => el === document.activeElement), true, 'Pending link stays in tab order');
}
