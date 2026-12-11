import assert from 'node:assert/strict';

const escapeName = text => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const fieldName = label => new RegExp(`^${escapeName(label)}(?:\\s|:)`);

/** Identify the field, while allowing its current selection to change. Scope to its playground. */
export function playgroundChoice(scope, label) {
  return scope.getByRole('button', { name: fieldName(label) });
}

/** Exercise the real portalled YADS radio menu, rather than a native select. */
export async function choosePlaygroundOption(scope, label, value) {
  const trigger = playgroundChoice(scope, label);
  const visible = (await trigger.innerText()).trim();
  const selection = escapeName(visible);
  assert.equal(await trigger.and(scope.getByRole('button', { name: new RegExp(selection) })).count(), 1,
    `${label} accessible name includes its visible selection ${visible}`);
  await trigger.click();
  const page = scope.page();
  const menu = page.getByRole('menu', { name: fieldName(label) });
  await menu.getByRole('menuitemradio').and(page.locator(`[data-value=${JSON.stringify(value)}]`)).click();
  await menu.waitFor({ state: 'hidden' });
  // Radix restores trigger focus after the menu unmounts, not when it first hides.
  await page.waitForFunction(element => element === document.activeElement, await trigger.elementHandle());
}
