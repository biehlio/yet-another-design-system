import assert from "node:assert/strict";

async function assertComposedElement(page, name, tag) {
  const element = page.locator(`#composed-${name}`);
  assert.equal(await element.evaluate((el) => el.tagName), tag);
  for (const kind of ["wrapper", "child"]) {
    assert.equal(
      await element.getAttribute(`data-${kind}-prop`),
      name,
      `${kind} props preserved on ${name}`,
    );
    assert.equal(
      await element.getAttribute(`data-${kind}-ref`),
      name,
      `${kind} ref targets caller DOM element for ${name}`,
    );
    assert.equal(
      await page.locator(`[data-${kind}-ref="${name}"]`).count(),
      1,
      "No extra DOM/ref target",
    );
  }
  assert.ok(
    (await element.getAttribute("class"))
      .split(" ")
      .includes(`consumer-${name}`),
    "Child class preserved",
  );
  assert.equal(
    await element.evaluate((el) => getComputedStyle(el).letterSpacing),
    "1px",
    "Child style preserved",
  );
  return element;
}

export async function assertDropdownAsChild(page) {
  const trigger = page.getByRole("button", {
    name: "Composed menu",
    exact: true,
  });
  const status = page.getByRole("status", { includeHidden: true });
  await trigger.focus();
  await page.keyboard.press("ArrowDown");
  const checkbox = await assertComposedElement(page, "checkbox", "BUTTON");
  const radio = await assertComposedElement(page, "radio", "BUTTON");
  const subtrigger = await assertComposedElement(page, "subtrigger", "DIV");
  await page.waitForFunction(
    () =>
      document.activeElement === document.getElementById("composed-checkbox"),
  );
  assert.equal(await checkbox.getAttribute("role"), "menuitemcheckbox");
  assert.equal(await checkbox.getAttribute("aria-checked"), "false");
  await page.keyboard.press("Space");
  await status
    .filter({
      hasText:
        /^Checkbox on; density comfortable; export none; child events 1\.$/,
    })
    .waitFor();
  assert.equal(await checkbox.getAttribute("aria-checked"), "true");
  assert.equal(
    await checkbox.locator('[aria-hidden="true"] svg').count(),
    1,
    "Checkbox indicator rendered inside the consumer element",
  );
  await page.keyboard.press("ArrowDown");
  await page.waitForFunction(
    () => document.activeElement?.textContent === "Comfortable density",
  );
  await page.keyboard.press("ArrowDown");
  await page.waitForFunction(
    () => document.activeElement === document.getElementById("composed-radio"),
  );
  await page.keyboard.press("Space");
  await status
    .filter({
      hasText: /^Checkbox on; density compact; export none; child events 2\.$/,
    })
    .waitFor();
  assert.equal(await radio.getAttribute("role"), "menuitemradio");
  assert.equal(await radio.getAttribute("aria-checked"), "true");
  assert.equal(
    await page
      .getByRole("menuitemradio", { name: "Comfortable density", exact: true })
      .getAttribute("aria-checked"),
    "false",
  );
  assert.equal(
    await radio.locator('[aria-hidden="true"] svg').count(),
    1,
    "Radio indicator rendered inside the consumer element",
  );
  // Ref identity and consumer props survive controlled-state updates, not just mount.
  await assertComposedElement(page, "checkbox", "BUTTON");
  await assertComposedElement(page, "radio", "BUTTON");
  assert.equal(await subtrigger.getAttribute("role"), "menuitem");
  assert.equal(
    await subtrigger.locator('svg[aria-hidden="true"]').count(),
    1,
    "Submenu chevron rendered inside the consumer element",
  );
  await page.keyboard.press("ArrowDown");
  await page.waitForFunction(
    () =>
      document.activeElement === document.getElementById("composed-subtrigger"),
  );
  await page.keyboard.press("ArrowRight");
  await page.waitForFunction(
    () => document.activeElement?.textContent === "Composed Markdown",
  );
  assert.equal(await subtrigger.getAttribute("aria-expanded"), "true");
  await page.keyboard.press("ArrowLeft");
  await page.waitForFunction(
    () =>
      document.activeElement === document.getElementById("composed-subtrigger"),
  );
  assert.equal(await subtrigger.getAttribute("aria-expanded"), "false");
  await page.keyboard.press("ArrowRight");
  await page.waitForFunction(
    () => document.activeElement?.textContent === "Composed Markdown",
  );
  await page.keyboard.press("Enter");
  await status
    .filter({
      hasText:
        /^Checkbox on; density compact; export markdown; child events 4\.$/,
    })
    .waitFor();
  await page.waitForFunction(
    () => document.activeElement?.textContent === "Composed menu",
  );
  await trigger.click();
  assert.equal(
    await page.locator("#composed-checkbox").getAttribute("aria-checked"),
    "true",
  );
  assert.equal(
    await page.locator("#composed-radio").getAttribute("aria-checked"),
    "true",
  );
  await assertComposedElement(page, "subtrigger", "DIV");
  await page.keyboard.press("Escape");
  await page.waitForFunction(
    () => document.activeElement?.textContent === "Composed menu",
  );
}
