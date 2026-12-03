import assert from "node:assert/strict";
import { execFile, spawn } from "node:child_process";
import { cp, mkdtemp, readFile, rm } from "node:fs/promises";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";

import { prepareDocumentationConsumer } from './documentation-consumer.mjs';

const run = promisify(execFile);

/** Real registry installation; prepare writes copied consumer modules, verify inspects the built app. */
export async function withFreshDropdownRegistry(prepare, verify) {
  const scratch = await mkdtemp(join(tmpdir(), "yads-dropdown-menu-consumer-"));
  const consumer = join(scratch, "consumer");
  const payload = join(scratch, "registry");
  let vite;
  let passed = false;
  const registry = createServer(async (request, response) => {
    if (request.url !== "/dropdown-menu.json")
      return response.writeHead(404).end();
    response.setHeader("Content-Type", "application/json");
    response.end(await readFile(join(payload, "dropdown-menu.json")));
  });
  async function command(args, cwd) {
    console.log(`> pnpm ${args.join(" ")} (cwd: ${cwd})`);
    const result = await run("pnpm", args, {
      cwd,
      timeout: 180_000,
      maxBuffer: 5_000_000,
    });
    console.log(result.stdout, result.stderr);
  }
  try {
    await cp(
      new URL("../fixtures/dropdown-menu-registry/", import.meta.url),
      consumer,
      { recursive: true },
    );
    await prepare(consumer);
    await command(
      ["exec", "shadcn", "build", "--output", payload],
      process.cwd(),
    );
    await new Promise((resolve) => registry.listen(0, "127.0.0.1", resolve));
    const registryUrl = `http://127.0.0.1:${registry.address().port}/dropdown-menu.json`;
    await command(["install", "--ignore-scripts"], consumer);
    const installed = await run(
      join(process.cwd(), "node_modules/.bin/shadcn"),
      ["add", registryUrl, "--yes", "--cwd", consumer],
      { timeout: 180_000, maxBuffer: 5_000_000 },
    );
    console.log(
      `> shadcn@4.23.1 add ${registryUrl} --yes --cwd ${consumer}\n${installed.stdout}\n${installed.stderr}`,
    );
    const pkg = JSON.parse(
      await readFile(join(consumer, "package.json"), "utf8"),
    );
    for (const dependency of [
      "@radix-ui/react-dropdown-menu",
      "@radix-ui/react-slot",
      "lucide-react",
      "@fontsource-variable/jetbrains-mono",
    ])
      assert.ok(pkg.dependencies[dependency], `Installed ${dependency}`);
    for (const filename of [
      "yads-dropdown-menu.tsx",
      "dropdown-menu.module.css",
    ])
      assert.ok(
        (await readFile(join(consumer, "src/components/ui", filename))).length,
      );
    await prepareDocumentationConsumer(consumer, payload);
    await command(["exec", "tsc", "--noEmit"], consumer);
    await command(["exec", "vite", "build"], consumer);
    const reservation = createServer();
    await new Promise((resolve) => reservation.listen(0, "127.0.0.1", resolve));
    const port = reservation.address().port;
    await new Promise((resolve) => reservation.close(resolve));
    vite = spawn(
      "pnpm",
      [
        "exec",
        "vite",
        "preview",
        "--host",
        "127.0.0.1",
        "--port",
        String(port),
        "--strictPort",
      ],
      { cwd: consumer, stdio: "pipe", detached: true },
    );
    let output = "";
    vite.stdout.on("data", (chunk) => {
      output += chunk;
    });
    vite.stderr.on("data", (chunk) => {
      output += chunk;
    });
    const url = `http://127.0.0.1:${port}`;
    let ready = false;
    for (let attempt = 0; attempt < 100; attempt++) {
      if (vite.exitCode !== null) throw new Error(output);
      try {
        if ((await fetch(url)).ok) {
          ready = true;
          break;
        }
      } catch {
        /* Wait for our owned preview server to start. */
      }
      await new Promise((resolve) => setTimeout(resolve, 100));
    }
    assert.ok(ready, `Consumer preview started: ${output}`);
    await verify(url);
    passed = true;
  } finally {
    if (vite?.pid) {
      try {
        process.kill(-vite.pid, "SIGTERM");
      } catch (error) {
        if (error.code !== "ESRCH") throw error;
      }
    }
    await new Promise((resolve) => registry.close(resolve));
    if (passed && !process.env.YADS_KEEP_CONSUMER)
      await rm(scratch, { recursive: true, force: true });
    else console.log(`Consumer evidence retained: ${scratch}`);
  }
}
