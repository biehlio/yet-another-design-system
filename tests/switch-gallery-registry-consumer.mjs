import assert from "node:assert/strict";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { chromium } from "playwright-core";
import { withFreshRegistry } from "./helpers/fresh-registry.mjs";
import {
  gallerySections,
  galleryPreview,
  assertStateComparison,
  assertLabelRecipes,
  assertOwnershipAndGroups,
  assertCustomization,
} from "./switch-gallery-assertions.mjs";

const base = process.argv[2];
if (!base)
  throw new Error(
    "Pass built documentation URL; verifies LOCAL candidate delivery, not unpublished GitHub delivery",
  );
const browser = await chromium.launch({ channel: "chrome" });
try {
  const context = await browser.newContext({
    permissions: ["clipboard-read", "clipboard-write"],
    reducedMotion: "reduce",
    viewport: { width: 1440, height: 900 },
  });
  const docs = await context.newPage();
  await docs.goto(new URL("/switch/", base).href);
  const snapshots = new Map();
  await withFreshRegistry(
    async (consumer) => {
      const imports = [];
      const examples = [];
      for (const [id, name] of gallerySections) {
        const section = docs.getByRole("region", { name, exact: true });
        assert.equal(
          await section
            .getByRole("button", { name: "Expand source" })
            .getAttribute("aria-expanded"),
          "false",
        );
        snapshots.set(name, await galleryPreview(docs, name).ariaSnapshot());
        await section.getByRole("button", { name: "Copy source" }).click();
        const source = await docs.evaluate(() =>
          navigator.clipboard.readText(),
        );
        assert.match(source, /^"use client";/);
        assert.match(source, /from "@\/components\/ui\/yads-switch"/);
        if (id === "switch-controlled") {
          assert.match(
            source,
            /checked=\{checked\} onCheckedChange=\{setChecked\}/,
          );
          assert.doesNotMatch(source, /defaultChecked/);
        }
        if (id === "switch-uncontrolled") {
          assert.match(source, /defaultChecked/);
          assert.doesNotMatch(source, /useState|onCheckedChange| checked=/);
        }
        await writeFile(join(consumer, `src/${id}.tsx`), source);
        const component = `Example${imports.length}`;
        imports.push(`import ${component} from './${id}';`);
        for (const label of [name, `${name} repeated`]) {
          examples.push(
            `<section aria-label=${JSON.stringify(label)}><h2>${label}</h2><div role="region" aria-label="Live preview"><${component} /></div></section>`,
          );
        }
      }
      await writeFile(
        join(consumer, "src/examples.tsx"),
        `${imports.join("\n")}\nexport default function Examples() { return <main>${examples.join("\n")}</main>; }\n`,
      );
      await writeFile(
        join(consumer, "src/main.tsx"),
        `import { createRoot } from 'react-dom/client';
import Examples from './examples';
createRoot(document.getElementById('root')!).render(<Examples />);
`,
      );
      await mkdir(join(consumer, "app"));
      await writeFile(
        join(consumer, "app/layout.tsx"),
        `import type { ReactNode } from 'react';
export default function Layout({ children }: { children: ReactNode }) { return <html lang="en"><body>{children}</body></html>; }
`,
      );
      await writeFile(
        join(consumer, "app/page.tsx"),
        `import Examples from '../src/examples';
export default function Page() { return <Examples />; }
`,
      );
      await writeFile(
        join(consumer, "next.config.mjs"),
        'export default { output: "export" };\n',
      );
    },
    async (url, consumer) => {
      const html = await readFile(join(consumer, "out/index.html"), "utf8");
      for (const [, name] of gallerySections)
        assert.ok(
          html.includes(name),
          `${name} renders through server-to-client boundary`,
        );
      const page = await context.newPage();
      const errors = [];
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("console", (message) => {
        if (message.type() === "error") errors.push(message.text());
      });
      await page.route("**/favicon.ico", (route) =>
        route.fulfill({ status: 204 }),
      );
      await page.goto(url);
      for (const [, name] of gallerySections) {
        assert.equal(
          await galleryPreview(page, name).ariaSnapshot(),
          snapshots.get(name),
          `${name}: actual clipboard module has documentation preview parity`,
        );
        assert.equal(
          await galleryPreview(page, `${name} repeated`).ariaSnapshot(),
          snapshots.get(name),
        );
      }
      const ids = await page
        .locator("[id]")
        .evaluateAll((nodes) => nodes.map((node) => node.id));
      assert.equal(
        new Set(ids).size,
        ids.length,
        "All eight modules mounted twice have unique IDs",
      );
      assert.ok(
        await page
          .locator("label")
          .evaluateAll((labels) =>
            labels.every(
              (label) =>
                document.getElementById(label.htmlFor)?.getAttribute("role") ===
                "switch",
            ),
          ),
      );
      for (const [, name] of gallerySections) {
        const first = galleryPreview(page, name);
        const second = galleryPreview(page, `${name} repeated`);
        const control = first.getByRole("switch").first();
        const neighbor = second.getByRole("switch").first();
        const checked = await control.getAttribute("aria-checked");
        const label = first.locator("label").first();
        if (await label.count()) await label.click();
        else await control.click();
        assert.notEqual(await control.getAttribute("aria-checked"), checked);
        assert.equal(
          await neighbor.getAttribute("aria-checked"),
          checked,
          `${name}: label/control cannot activate repeated neighbor`,
        );
        await control.click();
      }
      for (const theme of ["light", "dark"]) {
        await page.evaluate((theme) => {
          document.documentElement.className = theme;
        }, theme);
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
            `${theme}/${width}: no consumer overflow`,
          );
          await page.evaluate(() => scrollTo(0, 0));
          await page.screenshot({
            path: `/tmp/yads-switch-gallery-consumer-${theme}-${width}.png`,
            fullPage: true,
          });
        }
        await page.setViewportSize({ width: 1440, height: 900 });
      }
      assert.deepEqual(errors, []);
    },
    { item: "switch", nextBuild: true },
  );
  console.log(
    "Passed: eight actual collapsed clipboard modules mounted twice, preview parity, real shadcn@4.23.1 LOCAL Switch install, dependencies/artifacts, TypeScript/Vite/Next-RSC builds, independent labels/IDs/state and customization without site CSS in light/dark at 1440/390/320. Published GitHub delivery not verified.",
  );
} finally {
  await browser.close();
}
