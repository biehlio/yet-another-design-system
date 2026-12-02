import assert from "node:assert/strict";

export async function assertDropdownActions(page) {
  const trigger = page.getByRole("button", {
    name: "Document actions",
    exact: true,
  });
  await trigger.focus();
  await page.keyboard.press("ArrowDown");
  const rename = page.getByRole("menuitem", { name: "Rename", exact: true });
  await rename.waitFor();
  await page.waitForFunction(
    () => document.activeElement?.textContent === "Rename",
  );
  const disabled = page.getByRole("menuitem", {
    name: "Delete (owner only)",
    exact: true,
  });
  assert.equal(await disabled.getAttribute("aria-disabled"), "true");
  await page.keyboard.press("ArrowDown");
  await page.waitForFunction(
    () => document.activeElement?.textContent === "Duplicate",
  );
  await page.keyboard.press("ArrowDown");
  await page.waitForFunction(
    () => document.activeElement?.textContent === "Export",
  );
  assert.equal(
    await page
      .getByRole("menuitem", { name: "Export", exact: true })
      .evaluate((el) => el === document.activeElement),
    true,
    "Roving focus skips disabled",
  );
  await page.keyboard.press("Home");
  await page.waitForFunction(
    () => document.activeElement?.textContent === "Rename",
  );
  assert.equal(
    await rename.evaluate((el) => el === document.activeElement),
    true,
  );
  await page.keyboard.press("End");
  await page.waitForFunction(
    () => document.activeElement?.textContent === "Export",
  );
  await page.keyboard.press("ArrowRight");
  const markdown = page.getByRole("menuitem", {
    name: "Markdown",
    exact: true,
  });
  await markdown.waitFor();
  await page.waitForFunction(
    () => document.activeElement?.textContent === "Markdown",
  );
  await page.keyboard.press("Enter");
  await page
    .getByRole("status", { includeHidden: true })
    .filter({ hasText: /^Prepared Markdown export\.$/ })
    .waitFor();
  await page.waitForFunction(
    () => document.activeElement?.textContent === "Document actions",
  );
  await page.keyboard.press("Enter");
  await rename.waitFor();
  await page.keyboard.type("dup");
  await page.waitForFunction(
    () => document.activeElement?.textContent === "Duplicate",
  );
  await page.keyboard.press("Enter");
  await page
    .getByRole("status", { includeHidden: true })
    .filter({ hasText: /^Created Project notes \(copy\)\.$/ })
    .waitFor();
  await trigger.click();
  await rename.waitFor();
  await page.keyboard.press("Escape");
  await page.waitForFunction(
    () => document.activeElement?.textContent === "Document actions",
  );
  assert.equal(await page.getByRole("menu").count(), 0);
}

export async function assertDropdownPreferences(page) {
  const trigger = page.getByRole("button", {
    name: "Editor preferences",
    exact: true,
  });
  await trigger.click();
  const checkbox = page.getByRole("menuitemcheckbox", {
    name: "Line numbers",
    exact: true,
  });
  assert.equal(await checkbox.getAttribute("aria-checked"), "true");
  assert.equal(
    await page
      .getByRole("menuitemcheckbox", { name: "Syntax highlighting (required)" })
      .getAttribute("aria-disabled"),
    "true",
  );
  await checkbox.click();
  await page.waitForFunction(
    () =>
      document
        .querySelector('[role="menuitemcheckbox"]')
        ?.getAttribute("aria-checked") === "false",
  );
  assert.equal(
    await checkbox.getAttribute("aria-checked"),
    "false",
    "Controlled checkbox stays open",
  );
  await page
    .getByRole("status", { includeHidden: true })
    .filter({ hasText: /^Line numbers off; comfortable spacing\.$/ })
    .waitFor();
  const preview = page.getByLabel("Editor preview");
  assert.doesNotMatch(await preview.textContent(), /1  /);
  assert.equal(
    await preview.evaluate((el) => getComputedStyle(el).paddingTop),
    "16px",
  );
  await checkbox.focus();
  await page.keyboard.press("ArrowDown");
  await page.waitForFunction(
    () => document.activeElement?.textContent === "Comfortable",
  );
  assert.equal(
    await page
      .getByRole("menuitemradio", { name: "Comfortable", exact: true })
      .evaluate((el) => el === document.activeElement),
    true,
    "Keyboard skips disabled checkbox and noninteractive label/separator",
  );
  await page.keyboard.press("ArrowDown");
  await page.waitForFunction(
    () => document.activeElement?.textContent === "Compact",
  );
  await page.keyboard.press("Space");
  await page
    .getByRole("status", { includeHidden: true })
    .filter({ hasText: /^Line numbers off; compact spacing\.$/ })
    .waitFor();
  assert.equal(
    await preview.evaluate((el) => getComputedStyle(el).paddingTop),
    "8px",
  );
  await trigger.click();
  assert.equal(
    await page
      .getByRole("menuitemradio", { name: "Compact", exact: true })
      .getAttribute("aria-checked"),
    "true",
  );
  assert.equal(
    await page
      .getByRole("menuitemradio", { name: "Comfortable", exact: true })
      .getAttribute("aria-checked"),
    "false",
  );
  await page.keyboard.press("Escape");
  await page.waitForFunction(
    () => document.activeElement?.textContent === "Editor preferences",
  );
}

export async function assertDropdownSurface(page, theme) {
  await page
    .getByRole("button", { name: "Document actions", exact: true })
    .click();
  const content = page.getByRole("menu", {
    name: "Document actions",
    exact: true,
  });
  await content.waitFor();
  await page.waitForFunction(
    (expected) =>
      document
        .querySelector('[role="menu"][aria-label="Document actions"]')
        ?.getAttribute("data-yads-theme") === expected,
    theme,
  );
  const surface = await content.evaluate((el) => ({
    background: getComputedStyle(el).backgroundColor,
    color: getComputedStyle(el).color,
    radius: getComputedStyle(el).borderRadius,
    font: getComputedStyle(el).fontFamily,
    portal: !el.closest("main"),
    rect: {
      x: el.getBoundingClientRect().x,
      right: el.getBoundingClientRect().right,
    },
  }));
  assert.equal(
    surface.background,
    theme === "dark" ? "rgb(32, 34, 29)" : "rgb(247, 247, 239)",
  );
  assert.equal(
    surface.color,
    theme === "dark" ? "rgb(238, 238, 226)" : "rgb(18, 18, 18)",
  );
  assert.equal(surface.radius, "0px");
  assert.match(surface.font, /JetBrains Mono/);
  assert.ok(surface.portal, "Content escaped main via portal");
  assert.ok(
    surface.rect.x >= 0 &&
      surface.rect.right <= (await page.evaluate(() => innerWidth)),
    "Collision-aware mobile surface",
  );
  await page.getByRole("menuitem", { name: "Export", exact: true }).focus();
  await page.keyboard.press("ArrowRight");
  const sub = page.getByRole("menu", { name: "Export", exact: true });
  await sub.waitFor();
  await page.waitForFunction(
    (expected) =>
      document
        .querySelector('[role="menu"][aria-label="Export format"]')
        ?.getAttribute("data-yads-theme") === expected,
    theme,
  );
  assert.equal(await sub.getAttribute("data-yads-theme"), theme);
  assert.equal(
    await sub.evaluate((el) => getComputedStyle(el).backgroundColor),
    surface.background,
  );
  assert.equal(
    await sub.evaluate(
      (el) => !el.closest('[role="menu"][aria-label="Document actions"]'),
    ),
    true,
    "Submenu also portaled",
  );
  await page.keyboard.press("Escape");
  await sub.waitFor({ state: "hidden" });
  await page.keyboard.press("Escape");
  await content.waitFor({ state: "hidden" });
}
