import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import { assertDropdownSurface } from "./dropdown-menu-assertions.mjs";

const base = process.argv[2];
if (!base) throw new Error("Pass the built Storybook URL");
const index = await (await fetch(new URL("/index.json", base))).json();
const stories = [
  "actions",
  "preferences",
  "dark",
  "keyboard",
  "selection",
  "scoped-portal",
];
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage({
    reducedMotion: "reduce",
    viewport: { width: 1280, height: 900 },
  });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  for (const theme of ["light", "dark"]) {
    for (const name of stories) {
      const id = `components-dropdown-menu--${name}`;
      assert.ok(index.entries[id], `Story exists: ${id}`);
      await page.goto(
        new URL(
          `/iframe.html?id=${id}&viewMode=story&globals=theme:${theme}`,
          base,
        ).href,
      );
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
        `${id} play passed in ${theme}`,
      );
      if (["actions", "dark", "scoped-portal"].includes(name)) {
        const effective = ["dark", "scoped-portal"].includes(name)
          ? "dark"
          : theme;
        for (const width of [1280, 390]) {
          await page.setViewportSize({ width, height: 900 });
          await assertDropdownSurface(page, effective);
          await page.screenshot({
            path: `/tmp/yads-dropdown-menu-storybook-${name}-${theme}-${width}.png`,
            fullPage: true,
          });
        }
      }
    }
  }
  assert.deepEqual(errors, []);
  console.log(
    "Passed: six Dropdown stories in both themes, all play functions, body/submenu portal isolation and desktop/mobile styles",
  );
} finally {
  await browser.close();
}
