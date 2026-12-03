import assert from 'node:assert/strict';

export async function verifyPopoverBounds(page, width) {
  const surface = page.getByRole('dialog');
  await surface.waitFor();
  const rect = await surface.boundingBox();
  assert.ok(rect.x >= 0 && rect.x + rect.width <= width + 1, `Horizontal collision ${JSON.stringify(rect)}`);
  assert.ok(rect.y >= 0 && rect.y + rect.height <= 901, `Vertical collision ${JSON.stringify(rect)}`);
  assert.equal(await surface.evaluate(el => getComputedStyle(el).animationName), 'none');
  assert.match(await surface.evaluate(el => getComputedStyle(el).fontFamily), /JetBrains Mono/);
}

export async function verifyDimensionsInteraction(page, trigger, modal = false) {
  await trigger.focus();
  await trigger.press('Enter');
  const panel = page.getByRole('dialog', { name: 'Dimensions', exact: true });
  await panel.waitFor();
  assert.equal(await trigger.getAttribute('aria-expanded'), 'true');
  assert.equal(await trigger.getAttribute('aria-controls'), await panel.getAttribute('id'));
  assert.equal(await trigger.getAttribute('aria-haspopup'), 'dialog');
  await page.waitForFunction(el => el === document.activeElement, await panel.getByRole('textbox', { name: 'Width', exact: true }).elementHandle());
  await page.keyboard.type('42rem');
  await page.keyboard.press('Tab');
  await page.waitForFunction(el => el === document.activeElement, await panel.getByRole('textbox', { name: 'Height', exact: true }).elementHandle());
  if (modal) {
    await page.keyboard.press('Tab');
    await page.waitForFunction(el => el === document.activeElement, await panel.getByRole('textbox', { name: 'Width', exact: true }).elementHandle());
    await page.keyboard.press('Shift+Tab');
    await page.waitForFunction(el => el === document.activeElement, await panel.getByRole('textbox', { name: 'Height', exact: true }).elementHandle());
  }
  await page.keyboard.press('Escape');
  await panel.waitFor({ state: 'detached' });
  await page.waitForFunction(el => el === document.activeElement, await trigger.elementHandle());
  assert.equal(await trigger.getAttribute('aria-expanded'), 'false');
  await trigger.press('Space');
  await panel.waitFor();
  // Let the document listener's deferred installation finish before the outside press.
  await page.evaluate(() => new Promise(resolve => setTimeout(resolve, 0)));
  await page.mouse.click(1, 1);
  await panel.waitFor({ state: 'detached' });
}

export async function verifyControlTheme(region, theme) {
  const input = region.getByRole('textbox').first();
  assert.equal(await input.evaluate(el => getComputedStyle(el).backgroundColor), theme === 'dark' ? 'rgb(32, 34, 29)' : 'rgb(247, 247, 239)');
  const label = region.locator('label').first();
  assert.equal(await label.evaluate(el => getComputedStyle(el).color), theme === 'dark' ? 'rgb(238, 238, 226)' : 'rgb(18, 18, 18)');
  const button = region.getByRole('button', { name: 'Theme action', exact: true });
  if (await button.count()) assert.equal(await button.evaluate(el => getComputedStyle(el).color), theme === 'dark' ? 'rgb(238, 238, 226)' : 'rgb(18, 18, 18)');
}
