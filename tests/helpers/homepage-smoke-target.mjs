import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { serveInputArtifact } from './input-static-server.mjs';

export function parseHomepageSmokeArgs(args) {
  assert.ok(args.length <= 2, 'Usage: pnpm test:landing [preview-url [expected-sha]]');
  const [preview, expectedRevision] = args;
  let url;
  if (preview !== undefined) {
    url = new URL(preview);
    assert.ok(['http:', 'https:'].includes(url.protocol), 'Preview URL must use HTTP or HTTPS');
  }
  if (expectedRevision !== undefined) assert.match(expectedRevision, /^[a-f0-9]{40}$/, 'Expected a full Git SHA');
  return { url: url?.href.replace(/\/$/, ''), expectedRevision };
}

export async function createHomepageSmokeTarget(args = process.argv.slice(2)) {
  const options = parseHomepageSmokeArgs(args);
  const checkoutRevision = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: fileURLToPath(new URL('../../', import.meta.url)), encoding: 'utf8' }).trim();
  let html;
  let owned;
  if (options.url) {
    const response = await fetch(options.url, { signal: AbortSignal.timeout(15_000) });
    assert.equal(response.status, 200, `Preview homepage must return HTTP 200: ${options.url}`);
    html = Buffer.from(await response.arrayBuffer());
  } else {
    html = await readFile('out/index.html');
    owned = await serveInputArtifact('out');
  }
  return {
    mode: owned ? 'local' : 'preview',
    checkoutRevision,
    expectedRevision: owned ? checkoutRevision : options.expectedRevision ?? null,
    url: owned?.url ?? options.url,
    artifact: owned ? resolve('out') : options.url,
    homepageSha256: createHash('sha256').update(html).digest('hex'),
    close: async () => { await owned?.close(); },
  };
}

export function assertHomepageInstallCommand(command, slug, expectedRevision) {
  assert.match(command, new RegExp(`/${slug}#[a-f0-9]{40}$`), `${slug} command must contain a full revision pin`);
  if (expectedRevision) assert.ok(command.endsWith(`/${slug}#${expectedRevision}`), `${slug} command must pin expected revision ${expectedRevision}`);
}
