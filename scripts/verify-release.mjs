import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import { mkdir, rm, writeFile } from "node:fs/promises";
import { chromium } from "playwright-core";
import { releaseItems, releaseInstallCommand } from "./release-contract.mjs";
import { serveInputArtifact } from "../tests/helpers/input-static-server.mjs";

const report = ".next/release-verification.json";
await rm(report, { force: true });
const [showcase, expectedRevision] = process.argv.slice(2);
assert.ok(
  showcase && expectedRevision,
  "Usage: pnpm release:verify <preview-url> <full-git-sha>",
);
assert.match(expectedRevision, /^[a-f0-9]{40}$/);
const revision = execFileSync("git", ["rev-parse", "HEAD"], {
  encoding: "utf8",
}).trim();
assert.equal(
  revision,
  expectedRevision,
  "Verify from a checkout of the showcased revision",
);
const marker = await fetch(new URL("/release.json", showcase));
assert.equal(marker.status, 200);
assert.equal(
  (await marker.json()).revision,
  revision,
  "Hosted release must match candidate",
);
const missing = await fetch(
  new URL("/__yads_release_unknown_route__/", showcase),
);
assert.equal(
  missing.status,
  404,
  "Unknown routes must not silently serve the homepage",
);

const resourceLinks = new Set();
const browser = await chromium.launch({ channel: "chrome" });
try {
  const page = await browser.newPage();
  const failedAssets = [];
  page.on("response", (response) => {
    if (
      response.url().startsWith(new URL(showcase).origin) &&
      response.status() >= 400
    )
      failedAssets.push(`${response.status()} ${response.url()}`);
  });
  page.on("requestfailed", (request) => {
    // Navigating between pages legitimately cancels Next's in-flight prefetches.
    if (request.failure()?.errorText !== "net::ERR_ABORTED")
      failedAssets.push(request.url());
  });
  for (const item of releaseItems) {
    const response = await page.goto(new URL(`/${item}/`, showcase).href);
    assert.equal(response.status(), 200);
    await page.reload({ waitUntil: "networkidle" });
    assert.equal(
      await page.locator("[data-install-command]").innerText(),
      releaseInstallCommand(item, revision),
    );
    for (const href of await page
      .locator('nav[aria-label$="resources"] a')
      .evaluateAll((links) => links.map((link) => link.href))) {
      assert.ok(
        href.startsWith(
          `https://github.com/biehlio/yet-another-design-system/blob/${revision}/`,
        ),
        `Resource link must pin revision: ${href}`,
      );
      resourceLinks.add(href);
    }
  }
  assert.deepEqual(failedAssets, [], "All preview assets must load");
} finally {
  await browser.close();
}

assert.ok(
  resourceLinks.size > 0,
  "Expected revision-pinned source and Storybook setup links",
);
for (const href of resourceLinks) {
  const response = await fetch(href, { method: "HEAD" });
  assert.equal(response.status, 200, `Resource link must resolve: ${href}`);
}

async function run(args) {
  const child = spawn("pnpm", args, { stdio: "inherit" });
  await new Promise((resolve, reject) => {
    child.once("error", reject);
    child.once("exit", (code, signal) =>
      code === 0
        ? resolve()
        : reject(new Error(`pnpm ${args[0]} failed (${signal || code})`)),
    );
  });
}
// Storybook is built from this exact checkout, not a mutable hosted reference.
await run(["build-storybook"]);
const stories = await serveInputArtifact("storybook-static");
try {
  await run(["test:landing", showcase, expectedRevision]);
  await run(["test:switch", showcase]);
  await run(["test:storybook", stories.url]);
  await run(["test:smoke", showcase, stories.url]);
  await run(["test:button:registry", showcase, revision]);
} finally {
  await stories.close();
}
await mkdir(".next", { recursive: true });
await writeFile(
  report,
  JSON.stringify(
    {
      revision,
      showcase,
      verifiedAt: new Date().toISOString(),
      checks: [
        "revision",
        "404",
        "assets",
        "direct-reloads",
        "pinned-commands",
        "landing-light-dark-keyboard-pointer",
        "switch",
        "storybook-same-revision",
        "published-github-consumer",
        "resource-links",
      ],
    },
    null,
    2,
  ) + "\n",
);
console.log(
  `Preview verified. Save ${report} with the deployment ID. This command does NOT promote production.`,
);
