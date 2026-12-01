import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { randomUUID } from 'node:crypto';
import test from 'node:test';

// Run each CLI invocation in its own process, as an editor would between sessions.
test('publish edits, restore from Git, remove the final entry and reject reserved URLs', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'payload-catalog-'));
  const snapshot = join(dir, 'catalog.json');
  const secret = randomUUID();
  function run(db, args) {
    return execFileSync(process.execPath, ['--import', 'tsx', ...args], {
      encoding: 'utf8', env: { ...process.env, PAYLOAD_SECRET: secret,
        CATALOG_DATABASE_URL: pathToFileURL(join(dir, db)).href,
        CATALOG_SNAPSHOT: snapshot, PAYLOAD_TELEMETRY_DISABLED: 'true' },
      stdio: 'pipe', timeout: 30000,
    });
  }
  const cli = (db, command) => run(db, ['scripts/catalog.ts', command]);
  function edit(db, statements) {
    run(db, ['--input-type=module', '-e', `
      import { getPayload } from 'payload';
      import config from './payload.config.ts';
      const p = await getPayload({ config });
      const { docs } = await p.find({ collection: 'catalog', sort: 'position' });
      ${statements}
      await p.destroy(); process.exit(0);`]);
  }
  const row = (name, slug) => ({ group: 'Components', name, slug });
  try {
    await writeFile(snapshot, JSON.stringify([row('A', 'a'), row('B', 'b'), row('C', 'c')]));
    cli('original.db', 'seed');
    edit('original.db', `
      await p.update({collection:'catalog',id:docs[1].id,data:{position:-1,name:'Renamed',slug:'renamed'}});
      await p.update({collection:'catalog',id:docs[2].id,data:{published:false}});`);
    cli('original.db', 'export');
    const exported = await readFile(snapshot, 'utf8');
    assert.deepEqual(JSON.parse(exported), [row('Renamed', 'renamed'), row('A', 'a')]);
    cli('restored.db', 'seed'); cli('restored.db', 'seed'); cli('restored.db', 'export');
    assert.equal(await readFile(snapshot, 'utf8'), exported);
    edit('restored.db', `for (const doc of docs) await p.update({collection:'catalog',id:doc.id,data:{published:false}});`);
    cli('restored.db', 'export');
    assert.deepEqual(JSON.parse(await readFile(snapshot, 'utf8')), []);
    for (const slug of ['index', '404']) {
      await writeFile(snapshot, JSON.stringify([row('Invalid', slug)]));
      assert.throws(() => cli('restored.db', 'seed'), /slug/i);
    }
  } finally { await rm(dir, { recursive: true, force: true }); }
});
