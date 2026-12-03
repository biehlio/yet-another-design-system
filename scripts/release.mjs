import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFile, writeFile, rm } from "node:fs/promises";
import { resolve } from "node:path";

const [action, directory = "out"] = process.argv.slice(2);
assert.ok(
  action !== "build" || process.argv.length === 3,
  "Build always uses out/; only check accepts an export directory",
);
const root = resolve(directory);
const revision = execFileSync("git", ["rev-parse", "HEAD"], {
  encoding: "utf8",
}).trim();
assert.match(revision, /^[a-f0-9]{40}$/);
if (process.env.CF_PAGES_COMMIT_SHA)
  assert.equal(
    process.env.CF_PAGES_COMMIT_SHA,
    revision,
    "Pages revision must match the checked-out source",
  );

if (process.env.CF_PAGES_BRANCH === "production")
  assert.equal(
    process.env.YADS_APPROVED_PRODUCTION_SHA,
    revision,
    "Production requires owner approval of this exact revision",
  );

function run(args) {
  execFileSync("pnpm", args, { stdio: "inherit" });
}

async function check() {
  await readFile(resolve(root, "index.html"));
  await readFile(resolve(root, "404.html")); // Prevent Pages' implicit SPA fallback.
  for (const item of ["button", "card", "switch"]) {
    const html = await readFile(resolve(root, item, "index.html"), "utf8");
    const commands = [
      ...html.matchAll(
        /<code\b[^>]*\bdata-install-command(?:="[^"]*")?[^>]*>([^<]*)<\/code>/g,
      ),
    ].map((match) => match[1]);
    assert.deepEqual(
      commands,
      [
        `pnpm dlx shadcn@4.23.1 add biehlio/yet-another-design-system/${item}#${revision}`,
      ],
      `${item} install command must pin the release revision`,
    );
  }
  const registry = JSON.parse(await readFile("registry.json", "utf8"));
  for (const item of registry.items) {
    for (const file of item.files) await readFile(file.path);
    for (const dependency of item.registryDependencies || []) {
      // GitHub registry dependencies must be pinned too; npm dependencies are separate.
      assert.ok(
        dependency.endsWith(`#${revision}`),
        `${item.name}: unpinned registry dependency ${dependency}`,
      );
    }
  }
  console.log(`Release export verified: ${revision}`);
}

if (action === "check") {
  await check();
} else if (action === "build") {
  // Never leave an earlier successful export available after a failed gate.
  await rm(root, { recursive: true, force: true });
  run(["lint"]);
  run(["typecheck"]);
  run(["test:local"]);
  run(["test:release"]);
  run(["build"]);
  // Validate every registry item without publishing a runtime registry API.
  run(["exec", "shadcn", "build", "--output", ".next/release-registry"]);
  await check();
  await writeFile(
    resolve(root, "release.json"),
    JSON.stringify({ revision }, null, 2) + "\n",
  );
} else {
  throw new Error(
    "Usage: node scripts/release.mjs <build|check> [export-directory]",
  );
}
