import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import {
  assertStateComparison,
  assertLabelRecipes,
  assertOwnershipAndGroups,
  assertCustomization,
} from "./switch-gallery-assertions.mjs";

const base = process.argv[2];
if (!base) throw new Error("Pass current built Storybook URL");
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({
    reducedMotion: "reduce",
    viewport: { width: 1440, height: 900 },
  });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  await page.route("**/favicon.ico", (route) => route.fulfill({ status: 204 }));
  for (const [story, theme] of [
    ["gallery", "light"],
    ["dark", "dark"],
  ]) {
    const url = new URL("/iframe.html", base);
    url.searchParams.set("id", `documentation-switch-gallery--${story}`);
    url.searchParams.set("viewMode", "story");
    await page.goto(url.href);
    await page.waitForFunction(() =>
      ["finished", "errored"].includes(
        window.__STORYBOOK_PREVIEW__?.currentRender?.phase,
      ),
    );
    assert.equal(
      await page.evaluate(
        () => window.__STORYBOOK_PREVIEW__.currentRender.phase,
      ),
      "finished",
      `${theme} Storybook play passes`,
    );
    await assertStateComparison(page);
    await assertLabelRecipes(page);
    await assertOwnershipAndGroups(page);
    await assertCustomization(page, theme);
    for (const width of [1440, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        `${theme} Storybook overflow at ${width}`,
      );
      await page.evaluate(() => scrollTo(0, 0));
      await page.screenshot({
        path: `/tmp/yads-switch-gallery-storybook-${theme}-${width}.png`,
        fullPage: true,
      });
    }
    await page.setViewportSize({ width: 1440, height: 900 });
  }
  assert.deepEqual(errors, []);
  console.log(
    "Passed: Switch gallery light/dark Storybook plays, public behavior and 1440/390/320 layouts.",
  );
} finally {
  await browser.close();
}
