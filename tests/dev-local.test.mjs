import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { parseEnv } from 'node:util';
import test from 'node:test';
import { prepareLocalEnv, reservePorts, supervise } from '../scripts/dev-local.mjs';

const runner = new URL('../scripts/dev-local.mjs', import.meta.url).href;

test('local env is private and stable, and preserves existing settings', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'yads-env-'));
  try {
    const path = join(dir, '.env.local');
    await prepareLocalEnv(path);
    const content = await readFile(path, 'utf8');
    const env = parseEnv(content);
    assert.equal(env.LOCAL_CMS_ADMIN_EMAIL, 'admin@yads.example');
    assert.ok(env.LOCAL_CMS_ADMIN_PASSWORD.length >= 16);
    assert.ok(env.PAYLOAD_SECRET.length >= 32);
    assert.equal((await stat(path)).mode & 0o777, 0o600);
    await prepareLocalEnv(path);
    assert.equal(await readFile(path, 'utf8'), content);
    await writeFile(path, 'PAYLOAD_SECRET=keep-this-secret\nCUSTOM=value\n');
    await prepareLocalEnv(path);
    const saved = parseEnv(await readFile(path, 'utf8'));
    assert.equal(saved.PAYLOAD_SECRET, 'keep-this-secret');
    assert.equal(saved.CUSTOM, 'value');
  } finally { await rm(dir, { recursive: true, force: true }); }
});

test('occupied IPv4 and IPv6 ports are skipped; reservations stay distinct and release', async () => {
  for (const host of ['127.0.0.1', '::1']) {
    const busy = createServer();
    busy.listen(0, host);
    await once(busy, 'listening');
    const occupied = busy.address().port;
    let reserved;
    try {
      reserved = await reservePorts([occupied, occupied]);
      assert.ok(reserved.ports.every(port => port !== occupied));
      assert.equal(new Set(reserved.ports).size, 2);
      assert.ok(busy.listening, 'never close the existing listener');
    } finally {
      if (reserved) await reserved.release();
      await new Promise(resolve => busy.close(resolve));
    }
    const free = await reservePorts([occupied]);
    assert.deepEqual(free.ports, [occupied]);
    await free.release();
  }
});

test('a fallback cannot steal another service’s available preferred port', async () => {
  const busy = createServer();
  busy.listen(0, '127.0.0.1');
  await once(busy, 'listening');
  const occupied = busy.address().port;
  let reservation;
  try {
    const probe = await reservePorts([occupied]);
    const preferredForCms = probe.ports[0];
    await probe.release();
    reservation = await reservePorts([occupied, preferredForCms]);
    assert.equal(reservation.ports[1], preferredForCms, 'CMS keeps its free preferred port even when showcase needs a fallback');
    assert.notEqual(reservation.ports[0], preferredForCms);
  } finally {
    if (reservation) await reservation.release();
    await new Promise(resolve => busy.close(resolve));
  }
});

test('a failed launcher stops its sibling and its descendant process', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'yads-process-'));
  const marker = join(dir, 'stopped');
  try {
    const sibling = `import { spawn } from 'node:child_process';
      spawn(process.execPath, ['--input-type=module', '-e', ${JSON.stringify(`import { writeFileSync } from 'node:fs'; process.on('SIGTERM', () => { writeFileSync(${JSON.stringify(marker)}, 'stopped'); process.exit(0); }); setInterval(() => {}, 1000);`)}], { stdio: 'inherit' });
      setInterval(() => {}, 1000);`;
    const result = await supervise([
      { name: 'worker', command: process.execPath, args: ['--input-type=module', '-e', sibling] },
      { name: 'failure', command: process.execPath, args: ['-e', 'setTimeout(() => process.exit(7), 1000)'] },
    ]);
    assert.equal(result, 7);
    assert.equal(await readFile(marker, 'utf8'), 'stopped');
    assert.equal(await supervise([{ name: 'missing', command: join(dir, 'missing-command'), args: [] }]), 1);
  } finally { await rm(dir, { recursive: true, force: true }); }
});

test('launcher selects free ports and serves all three URLs without touching another listener', { timeout: 15000 }, async () => {
  const dir = await mkdtemp(join(tmpdir(), 'yads-launcher-'));
  let coordinator;
  let urls = [];
  const busy = createServer(socket => socket.destroy());
  // Occupy the preferred port ourselves if another application is not already there.
  let ownsBusy = false;
  try {
    await new Promise((resolve, reject) => { busy.once('error', reject); busy.listen(3000, '127.0.0.1', resolve); });
    ownsBusy = true;
  } catch (error) { if (error.code !== 'EADDRINUSE') throw error; }
  try {
    for (const path of ['scripts', 'bin', 'node_modules/next', 'cms/node_modules/payload']) await mkdir(join(dir, path), { recursive: true });
    await writeFile(join(dir, 'scripts/dev-local.mjs'), await readFile(new URL(runner)));
    for (const path of ['node_modules/next/package.json', 'cms/node_modules/payload/package.json']) await writeFile(join(dir, path), '{}');
    // Exercise the actual coordinator without starting Next.js against the user's
    // existing build locks/database. CMS behavior has separate database tests.
    await writeFile(join(dir, 'bin/pnpm'), `#!${process.execPath}
const { createServer } = require('node:http');
const args = process.argv.slice(2);
if (args.includes('seed:local')) process.exit(0);
const index = args.findIndex(arg => arg === '--port');
if (index < 0 || !args.includes('127.0.0.1')) process.exit(9);
const server = createServer((req, res) => res.end('local service'));
server.listen(Number(args[index + 1]), '127.0.0.1', () => console.log('READY'));
process.on('SIGTERM', () => { server.closeAllConnections(); server.close(() => process.exit(0)); });
`, { mode: 0o700 });
    coordinator = spawn(process.execPath, [join(dir, 'scripts/dev-local.mjs')], {
      env: { ...process.env, NODE_ENV: 'development', PATH: `${join(dir, 'bin')}:${process.env.PATH}` },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    let output = '';
    await new Promise((resolve, reject) => {
      coordinator.stdout.on('data', data => {
        output += data.toString();
        if ((output.match(/READY/g) || []).length === 3) resolve();
      });
      coordinator.stderr.on('data', data => { output += data.toString(); });
      coordinator.once('error', reject);
      coordinator.once('exit', code => reject(new Error(`Early exit ${code}: ${output}`)));
    });
    urls = output.match(/http:\/\/127\.0\.0\.1:\d+\/(?:admin)?/g);
    assert.equal(urls.length, 3);
    assert.equal(new Set(urls.map(url => new URL(url).port)).size, 3);
    assert.ok(urls.every(url => new URL(url).port !== '3000'));
    for (const url of urls) assert.equal(await (await fetch(url)).text(), 'local service');
    const exited = once(coordinator, 'exit');
    coordinator.kill('SIGINT');
    assert.equal((await exited)[0], 130);
    for (const url of urls) await assert.rejects(fetch(url));
    if (ownsBusy) assert.ok(busy.listening);
  } finally {
    if (coordinator && coordinator.exitCode === null) {
      const exited = once(coordinator, 'exit');
      coordinator.kill('SIGTERM');
      await exited;
    }
    if (ownsBusy) await new Promise(resolve => busy.close(resolve));
    await rm(dir, { recursive: true, force: true });
  }
});

test('Ctrl-C on the coordinator stops all children', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'yads-interrupt-'));
  const marker = join(dir, 'stopped');
  const childCode = `import { writeFileSync } from 'node:fs';
    process.on('SIGTERM', () => { writeFileSync(${JSON.stringify(marker)}, 'stopped'); process.exit(0); });
    console.log('READY'); setInterval(() => {}, 1000);`;
  const coordinator = spawn(process.execPath, ['--input-type=module', '-e', `
    import { supervise } from ${JSON.stringify(runner)};
    process.exitCode = await supervise([{ name: 'test', command: process.execPath, args: ['--input-type=module', '-e', ${JSON.stringify(childCode)}] }]);
  `], { stdio: ['ignore', 'pipe', 'pipe'] });
  try {
    await new Promise((resolve, reject) => {
      coordinator.stdout.on('data', data => { if (data.toString().includes('READY')) resolve(); });
      coordinator.once('error', reject);
      coordinator.once('exit', code => reject(new Error(`Early coordinator exit: ${code}`)));
    });
    const exited = once(coordinator, 'exit');
    coordinator.kill('SIGINT');
    const [code] = await exited;
    assert.equal(code, 130);
    assert.equal(await readFile(marker, 'utf8'), 'stopped');
  } finally {
    coordinator.kill('SIGTERM');
    await rm(dir, { recursive: true, force: true });
  }
});
