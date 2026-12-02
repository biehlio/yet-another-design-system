import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { open, readFile } from 'node:fs/promises';
import { realpathSync } from 'node:fs';
import { createConnection, createServer } from 'node:net';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseEnv } from 'node:util';

const root = fileURLToPath(new URL('../', import.meta.url));

export async function prepareLocalEnv(path) {
  // Append only missing settings; never replace a developer's secret or credentials.
  const file = await open(path, 'a+', 0o600);
  try {
    await file.chmod(0o600);
    const content = await file.readFile('utf8');
    const saved = parseEnv(content);
    const defaults = {
      PAYLOAD_SECRET: randomBytes(32).toString('hex'),
      LOCAL_CMS_ADMIN_EMAIL: 'admin@yads.example',
      LOCAL_CMS_ADMIN_PASSWORD: randomBytes(24).toString('hex'),
    };
    const missing = Object.entries(defaults).filter(([key]) => !saved[key] && !process.env[key]);
    if (missing.length) await file.writeFile(`\n${missing.map(([key, value]) => `${key}=${value}`).join('\n')}\n`);
  } finally {
    await file.close();
  }
}

async function hasListener(port, host) {
  return new Promise(resolve => {
    const socket = createConnection({ port, host });
    const finish = occupied => { socket.destroy(); resolve(occupied); };
    socket.once('connect', () => finish(true));
    socket.once('error', error => finish(!['ECONNREFUSED', 'EAFNOSUPPORT', 'ENETUNREACH', 'EADDRNOTAVAIL'].includes(error.code)));
    socket.setTimeout(500, () => finish(true)); // Be conservative if a probe stalls.
  });
}

export async function reservePorts(preferred) {
  const reservations = [];
  async function reserve(port) {
    // Wildcard binds can coexist with loopback listeners on macOS, so probe
    // both loopback families before reserving the actual service address.
    if ((await Promise.all(['127.0.0.1', '::1'].map(host => hasListener(port, host)))).some(Boolean)) return;
    const server = createServer(socket => socket.destroy());
    try {
      await new Promise((resolve, reject) => {
        server.once('error', reject);
        server.listen({ port, host: '127.0.0.1', exclusive: true }, resolve);
      });
      return { port, server };
    } catch (error) {
      if (!['EADDRINUSE', 'EACCES'].includes(error.code)) throw error;
    }
  }
  try {
    // Claim every available preferred port before allocating any fallback.
    // Otherwise showcase's fallback can steal the CMS's free port 3001.
    for (const port of preferred) reservations.push(await reserve(port));
    for (const [index, start] of preferred.entries()) {
      if (reservations[index]) continue;
      for (let port = start + 1; port <= Math.min(start + 100, 65535); port++) {
        const reservation = await reserve(port);
        if (reservation) { reservations[index] = reservation; break; }
      }
      if (!reservations[index]) throw new Error(`No free port found near ${start}`);
    }
    return {
      ports: reservations.map(({ port }) => port),
      release: () => Promise.all(reservations.map(({ server }) => new Promise((resolve, reject) => server.close(error => error ? reject(error) : resolve())))),
    };
  } catch (error) {
    for (const { server } of reservations.filter(Boolean)) server.close();
    throw error;
  }
}

// Isolated process groups let us stop pnpm, its servers and their workers without
// ever signalling an unrelated listener that happened to occupy a preferred port.
export async function supervise(services) {
  const children = [];
  let finish;
  const firstExit = new Promise(resolve => { finish = resolve; });
  const interrupt = () => finish(130);
  const terminate = () => finish(143);
  process.on('SIGINT', interrupt);
  process.on('SIGTERM', terminate);
  function signalChildren(signal) {
    for (const { child } of children) {
      if (!child.pid) continue;
      try { process.kill(-child.pid, signal); }
      catch (error) {
        // macOS may report EPERM rather than ESRCH for a terminated group.
        const exited = child.exitCode !== null || child.signalCode !== null;
        if (error.code !== 'ESRCH' && !(error.code === 'EPERM' && exited)) console.error(error.message);
      }
    }
  }
  try {
    for (const { name, command, args, cwd = root } of services) {
      const child = spawn(command, args, { cwd, stdio: 'inherit', detached: true });
      const exited = new Promise(resolve => {
        child.once('error', error => {
          console.error(`${name}: ${error.message}`);
          finish(1);
          resolve();
        });
        child.once('exit', (code, signal) => {
          console.log(`${name} stopped (${signal || code}).`);
          finish(code ?? 1);
          resolve();
        });
      });
      children.push({ child, exited });
    }
    return await firstExit;
  } finally {
    signalChildren('SIGTERM');
    const force = setTimeout(() => signalChildren('SIGKILL'), 5000);
    await Promise.all(children.map(({ exited }) => exited));
    signalChildren('SIGKILL'); // Catch workers left behind after a launcher exits.
    clearTimeout(force);
    process.off('SIGINT', interrupt);
    process.off('SIGTERM', terminate);
  }
}

async function main() {
  if (process.platform === 'win32') throw new Error('dev:local requires macOS or Linux for process-group shutdown.');
  if (process.env.NODE_ENV === 'production') throw new Error('dev:local is for local development only.');
  for (const path of ['node_modules/next/package.json', 'cms/node_modules/payload/package.json']) {
    await readFile(new URL(`../${path}`, import.meta.url)).catch(() => {
      throw new Error('Install dependencies first: pnpm install --frozen-lockfile && pnpm --dir cms install --frozen-lockfile');
    });
  }
  const reservation = await reservePorts([3000, 3001, 6006]);
  try {
    await prepareLocalEnv(new URL('../cms/.env.local', import.meta.url));
    const code = await supervise([{ name: 'CMS seed', command: 'pnpm', args: ['--dir', 'cms', 'seed:local'] }]);
    if (code !== 0) return code;
  } finally {
    await reservation.release();
  }
  const [showcase, cms, storybook] = reservation.ports;
  console.log(`\nShowcase:  http://127.0.0.1:${showcase}/\nCMS admin: http://127.0.0.1:${cms}/admin\nStorybook: http://127.0.0.1:${storybook}/\nOccupied preferred ports were skipped. Ctrl-C stops all three services.\n`);
  // Explicit ports prevent silent fallback if another process wins the brief
  // reservation-to-launch race. In that case the group stops; no listener is killed.
  return supervise([
    { name: 'Showcase', command: 'pnpm', args: ['exec', 'next', 'dev', '--hostname', '127.0.0.1', '--port', String(showcase)] },
    { name: 'CMS', command: 'pnpm', args: ['exec', 'next', 'dev', '--hostname', '127.0.0.1', '--port', String(cms)], cwd: fileURLToPath(new URL('../cms/', import.meta.url)) },
    { name: 'Storybook', command: 'pnpm', args: ['exec', 'storybook', 'dev', '--host', '127.0.0.1', '--port', String(storybook), '--ci', '--exact-port'] },
  ]);
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  main().then(code => { process.exitCode = code; }).catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
