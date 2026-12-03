import assert from 'node:assert/strict';

export const tooltipSurface = page => page.locator('[data-radix-popper-content-wrapper] > [data-state]');

export async function verifyTooltipInteraction(page, trigger, text, delay = 700) {
  await page.keyboard.press('Escape');
  await page.mouse.move(0, 0);
  await page.waitForTimeout(350); // Expire the provider's skip-delay window.
  await trigger.hover();
  if (delay) {
    await page.waitForTimeout(150);
    assert.equal(await page.getByRole('tooltip').count(), 0, 'Hover respects configured delay');
  }
  await page.getByRole('tooltip').waitFor();
  assert.equal(await page.getByRole('tooltip').innerText(), text);
  assert.equal(await trigger.getAttribute('aria-describedby'), await page.getByRole('tooltip').getAttribute('id'));
  assert.equal(await page.getByRole('tooltip').getAttribute('id') !== null, true);
  const surface = tooltipSurface(page);
  assert.equal(await surface.evaluate(el => el.contains(document.activeElement)), false, 'Tooltip never takes focus');
  const box = await surface.boundingBox();
  // Actual pointer movement across the trigger/content gap, not synthetic enter events.
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: 10 });
  await page.waitForTimeout(180);
  assert.equal(await page.getByRole('tooltip').count(), 1, 'Pointer can transit to content and read');
  await page.mouse.move(0, 0, { steps: 5 });
  await page.getByRole('tooltip').waitFor({ state: 'detached' });
  assert.equal(await trigger.getAttribute('aria-describedby'), null);
  // Keyboard focus after the pointer interaction; no tooltip-induced focus move.
  await trigger.focus();
  await page.getByRole('tooltip').waitFor();
  assert.ok(await trigger.evaluate(el => el === document.activeElement));
  await page.keyboard.press('Escape');
  await page.getByRole('tooltip').waitFor({ state: 'detached' });
  assert.ok(await trigger.evaluate(el => el === document.activeElement), 'Escape preserves trigger focus');
  await trigger.press('Tab');
  await page.keyboard.press('Shift+Tab');
  await page.getByRole('tooltip').waitFor();
  assert.equal(await trigger.evaluate(el => getComputedStyle(el).outlineWidth), '2px');
  assert.ok(await trigger.evaluate(el => el.matches(':focus-visible')));
  await trigger.press('Tab');
  assert.equal(await trigger.getAttribute('aria-describedby'), null, 'Blur removes the trigger description');
  await page.keyboard.press('Escape'); // A following tooltip trigger may now have focus.
  await trigger.hover();
  await page.getByRole('tooltip').waitFor();
  await trigger.click();
  await page.getByRole('tooltip').waitFor({ state: 'detached' });
  await page.mouse.move(0, 0);
}

export async function focusTooltip(page, trigger) {
  if (await trigger.evaluate(el => el === document.activeElement)) {
    await trigger.press('Tab');
    await page.keyboard.press('Escape');
  }
  await trigger.scrollIntoViewIfNeeded();
  await page.waitForTimeout(100); // Radix dismisses on ancestor scroll; settle before opening.
  await trigger.focus();
}

export async function verifyTooltipBounds(page, width) {
  const surface = tooltipSurface(page);
  await surface.waitFor();
  const rect = await surface.boundingBox();
  assert.ok(rect.x >= 0 && rect.x + rect.width <= width + 1, `Tooltip horizontal collision at ${width}px: ${JSON.stringify(rect)}`);
  assert.ok(rect.y >= 0 && rect.y + rect.height <= 901, `Tooltip vertical collision ${JSON.stringify(rect)}`);
  assert.equal(await surface.evaluate(el => getComputedStyle(el).animationName), 'none', 'Reduced motion disables fade');
  assert.match(await surface.evaluate(el => getComputedStyle(el).fontFamily), /JetBrains Mono/);
}
