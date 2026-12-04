import assert from 'node:assert/strict';
import { execFile, execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { access, cp, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { test } from 'node:test';
import { assertHomepageInstallCommand, parseHomepageSmokeArgs } from './helpers/homepage-smoke-target.mjs';
import { serveInputArtifact } from './helpers/input-static-server.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const revision = execFileSync('git', ['rev-parse', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim();
const run = promisify(execFile);

test('homepage smoke accepts only explicit HTTP(S) targets and full optional revisions', () => {
  assert.deepEqual(parseHomepageSmokeArgs([]), { url: undefined, expectedRevision: undefined });
  assert.deepEqual(parseHomepageSmokeArgs(['https://preview.example/']), { url: 'https://preview.example', expectedRevision: undefined });
  assert.deepEqual(parseHomepageSmokeArgs(['http://127.0.0.1:1234', revision]), { url: 'http://127.0.0.1:1234', expectedRevision: revision });
  for (const args of [['not-a-url'], [''], ['file:///tmp/out/index.html'], ['ftp://preview.example/'], ['https://preview.example', 'short'], ['https://preview.example', revision, 'extra']]) {
    assert.throws(() => parseHomepageSmokeArgs(args));
  }
});

test('homepage preview pins accept any full SHA unless an exact revision is supplied', () => {
  const otherRevision = 'a'.repeat(40);
  const command = `pnpm dlx shadcn@4.23.1 add biehlio/yet-another-design-system/input#${otherRevision}`;
  assertHomepageInstallCommand(command, 'input', null);
  assertHomepageInstallCommand(command, 'input', otherRevision);
  assert.throws(() => assertHomepageInstallCommand(command, 'input', 'b'.repeat(40)), /must pin expected revision/);
  assert.throws(() => assertHomepageInstallCommand(command.replace(otherRevision, 'short'), 'input', null), /full revision pin/);
});

test('homepage package command tests the supplied preview without local out, forwards SHA to both browser suites and fails closed', { timeout: 240_000 }, async () => {
  const scratch = await mkdtemp(join(tmpdir(), 'yads-homepage-preview-target-'));
  const fixture = join(scratch, 'checkout-without-out');
  const preview = join(scratch, 'distinct-preview');
  const evidence = process.env.YADS_HOMEPAGE_EVIDENCE || '/tmp/yads-homepage-discovery-evidence';
  let server;
  try {
    await mkdir(fixture);
    await mkdir(evidence, { recursive: true });
    const pkg = JSON.parse(await readFile(join(root, 'package.json'), 'utf8'));
    assert.equal(pkg.scripts['test:landing'], 'node scripts/test-landing.mjs', 'pnpm must append arguments to one forwarding entry point');
    const runner = join(root, 'scripts/test-landing.mjs');
    await writeFile(join(fixture, 'package.json'), JSON.stringify({ private: true, packageManager: pkg.packageManager, scripts: { 'test:landing': `node ${JSON.stringify(runner)}` } }));
    await assert.rejects(access(join(fixture, 'out')), { code: 'ENOENT' });
    await cp(join(root, 'out'), preview, { recursive: true });
    const html = `${await readFile(join(preview, 'index.html'), 'utf8')}\n<!-- distinct owned preview target regression fixture -->\n`;
    await writeFile(join(preview, 'index.html'), html);
    const previewHash = createHash('sha256').update(html).digest('hex');
    const localHash = createHash('sha256').update(await readFile(join(root, 'out/index.html'))).digest('hex');
    assert.notEqual(previewHash, localHash, 'Preview is distinguishable from the local export');
    server = await serveInputArtifact(preview);
    console.log(JSON.stringify({ revision, fixture, localOutAbsent: true, previewUrl: server.url, previewHash, localHash }));
    async function command(label, args) {
      let result;
      try {
        const output = await run('pnpm', ['test:landing', ...args], { cwd: fixture, timeout: 180_000, maxBuffer: 10_000_000, env: { ...process.env, YADS_HOMEPAGE_EVIDENCE: join(evidence, 'preview-target-regression') } });
        result = { code: 0, output: output.stdout + output.stderr };
      } catch (error) {
        result = { code: error.code, output: (error.stdout || '') + (error.stderr || '') };
      }
      await writeFile(join(evidence, `fix-review-target-${revision}-${label}.log`), `${JSON.stringify({ revision, command: ['pnpm', 'test:landing', ...args], cwd: fixture, exitCode: result.code })}\n${result.output}`);
      return result;
    }
    const valid = await command('explicit-preview', [server.url, revision]);
    assert.equal(valid.code, 0, valid.output);
    const targets = valid.output.split('\n').filter(line => line.startsWith('{"mode":')).map(line => JSON.parse(line));
    assert.equal(targets.length, 2, 'Both landing and history suites report their actual target; unit tests received no URL arguments');
    for (const target of targets) {
      assert.equal(target.mode, 'preview');
      assert.equal(target.url, server.url);
      assert.equal(target.artifact, server.url);
      assert.equal(target.homepageSha256, previewHash);
      assert.equal(target.expectedRevision, revision);
    }
    assert.match(valid.output, /Passed homepage URL\/history production acceptance/);
    const mismatch = await command('wrong-sha', [server.url, '0'.repeat(40)]);
    assert.notEqual(mismatch.code, 0);
    assert.match(mismatch.output, /command must pin expected revision/);
    const missing = await command('missing-target', [`${server.url}/missing-preview/`]);
    assert.notEqual(missing.code, 0);
    assert.match(missing.output, /Preview homepage must return HTTP 200/);
    const invalid = await command('invalid-url', ['file:///tmp/not-a-preview']);
    assert.notEqual(invalid.code, 0);
    assert.match(invalid.output, /Preview URL must use HTTP or HTTPS/);
    for (const result of [mismatch, missing, invalid]) assert.doesNotMatch(result.output, /ENOENT.*out\/index\.html/);
    await assert.rejects(access(join(fixture, 'out')), { code: 'ENOENT' });
    console.log('Passed isolated no-out preview forwarding, distinct artifact hash, exact SHA match/mismatch and invalid/404 target rejection without fallback.');
  } finally {
    await server?.close();
    await rm(scratch, { recursive: true, force: true });
  }
});
