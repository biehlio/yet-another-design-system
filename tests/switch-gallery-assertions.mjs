import assert from "node:assert/strict";

export const gallerySections = [
  ["switch-states", "State comparison"],
  ["switch-label-description", "Label and description"],
  ["switch-accessible-name", "Visually unlabeled"],
  ["switch-label-position", "Label placement"],
  ["switch-controlled", "Controlled state"],
  ["switch-uncontrolled", "Uncontrolled initialization"],
  ["switch-groups", "Settings groups"],
  ["switch-customization", "Customization"],
];

export const galleryPreview = (page, name) =>
  page
    .getByRole("region", { name, exact: true })
    .getByRole("region", { name: "Live preview", exact: true });

export async function assertStateComparison(page) {
  const preview = galleryPreview(page, "State comparison");
  for (const [name, checked, disabled] of [
    ["Off setting", false, false],
    ["On setting", true, false],
    ["Disabled off setting", false, true],
    ["Disabled on setting", true, true],
  ]) {
    const control = preview.getByRole("switch", { name, exact: true });
    assert.equal(await control.getAttribute("aria-checked"), String(checked));
    assert.equal(await control.isDisabled(), disabled);
    await preview.getByText(name, { exact: true }).click({ force: true });
    assert.equal(
      await control.getAttribute("aria-checked"),
      String(disabled ? checked : !checked),
    );
    if (!disabled) {
      await control.focus();
      await page.keyboard.press("Space");
      assert.equal(await control.getAttribute("aria-checked"), String(checked));
      assert.equal(
        await control.evaluate((el) => getComputedStyle(el).outlineWidth),
        "2px",
      );
      await page.keyboard.press("Enter");
      assert.equal(
        await control.getAttribute("aria-checked"),
        String(!checked),
      );
      await control.click();
    }
  }
  const enabled = preview.getByRole("switch", {
    name: "On setting",
    exact: true,
  });
  await enabled.focus();
  await page.keyboard.press("Tab");
  assert.ok(
    await enabled.evaluate((el) => {
      const next = document.activeElement;
      return (
        next !== el &&
        !next?.matches(":disabled") &&
        !el.closest('[aria-label="Live preview"]').contains(next)
      );
    }),
    "Tab skips both disabled comparisons",
  );
}

export async function assertLabelRecipes(page) {
  const preview = galleryPreview(page, "Label and description");
  const control = preview.getByRole("switch", {
    name: "Security alerts",
    exact: true,
  });
  assert.equal(await control.getAttribute("aria-checked"), "false");
  assert.equal(
    await control.evaluate(
      (el) =>
        document.getElementById(el.getAttribute("aria-describedby"))
          .textContent,
    ),
    "Receive alerts about new sign-ins.",
  );
  await preview.getByText("Security alerts", { exact: true }).click();
  assert.equal(await control.getAttribute("aria-checked"), "true");
  assert.equal(await control.getAttribute("aria-labelledby"), null);
  assert.equal(await preview.locator("label").textContent(), "Security alerts");
  await control.click();
  const compact = galleryPreview(page, "Visually unlabeled");
  const named = compact.getByRole("switch", {
    name: "Mute notifications",
    exact: true,
  });
  assert.equal(await compact.locator("label").count(), 0);
  await named.click();
  assert.equal(await named.getAttribute("aria-checked"), "true");
  await named.click();
  const placement = galleryPreview(page, "Label placement");
  for (const [name, before] of [
    ["Daily summary", true],
    ["Weekly summary", false],
  ]) {
    const toggle = placement.getByRole("switch", { name, exact: true });
    const label = placement.getByText(name, { exact: true });
    assert.equal(
      (await label.boundingBox()).x < (await toggle.boundingBox()).x,
      before,
    );
    await label.click();
    assert.equal(await toggle.getAttribute("aria-checked"), "true");
    const other = placement.getByRole("switch", {
      name: before ? "Weekly summary" : "Daily summary",
      exact: true,
    });
    assert.equal(
      await other.getAttribute("aria-checked"),
      "false",
      "Label changes only its intended control",
    );
    await toggle.click();
  }
}

export async function assertOwnershipAndGroups(page) {
  const controlled = galleryPreview(page, "Controlled state");
  const toggle = controlled.getByRole("switch", {
    name: "Live updates",
    exact: true,
  });
  const status = controlled.getByRole("status");
  assert.equal(await toggle.getAttribute("aria-checked"), "false");
  assert.equal(await status.textContent(), "Live updates: Off");
  await controlled
    .getByRole("button", { name: "Toggle from application", exact: true })
    .click();
  assert.equal(await toggle.getAttribute("aria-checked"), "true");
  assert.equal(await status.textContent(), "Live updates: On");
  await controlled.getByText("Live updates", { exact: true }).click();
  assert.equal(await toggle.getAttribute("aria-checked"), "false");
  assert.equal(await status.textContent(), "Live updates: Off");
  const uncontrolled = galleryPreview(page, "Uncontrolled initialization");
  const initial = uncontrolled.getByRole("switch", {
    name: "Automatic backups",
    exact: true,
  });
  assert.equal(await initial.getAttribute("aria-checked"), "true");
  await uncontrolled.getByText("Automatic backups", { exact: true }).click();
  assert.equal(await initial.getAttribute("aria-checked"), "false");
  assert.equal(await toggle.getAttribute("aria-checked"), "false");
  await initial.click();
  const groups = galleryPreview(page, "Settings groups");
  for (const [name, first, second, vertical] of [
    ["Delivery channels", "Email updates", "SMS updates", true],
    ["Workspace preferences", "Activity sounds", "Desktop badges", false],
  ]) {
    const group = groups.getByRole("group", { name, exact: true });
    const a = group.getByRole("switch", { name: first, exact: true });
    const b = group.getByRole("switch", { name: second, exact: true });
    await group.getByText(first, { exact: true }).click();
    assert.equal(await a.getAttribute("aria-checked"), "true");
    assert.equal(await b.getAttribute("aria-checked"), "false");
    await a.click();
    const aBox = await a.boundingBox();
    const bBox = await b.boundingBox();
    if (vertical) assert.ok(bBox.y > aBox.y, "Vertical group stacks controls");
    else if (page.viewportSize().width >= 1000)
      assert.equal(
        aBox.y,
        bBox.y,
        "Horizontal group places controls side by side",
      );
  }
}

export async function assertCustomization(page, theme) {
  const custom = galleryPreview(page, "Customization");
  const control = custom.getByRole("switch", {
    name: "Accent setting",
    exact: true,
  });
  for (const checked of [false, true]) {
    if (((await control.getAttribute("aria-checked")) === "true") !== checked)
      await control.click();
    const style = await control.evaluate((el) => {
      const root = getComputedStyle(el);
      const thumb = getComputedStyle(el.firstElementChild);
      return {
        background: root.backgroundColor,
        width: el.getBoundingClientRect().width,
        height: el.getBoundingClientRect().height,
        border: root.borderTopColor,
        thumb: thumb.backgroundColor,
        transform: thumb.transform,
        transitions: el.getAnimations({ subtree: true }).length,
      };
    });
    assert.deepEqual(style, {
      background: checked
        ? theme === "dark"
          ? "rgb(103, 232, 249)"
          : "rgb(14, 116, 144)"
        : "rgb(100, 116, 139)",
      width: 44,
      height: 24,
      border: checked
        ? theme === "dark"
          ? "rgb(17, 24, 39)"
          : "rgb(248, 250, 252)"
        : "rgba(0, 0, 0, 0)",
      thumb: theme === "dark" ? "rgb(17, 24, 39)" : "rgb(248, 250, 252)",
      transform: `matrix(1, 0, 0, 1, ${checked ? 20 : 0}, 0)`,
      transitions: 0,
    });
  }
  await page.keyboard.press("Tab");
  await control.focus();
  assert.ok(await control.evaluate((el) => el.matches(":focus-visible")));
  assert.equal(
    await control.evaluate((el) => getComputedStyle(el).outlineWidth),
    "2px",
  );
  assert.equal(
    await control.evaluate((el) => getComputedStyle(el).outlineColor),
    theme === "dark" ? "rgb(255, 233, 122)" : "rgb(10, 10, 10)",
  );
  await custom.getByText("Accent setting", { exact: true }).click();
  assert.equal(await control.getAttribute("aria-checked"), "false");
  const normal = galleryPreview(page, "State comparison").getByRole("switch", {
    name: "On setting",
    exact: true,
  });
  assert.equal(
    await normal.evaluate((el) => getComputedStyle(el).backgroundColor),
    theme === "dark" ? "rgb(255, 233, 122)" : "rgb(18, 18, 18)",
    "Customization does not leak into neighboring switches",
  );
}
