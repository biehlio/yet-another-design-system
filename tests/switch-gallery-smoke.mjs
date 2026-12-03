import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import {
  assertStateComparison,
  assertLabelRecipes,
  assertOwnershipAndGroups,
  assertCustomization,
  gallerySections,
  galleryPreview,
} from "./switch-gallery-assertions.mjs";

const base = process.argv[2];
if (!base) throw new Error("Pass current documentation URL");
const browser = await chromium.launch({ channel: "chrome" });
try {
  const context = await browser.newContext({
    permissions: ["clipboard-read", "clipboard-write"],
    reducedMotion: "reduce",
    viewport: { width: 1440, height: 900 },
  });
  const page = await context.newPage();
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto(new URL("/switch/", base).href);
  const toc = page.getByRole("navigation", {
    name: "On this page",
    exact: true,
  });
  for (const [id, name] of gallerySections) {
    const section = page.getByRole("region", { name, exact: true });
    await toc.getByRole("link", { name, exact: true }).focus();
    await page.keyboard.press("Enter");
    await page.waitForFunction(
      (id) =>
        document
          .querySelector(`nav[aria-label="On this page"] a[href="#${id}"]`)
          ?.getAttribute("aria-current") === "location",
      id,
    );
    assert.equal(new URL(page.url()).hash, `#${id}`);
    assert.equal(await section.getAttribute("tabindex"), "-1");
    assert.equal(
      await section.getByRole("heading").getByRole("link").getAttribute("href"),
      `#${id}`,
    );
    assert.ok(
      await section.evaluate((el) => el.getBoundingClientRect().top >= 64),
    );
    const expand = section.getByRole("button", {
      name: "Expand sample",
      exact: true,
    });
    assert.equal(await expand.getAttribute("aria-expanded"), "false");
    await section.getByRole("button", { name: "Copy sample" }).focus();
    await page.keyboard.press("Enter");
    const source = await page.evaluate(() => navigator.clipboard.readText());
    assert.match(source, /^"use client";/);
    assert.match(source, /from "@\/components\/ui\/yads-switch"/);
    assert.match(source, /useId\(\)/);
    const code = section.getByRole("region", { name: "React sample" });
    assert.notEqual((await code.innerText()).trim(), source.trim());
    await expand.focus();
    await page.keyboard.press("Space");
    assert.equal((await code.innerText()).trim(), source.trim());
    assert.ok(
      await code
        .locator("span")
        .evaluateAll(
          (nodes) =>
            new Set(nodes.map((node) => getComputedStyle(node).color)).size >=
            3,
        ),
      "Source is highlighted",
    );
    const neighbor = page.getByRole("region", {
      name:
        name === "State comparison"
          ? "Label and description"
          : "State comparison",
      exact: true,
    });
    assert.equal(
      await neighbor
        .getByRole("button", { name: "Expand sample" })
        .getAttribute("aria-expanded"),
      "false",
    );
    await section.getByRole("button", { name: "Collapse sample" }).click();
    await page.goto(new URL(`/switch/#${id}`, base).href);
    await page.reload();
    await page.waitForFunction((id) => {
      const top = document.getElementById(id)?.getBoundingClientRect().top;
      return top >= 64 && top < 250;
    }, id);
  }
  for (const theme of ["Light", "Dark"]) {
    await page.getByRole("button", { name: "Toggle theme" }).click();
    await page.getByRole("menuitem", { name: theme, exact: true }).click();
    await page.locator(`html.${theme.toLowerCase()}`).waitFor();
    await assertStateComparison(page);
    await assertLabelRecipes(page);
    await assertOwnershipAndGroups(page);
    await assertCustomization(page, theme.toLowerCase());
    const ids = await page
      .locator("[id]")
      .evaluateAll((nodes) => nodes.map((node) => node.id));
    assert.equal(new Set(ids).size, ids.length);
    for (const width of [1440, 1024, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      if (width < 1280) {
        const menu = page.getByRole("navigation", { name: "Page sections" });
        for (const [id, name] of gallerySections) {
          await menu.locator("summary").focus();
          await page.keyboard.press("Enter");
          const link = menu.getByRole("link", { name, exact: true });
          await link.focus();
          await page.keyboard.press("Enter");
          await link.waitFor({ state: "hidden" });
          assert.equal(new URL(page.url()).hash, `#${id}`);
          assert.ok(
            await page
              .locator(`#${id}`)
              .evaluate((el) => el === document.activeElement),
          );
        }
      }
      for (const [, name] of gallerySections) {
        const preview = galleryPreview(page, name);
        assert.ok(
          await preview.evaluate((el) => el.scrollWidth <= el.clientWidth),
          `${theme}/${width}/${name} preview contains content`,
        );
        const section = page.getByRole("region", { name, exact: true });
        await section.getByRole("button", { name: "Expand sample" }).click();
      }
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        `${theme}/${width}: no document overflow`,
      );
      await page.evaluate(() => scrollTo(0, 0));
      await page.screenshot({
        path: `/tmp/yads-switch-gallery-${theme.toLowerCase()}-${width}.png`,
        fullPage: true,
      });
      for (const [, name] of gallerySections) {
        await page
          .getByRole("region", { name, exact: true })
          .getByRole("button", { name: "Collapse sample" })
          .click();
      }
    }
    await page.setViewportSize({ width: 1440, height: 900 });
  }
  assert.deepEqual(errors, []);
  console.log(
    "Passed: eight Switch gallery frames, clipboard/expanded source agreement, unique IDs, state/label/description/ownership/group/customization behavior, keyboard and navigation, light/dark at 1440/1024/768/390/320.",
  );
} finally {
  await browser.close();
}
