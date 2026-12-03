import assert from "node:assert/strict";
import { readFile, writeFile, readdir, rename } from "node:fs/promises";
import { join } from "node:path";
import { chromium } from "playwright-core";
import { withFreshDropdownRegistry } from "./helpers/fresh-dropdown-registry.mjs";
import { assertDropdownAsChild } from "./dropdown-menu-as-child-assertions.mjs";
import {
  assertDropdownActions,
  assertDropdownPreferences,
  assertDropdownSurface,
} from "./dropdown-menu-assertions.mjs";

const base = process.argv[2];
if (!base)
  throw new Error(
    "Pass the current built documentation URL; verifies LOCAL candidate registry, not unpublished GitHub delivery",
  );
const manifest = JSON.parse(await readFile("registry.json", "utf8"));
const item = manifest.items.find((item) => item.name === "dropdown-menu");
assert.deepEqual(
  item.files.map((file) => file.target),
  ["@ui/yads-dropdown-menu.tsx", "@ui/dropdown-menu.module.css"],
);
assert.deepEqual(item.dependencies, [
  "@radix-ui/react-dropdown-menu",
  "@radix-ui/react-slot",
  "lucide-react@0.577.0",
  "@fontsource-variable/jetbrains-mono@5.3.0",
]);
const implementation = await readFile(
  "src/components/ui/dropdown-menu.tsx",
  "utf8",
);
assert.doesNotMatch(implementation, /@\/lib|next-themes|tailwind/);
for (const part of [
  "DropdownMenu",
  "DropdownMenuTrigger",
  "DropdownMenuContent",
  "DropdownMenuItem",
  "DropdownMenuCheckboxItem",
  "DropdownMenuRadioItem",
  "DropdownMenuLabel",
  "DropdownMenuSeparator",
  "DropdownMenuShortcut",
  "DropdownMenuGroup",
  "DropdownMenuPortal",
  "DropdownMenuSub",
  "DropdownMenuSubContent",
  "DropdownMenuSubTrigger",
  "DropdownMenuRadioGroup",
])
  assert.match(
    implementation.split("export {")[1],
    new RegExp(`\\b${part}\\b`),
    `Preserved public export ${part}`,
  );
const browser = await chromium.launch({ channel: "chrome" });
try {
  const context = await browser.newContext({
    permissions: ["clipboard-read", "clipboard-write"],
    reducedMotion: "reduce",
  });
  const docs = await context.newPage();
  await docs.goto(new URL("/dropdown-menu/", base).href);
  let consumerPath;
  await withFreshDropdownRegistry(
    async (consumer) => {
      consumerPath = consumer;
      const imports = [];
      const examples = [];
      for (const [id, name] of [
        ["actions", "Actions and export"],
        ["preferences", "Preferences"],
        ["customization", "Customization"],
      ]) {
        const section = docs.getByRole("region", { name, exact: true });
        assert.equal(
          await section
            .getByRole("button", { name: "Expand sample" })
            .getAttribute("aria-expanded"),
          "false",
        );
        await section.getByRole("button", { name: "Copy sample" }).click();
        const source = await docs.evaluate(() =>
          navigator.clipboard.readText(),
        );
        assert.match(source, /from "@\/components\/ui\/yads-dropdown-menu"/);
        await writeFile(join(consumer, "src", `${id}.tsx`), source);
        const component = id[0].toUpperCase() + id.slice(1);
        imports.push(`import ${component} from './${id}';`);
        examples.push(
          `<section aria-label=${JSON.stringify(name)}><${component} /></section>`,
        );
      }
      await rename(
        join(consumer, "src/as-child.tsx.template"),
        join(consumer, "src/as-child.tsx"),
      );
      await writeFile(
        join(consumer, "src/main.tsx"),
        `import { createRoot } from 'react-dom/client';
import AsChildRegression from './as-child';
${imports.join("\n")}
import './styles.css';
createRoot(document.getElementById('root')!).render(<main><div id="theme-scope">${examples.join("\n")}</div><button>After examples</button><AsChildRegression /></main>);
`,
      );
    },
    async (url) => {
      assert.deepEqual(
        (await readdir(join(consumerPath, "src/components/ui"))).sort(),
        ["button.module.css", "dropdown-menu.module.css", "yads-button-client.tsx", "yads-button-variants.ts", "yads-button.tsx", "yads-dropdown-menu.tsx"],
        "Samples explicitly compose the separate Button item with Dropdown Menu",
      );
      const page = await context.newPage();
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      for (const theme of ["light", "dark"]) {
        await page.goto(url);
        // Opposite document and nested theme prove portal isolation without site globals.
        await page.evaluate((value) => {
          document.documentElement.className =
            value === "dark" ? "light" : "dark";
          document.getElementById("theme-scope").className = value;
        }, theme);
        await assertDropdownActions(page);
        await assertDropdownPreferences(page);
        await assertDropdownAsChild(page);
        for (const width of [1280, 390, 320]) {
          await page.setViewportSize({ width, height: 900 });
          await assertDropdownSurface(page, theme);
          assert.ok(
            await page.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth,
            ),
          );
          await page.screenshot({
            path: `/tmp/yads-dropdown-menu-consumer-${theme}-${width}.png`,
            fullPage: true,
          });
        }
        await page
          .getByRole("button", { name: "Custom palette", exact: true })
          .click();
        const custom = page.getByRole("menu", {
          name: "Custom palette",
          exact: true,
        });
        assert.equal(
          await custom.evaluate((el) => getComputedStyle(el).backgroundColor),
          "rgb(23, 37, 84)",
        );
        assert.equal(
          await custom.evaluate((el) => getComputedStyle(el).color),
          "rgb(255, 255, 255)",
        );
        await page.keyboard.press("Escape");
      }
      // Nearest data-theme wins, including live updates while a body portal is open.
      await page.evaluate(() =>
        document
          .getElementById("theme-scope")
          .setAttribute("data-theme", "light"),
      );
      await page
        .getByRole("button", { name: "Document actions", exact: true })
        .click();
      const menu = page.getByRole("menu", {
        name: "Document actions",
        exact: true,
      });
      assert.equal(await menu.getAttribute("data-yads-theme"), "light");
      await page.evaluate(() =>
        document
          .getElementById("theme-scope")
          .setAttribute("data-theme", "dark"),
      );
      await page.waitForFunction(
        () =>
          document
            .querySelector('[role="menu"][aria-label="Document actions"]')
            ?.getAttribute("data-yads-theme") === "dark",
      );
      await page.keyboard.press("Escape");
      // System default with no theme provider/classes.
      await page.evaluate(() => {
        document.documentElement.className = "";
        document.getElementById("theme-scope").removeAttribute("class");
        document.getElementById("theme-scope").removeAttribute("data-theme");
      });
      await page.emulateMedia({ colorScheme: "dark" });
      await assertDropdownSurface(page, "dark");
      await page.emulateMedia({ colorScheme: "light" });
      await assertDropdownSurface(page, "light");
      await page
        .getByRole("button", { name: "Document actions", exact: true })
        .focus();
      await page.keyboard.press("Space");
      await page
        .getByRole("menuitem", { name: "Rename", exact: true })
        .waitFor();
      await page.waitForFunction(
        () => document.activeElement?.textContent === "Rename",
      );
      await page.keyboard.press("Tab");
      assert.equal(
        await page
          .getByRole("menuitem", { name: "Rename", exact: true })
          .evaluate((el) => el === document.activeElement),
        true,
        "Radix prevents Tab while the menu is open",
      );
      await page.keyboard.press("Escape");
      await menu.waitFor({ state: "hidden" });
      await page.waitForFunction(
        () => document.activeElement?.textContent === "Document actions",
      );
      await page.keyboard.press("Tab");
      assert.equal(
        await page
          .getByRole("button", { name: "Editor preferences", exact: true })
          .evaluate((el) => el === document.activeElement),
        true,
        "Tab continues after Escape restores trigger focus",
      );
      assert.deepEqual(errors, []);
    },
  );
  console.log(
    "Passed: all actual collapsed clipboard modules, real shadcn LOCAL registry add, dependency/target checks, fresh TypeScript/Vite consumer, asChild DOM/props/refs/keyboard/selections/submenus, isolated scoped light/dark/mobile/submenu portals, live themes, system fallback and custom palette with consumer Tailwind utilities (no site stylesheet)",
  );
} finally {
  await browser.close();
}
