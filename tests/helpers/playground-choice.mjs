/** Exercise the real portalled YADS radio menu, rather than a native select. */
export async function choosePlaygroundOption(scope, label, value) {
  await scope.getByRole('button', { name: label, exact: true }).click();
  const page = scope.page();
  await page.getByRole('menuitemradio').and(page.locator(`[data-value=${JSON.stringify(value)}]`)).click();
  await page.getByRole('menu').waitFor({ state: 'hidden' });
  // Radix restores trigger focus after the menu unmounts, not when it first hides.
  const trigger = scope.getByRole('button', { name: label, exact: true });
  await page.waitForFunction(element => element === document.activeElement, await trigger.elementHandle());
}
