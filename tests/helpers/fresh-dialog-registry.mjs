import assert from 'node:assert/strict';
import { execFile, spawn } from 'node:child_process';
import { cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';

import { prepareDocumentationConsumer } from './documentation-consumer.mjs';

const run = promisify(execFile);

/** Real registry installation; prepare writes copied consumer modules, verify inspects the built app. */
export async function withFreshDialogRegistry(prepare, verify) {
  const scratch = await mkdtemp(
    join(tmpdir(), 'yads-dialog-consumer-'),
  );
  const consumer = join(scratch, 'consumer');
  const payload = join(scratch, 'registry');
  let vite;
  let passed = false;
  const registry = createServer(async (request, response) => {
    if (!['/dialog.json', '/button.json'].includes(request.url)) return response.writeHead(404).end();
    response.setHeader('Content-Type', 'application/json');
    response.end(await readFile(join(payload, request.url.slice(1))));
  });
  async function command(args, cwd) {
    console.log(`> pnpm ${args.join(' ')} (cwd: ${cwd})`);
    const result = await run('pnpm', args, {
      cwd,
      timeout: 180_000,
      maxBuffer: 5_000_000,
    });
    console.log(result.stdout, result.stderr);
  }
  try {
    await cp(
      new URL('../fixtures/button-registry/', import.meta.url),
      consumer,
      { recursive: true },
    );
    await rm(join(consumer, 'src/main.tsx.template'));
    await prepare(consumer);
    await command(
      ['exec', 'shadcn', 'build', '--output', payload],
      process.cwd(),
    );
    await new Promise((resolve) => registry.listen(0, '127.0.0.1', resolve));
    const registryBase = `http://127.0.0.1:${registry.address().port}`;
    const registryUrl = `${registryBase}/dialog.json`;
    await command(['install', '--ignore-scripts'], consumer);
    const installed = await run(
      join(process.cwd(), 'node_modules/.bin/shadcn'),
      ['add', registryUrl, '--yes', '--cwd', consumer],
      { timeout: 180_000, maxBuffer: 5_000_000 },
    );
    console.log(
      `> shadcn@4.23.1 add ${registryUrl} --yes --cwd ${consumer}\n${installed.stdout}\n${installed.stderr}`,
    );
    const pkg = JSON.parse(
      await readFile(join(consumer, 'package.json'), 'utf8'),
    );
    for (const dependency of [
      '@radix-ui/react-dialog',
      '@fontsource-variable/jetbrains-mono',
    ])
      assert.ok(pkg.dependencies[dependency], `Installed ${dependency}`);
    assert.equal(pkg.dependencies['@radix-ui/react-slot'], undefined, 'Dialog has no Button dependency');
    for (const filename of ['yads-dialog.tsx', 'dialog.module.css'])
      assert.ok(
        (await readFile(join(consumer, 'src/components/ui', filename))).length,
      );
    // Examples explicitly install the separately released Button item.
    const button = await run(join(process.cwd(), 'node_modules/.bin/shadcn'), ['add', `${registryBase}/button.json`, '--yes', '--cwd', consumer], { timeout: 180_000, maxBuffer: 5_000_000 });
    console.log(button.stdout, button.stderr);
    const typeChecks = await readFile(new URL('../dialog-types.tsx', import.meta.url), 'utf8');
    await writeFile(join(consumer, 'src/dialog-types.tsx'), typeChecks.replace('../src/components/ui/yads-dialog', '@/components/ui/yads-dialog'));
    await prepareDocumentationConsumer(consumer, payload);
    await command(['exec', 'tsc', '--noEmit'], consumer);
    await command(['exec', 'vite', 'build'], consumer);
    // Verify the installed client module can be imported directly by an RSC page.
    await mkdir(join(consumer, 'app'));
    await writeFile(join(consumer, 'app/layout.tsx'), `import type { ReactNode } from 'react';
export default function Layout({ children }: { children: ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
`);
    await writeFile(join(consumer, 'app/page.tsx'), `import { Dialog, DialogTrigger, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/yads-dialog';
export default function Page() {
  return <main><h1>Server rendered Dialog</h1><Dialog>
    <DialogTrigger>Server dialog trigger</DialogTrigger>
    <DialogContent><DialogTitle>Server dialog title</DialogTitle><DialogDescription>Client primitives imported from a server component.</DialogDescription></DialogContent>
  </Dialog></main>;
}
`);
    await writeFile(join(consumer, 'next.config.mjs'), 'export default { output: "export", experimental: { cpus: 1 } };\n');
    await command(['exec', 'next', 'build'], consumer);
    const serverPage = await readFile(join(consumer, 'out/index.html'), 'utf8');
    assert.match(serverPage, /Server rendered Dialog/);
    assert.match(serverPage, /Server dialog trigger/);
    const reservation = createServer();
    await new Promise((resolve) => reservation.listen(0, '127.0.0.1', resolve));
    const port = reservation.address().port;
    await new Promise((resolve) => reservation.close(resolve));
    vite = spawn(
      'pnpm',
      [
        'exec',
        'vite',
        'preview',
        '--host',
        '127.0.0.1',
        '--port',
        String(port),
        '--strictPort',
      ],
      { cwd: consumer, stdio: 'pipe', detached: true },
    );
    let output = '';
    vite.stdout.on('data', (chunk) => {
      output += chunk;
    });
    vite.stderr.on('data', (chunk) => {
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
        process.kill(-vite.pid, 'SIGTERM');
      } catch (error) {
        if (error.code !== 'ESRCH') throw error;
      }
    }
    await new Promise((resolve) => registry.close(resolve));
    if (passed && !process.env.YADS_KEEP_CONSUMER)
      await rm(scratch, { recursive: true, force: true });
    else console.log(`Consumer evidence retained: ${scratch}`);
  }
}
