import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { parseHomepageSmokeArgs } from '../tests/helpers/homepage-smoke-target.mjs';

const args = process.argv.slice(2);
parseHomepageSmokeArgs(args);
const test = name => fileURLToPath(new URL(`../tests/${name}`, import.meta.url));
for (const command of [
  ['--test', test('homepage-components.test.mjs')],
  [test('landing-smoke.mjs'), ...args],
  [test('homepage-history-smoke.mjs'), ...args],
]) {
  const child = spawn(process.execPath, command, { stdio: 'inherit' });
  const code = await new Promise((resolve, reject) => {
    child.once('error', reject);
    child.once('exit', (code, signal) => resolve(signal ? 1 : code));
  });
  if (code !== 0) {
    process.exitCode = code ?? 1;
    break;
  }
}
