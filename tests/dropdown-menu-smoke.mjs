import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import {
  assertDropdownActions,
  assertDropdownPreferences,
  assertDropdownSurface,
} from "./dropdown-menu-assertions.mjs";

const base = process.argv[2];
if (!base) throw new Error("Pass the current built showcase URL");
const browser = await chromium.launch({ channel: "chrome" });
try {
  const context = await browser.newContext({
    permissions: ["clipboard-read", "clipboard-write"],
    reducedMotion: "reduce",
    viewport: { width: 1440, height: 1000 },
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(new URL("/", base).href);
  await page
    .getByRole("navigation", { name: "Components", exact: true })
    .getByRole("link", { name: "Dropdown Menu", exact: true })
    .click();
  await page.waitForURL(new URL("/dropdown-menu/", base).href);
  await page
    .getByRole("heading", { name: "Dropdown Menu", level: 1, exact: true })
    .waitFor();
  const documentation = page.getByRole("region", {
    name: "Dropdown Menu",
    exact: true,
  });
  assert.equal(await documentation.getAttribute("id"), "dropdown-menu");
  assert.equal(
    await documentation.getAttribute("aria-labelledby"),
    "dropdown-menu-title",
  );
  assert.equal(
    await documentation
      .locator("h1#dropdown-title #dropdown-menu-title")
      .innerText(),
    "Dropdown Menu",
  );
  const install = page.getByRole("region", {
    name: "Installation",
    exact: true,
  });
  const command = await install.locator("[data-install-command]").innerText();
  assert.match(
    command,
    /^pnpm dlx shadcn@4\.23\.1 add biehlio\/yet-another-design-system\/dropdown-menu#[a-f0-9]{40}$/,
  );
  await install
    .getByRole("button", { name: "Copy command", exact: true })
    .click();
  assert.equal(
    await page.evaluate(() => navigator.clipboard.readText()),
    command,
  );
  await install
    .getByRole("status")
    .filter({ hasText: "Install command copied." })
    .waitFor();
  for (const name of ["Actions and export", "Preferences", "Customization"]) {
    const section = page.getByRole("region", { name, exact: true });
    const expand = section.getByRole("button", { name: "Expand sample" });
    assert.equal(await expand.getAttribute("aria-expanded"), "false");
    await section.getByRole("button", { name: "Copy sample" }).click();
    const source = await page.evaluate(() => navigator.clipboard.readText());
    assert.match(source, /from "@\/components\/ui\/yads-dropdown-menu"/);
    assert.match(source, /export default function Example\(\)/);
    assert.ok(
      source.split("\n").length > 6,
      "Copy is complete while collapsed",
    );
    assert.doesNotMatch(
      source,
      /@\/lib\/utils|style=/,
      "Copied module uses basic Tailwind or recipe CSS, not inline styles or private site utilities",
    );
    await expand.click();
    await section
      .getByRole("region", { name: "React sample", exact: true })
      .getByText("export default function Example()", { exact: false })
      .first()
      .waitFor();
    await section.getByRole("button", { name: "Collapse sample" }).click();
  }
  for (const theme of ["dark", "light"]) {
    await page
      .getByRole("button", { name: "Toggle theme", exact: true })
      .click();
    const themeMenu = page.getByRole("menu");
    await themeMenu.waitFor();
    assert.equal(await themeMenu.getByRole("menuitem").count(), 3);
    await page
      .getByRole("menuitem", {
        name: theme === "dark" ? "Dark" : "Light",
        exact: true,
      })
      .click();
    await page.locator(`html.${theme}`).waitFor();
    await assertDropdownActions(page);
    await assertDropdownPreferences(page);
    // Restore controlled preferences before the next theme pass.
    await page.reload();
    await page
      .getByRole("heading", { name: "Dropdown Menu", level: 1, exact: true })
      .waitFor();
    for (const width of [1440, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 1000 });
      await assertDropdownSurface(page, theme);
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        `No page overflow: ${width} ${theme}`,
      );
      await page.screenshot({
        path: `/tmp/yads-dropdown-menu-${theme}-${width}.png`,
        fullPage: true,
      });
    }
    await page.setViewportSize({ width: 1440, height: 1000 });
  }
  // Theme-menu keyboard regression: native trigger composition and return focus.
  const themeTrigger = page.getByRole("button", {
    name: "Toggle theme",
    exact: true,
  });
  await themeTrigger.focus();
  await page.keyboard.press("ArrowDown");
  await page.getByRole("menuitem", { name: "Light", exact: true }).waitFor();
  await page.keyboard.type("sys");
  await page.waitForFunction(
    () => document.activeElement?.textContent?.trim() === "System",
  );
  await page.keyboard.press("Enter");
  await page.waitForFunction(() => localStorage.getItem("theme") === "system");
  await page.waitForFunction(() =>
    document.activeElement?.textContent?.includes("Toggle theme"),
  );
  const desktop = page.getByRole("navigation", {
    name: "On this page",
    exact: true,
  });
  assert.equal(await desktop.getByRole("link").count(), 7);
  await desktop
    .getByRole("link", { name: "API reference", exact: true })
    .click();
  await page.waitForFunction(() =>
    document.querySelector('a[aria-current="location"][href="#dropdown-api"]'),
  );
  for (const [name, suffix] of [
    ["Storybook setup", "/README.md#storybook-reference"],
    ["Component source", "/src/components/ui/dropdown-menu.tsx"],
    ["Style source", "/src/components/ui/dropdown-menu.module.css"],
  ]) {
    const href = await page
      .getByRole("navigation", { name: "Dropdown Menu resources" })
      .getByRole("link", { name, exact: true })
      .getAttribute("href");
    assert.ok(href.endsWith(suffix));
    assert.match(href, /\/blob\/[a-f0-9]{40}\//);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  const mobile = page.getByRole("navigation", {
    name: "Page sections",
    exact: true,
  });
  await mobile.locator("summary").click();
  await mobile.getByRole("link", { name: "Preferences", exact: true }).click();
  assert.equal(await mobile.locator("details").getAttribute("open"), null);
  assert.equal(
    await page
      .locator("#dropdown-preferences")
      .evaluate((el) => el === document.activeElement),
    true,
  );
  await mobile.locator("summary").click();
  await page.keyboard.press("Escape");
  assert.equal(
    await mobile
      .locator("summary")
      .evaluate((el) => el === document.activeElement),
    true,
  );
  assert.equal(await mobile.locator("details").getAttribute("open"), null);
  assert.deepEqual(errors, []);
  console.log(
    "Passed: Dropdown page/catalog, full source/command copy, actions/typeahead/disabled/roving/submenu/Escape, checkbox/radio selections, theme-menu regression, light/dark/mobile portal styles and responsive section navigation",
  );
} finally {
  await browser.close();
}
