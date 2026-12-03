import { execFile } from 'node:child_process';
import { access, readFile, readdir, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { join } from 'node:path';
import { promisify } from 'node:util';

const run = promisify(execFile);

/** Samples compose separately released YADS items and assume consumer Tailwind. */
export async function prepareDocumentationConsumer(consumer, payload) {
  const items = new Set();
  async function inspect(directory) {
    for (const entry of await readdir(directory, { withFileTypes: true })) {
      const file = join(directory, entry.name);
      if (entry.isDirectory()) await inspect(file);
      else if (/\.tsx?$/.test(entry.name)) {
        const source = await readFile(file, 'utf8');
        for (const match of source.matchAll(/from ['"]@\/components\/ui\/yads-([a-z-]+)['"]/g)) items.add(match[1]);
      }
    }
  }
  await inspect(join(consumer, 'src'));
  const registry = createServer(async (request, response) => {
    if (!/^\/[a-z-]+\.json$/.test(request.url)) return response.writeHead(404).end();
    try {
      const body = await readFile(join(payload, request.url.slice(1)));
      response.setHeader('Content-Type', 'application/json');
      response.end(body);
    } catch { response.writeHead(404).end(); }
  });
  await new Promise(resolve => registry.listen(0, '127.0.0.1', resolve));
  try {
    for (const item of items) {
      try { await access(join(consumer, `src/components/ui/yads-${item}.tsx`)); continue; }
      catch { /* Install explicitly imported companion items, not transitive assumptions. */ }
      await run(join(process.cwd(), 'node_modules/.bin/shadcn'), [
        'add', `http://127.0.0.1:${registry.address().port}/${item}.json`, '--yes', '--cwd', consumer,
      ], { timeout: 180_000, maxBuffer: 5_000_000 });
    }
  } finally { await new Promise(resolve => registry.close(resolve)); }
  await run('pnpm', ['add', '-D', 'tailwindcss@3.4.19', 'postcss@8'], {
    cwd: consumer, timeout: 180_000, maxBuffer: 5_000_000,
  });
  await writeFile(join(consumer, 'tailwind.config.cjs'), 'module.exports = { content: ["./src/**/*.{ts,tsx}"], corePlugins: { preflight: false } };\n');
  await writeFile(join(consumer, 'postcss.config.cjs'), 'module.exports = { plugins: { tailwindcss: {} } };\n');
  await writeFile(join(consumer, 'src/sample-utilities.css'), '@tailwind utilities;\n');
  const main = join(consumer, 'src/main.tsx');
  await writeFile(main, `import './sample-utilities.css';\n${await readFile(main, 'utf8')}`);
}
