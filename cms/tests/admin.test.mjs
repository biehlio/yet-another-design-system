import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { randomUUID } from 'node:crypto';
import test from 'node:test';

test('local admin seeding authenticates once, never resets users, and refuses production', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'yads-admin-'));
  const email = 'admin@yads.example';
  const password = randomUUID();
  const env = { ...process.env, NODE_ENV: 'development', PAYLOAD_SECRET: randomUUID(),
    CATALOG_DATABASE_URL: pathToFileURL(join(dir, 'catalog.db')).href,
    LOCAL_CMS_ADMIN_EMAIL: email, LOCAL_CMS_ADMIN_PASSWORD: password, PAYLOAD_TELEMETRY_DISABLED: 'true' };
  function run(args, overrides = {}) {
    return execFileSync(process.execPath, ['--import', 'tsx', ...args], {
      encoding: 'utf8', env: { ...env, ...overrides }, stdio: 'pipe', timeout: 30000,
    });
  }
  const seed = overrides => run(['scripts/seed-admin.ts'], overrides);
  try {
    assert.match(seed(), /Created local CMS admin/);
    assert.match(seed(), /no account or password was changed/);
    assert.match(seed({ LOCAL_CMS_ADMIN_PASSWORD: randomUUID() }), /no account or password was changed/);
    assert.match(seed({ LOCAL_CMS_ADMIN_EMAIL: 'different@yads.example' }), /no account or password was changed/);
    run(['--input-type=module', '-e', `
      import assert from 'node:assert/strict';
      import { getPayload } from 'payload';
      import config from './payload.config.ts';
      const p = await getPayload({ config });
      try {
        const users = await p.find({ collection: 'users' });
        assert.equal(users.totalDocs, 1);
        const { user } = await p.login({ collection: 'users', data: { email: process.env.LOCAL_CMS_ADMIN_EMAIL, password: process.env.LOCAL_CMS_ADMIN_PASSWORD } });
        assert.equal(user.email, process.env.LOCAL_CMS_ADMIN_EMAIL);
      } finally { await p.destroy(); }
      process.exit(0);
    `]);
    assert.throws(() => seed({ NODE_ENV: 'production' }), /disabled in production/);
  } finally { await rm(dir, { recursive: true, force: true }); }
});
