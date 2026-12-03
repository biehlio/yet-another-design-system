import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtemp, mkdir, rm, writeFile, access } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { test } from "node:test";

const cli = resolve("scripts/release.mjs");
const verifier = resolve("scripts/verify-release.mjs");
const revision = execFileSync("git", ["rev-parse", "HEAD"], {
  encoding: "utf8",
}).trim();

test("release check accepts matching pins and rejects a stale export or missing 404", async () => {
  const directory = await mkdtemp(join(tmpdir(), "yads-release-"));
  try {
    for (const item of ["button", "card", "switch"]) {
      await mkdir(join(directory, item));
      await writeFile(
        join(directory, item, "index.html"),
        `<code data-install-command>pnpm dlx shadcn@4.23.1 add biehlio/yet-another-design-system/${item}#${"0".repeat(40)}</code>`,
      );
    }
    await writeFile(join(directory, "index.html"), "Home");
    await writeFile(join(directory, "404.html"), "Not found");
    const result = spawnSync(process.execPath, [cli, "check", directory], {
      encoding: "utf8",
      env: { ...process.env, CF_PAGES_COMMIT_SHA: revision },
    });
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /button.*revision/i);

    for (const item of ["button", "card", "switch"]) {
      await writeFile(
        join(directory, item, "index.html"),
        `<code data-install-command="">pnpm dlx shadcn@4.23.1 add biehlio/yet-another-design-system/${item}#${revision}</code>`,
      );
    }
    const valid = spawnSync(process.execPath, [cli, "check", directory], {
      encoding: "utf8",
      env: { ...process.env, CF_PAGES_COMMIT_SHA: revision },
    });
    assert.equal(valid.status, 0, valid.stderr);
    assert.match(valid.stdout, /Release export verified/);

    await rm(join(directory, "404.html"));
    const missing404 = spawnSync(process.execPath, [cli, "check", directory], {
      encoding: "utf8",
    });
    assert.notEqual(missing404.status, 0);
    assert.match(missing404.stderr, /404.html/);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("a failed verifier invocation invalidates an earlier success report", async () => {
  const directory = await mkdtemp(join(tmpdir(), "yads-verifier-"));
  const report = join(directory, ".next/release-verification.json");
  try {
    await mkdir(join(directory, ".next"));
    await writeFile(report, '{"revision":"old-success"}');
    const result = spawnSync(
      process.execPath,
      [verifier, "https://example.test", "invalid-sha"],
      { cwd: directory, encoding: "utf8" },
    );
    assert.notEqual(result.status, 0);
    await assert.rejects(access(report), { code: "ENOENT" });
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("Pages metadata cannot relabel a different checked-out revision", () => {
  const result = spawnSync(process.execPath, [cli, "build"], {
    encoding: "utf8",
    env: { ...process.env, CF_PAGES_COMMIT_SHA: "0".repeat(40) },
  });
  assert.notEqual(result.status, 0);
  assert.match(
    result.stderr,
    /Pages revision must match the checked-out source/,
  );
});

test("production builds require approval of the exact candidate SHA", () => {
  const result = spawnSync(
    process.execPath,
    [cli, "check", "/nonexistent-release-export"],
    {
      encoding: "utf8",
      env: {
        ...process.env,
        CF_PAGES_BRANCH: "production",
        YADS_APPROVED_PRODUCTION_SHA: "0".repeat(40),
      },
    },
  );
  assert.notEqual(result.status, 0);
  assert.match(
    result.stderr,
    /Production requires owner approval of this exact revision/,
  );
});

test("build refuses an alternate output directory before deleting anything", () => {
  const result = spawnSync(process.execPath, [cli, "build", "/"], {
    encoding: "utf8",
  });
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /Build always uses out/);
});
