import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from 'playwright-core';
import { withFreshRegistry } from './helpers/fresh-registry.mjs';
import {
  assertSwitchReset,
  assertSwitchExternal,
} from './switch-reset-assertions.mjs';

const radixVersion = process.env.RADIX_SWITCH_VERSION;

const base = process.argv[2];
if (!base)
  throw new Error(
    'Pass the built docs URL (LOCAL candidate payload, not remote delivery)',
  );
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const context = await browser.newContext({
    permissions: ['clipboard-read', 'clipboard-write'],
    reducedMotion: 'reduce',
  });
  const docs = await context.newPage();
  await docs.goto(new URL('/switch/', base).href);
  await withFreshRegistry(
    async (consumer) => {
      for (const [name, title] of [
        ['uncontrolled', 'Uncontrolled reset'],
        ['controlled', 'Controlled reset'],
        ['external', 'External form association'],
      ]) {
        const example = docs.getByRole('region', { name: title, exact: true });
        assert.equal(
          await example
            .getByRole('button', { name: 'Expand source', exact: true })
            .getAttribute('aria-expanded'),
          'false',
        );
        await example
          .getByRole('button', { name: 'Copy source', exact: true })
          .click();
        const source = await docs.evaluate(() =>
          navigator.clipboard.readText(),
        );
        assert.match(source, /^"use client";/);
        assert.match(source, /from "@\/components\/ui\/yads-switch"/);
        assert.match(source, /new FormData\(event.currentTarget\)/);
        await writeFile(join(consumer, `src/${name}.tsx`), source);
      }
      await writeFile(
        join(consumer, 'src/examples.tsx'),
        `import Uncontrolled from './uncontrolled';
import Controlled from './controlled';
import External from './external';
export default function Examples() { return <main style={{ maxWidth: "50rem", margin: "auto", display: "grid", gap: "2rem" }}>
  <section aria-label="First uncontrolled"><Uncontrolled /></section>
  <section aria-label="Second uncontrolled"><Uncontrolled /></section>
  <section aria-label="First controlled"><Controlled /></section>
  <section aria-label="Second controlled"><Controlled /></section>
  <section aria-label="First external"><External /></section>
  <section aria-label="Second external"><External /></section>
</main>; }
`,
      );
      await writeFile(
        join(consumer, 'src/main.tsx'),
        `import { createRoot } from 'react-dom/client';
import Examples from './examples';
createRoot(document.getElementById('root')!).render(<Examples />);
`,
      );
      await mkdir(join(consumer, 'app'));
      await writeFile(
        join(consumer, 'app/layout.tsx'),
        `import type { ReactNode } from 'react';
export default function Layout({ children }: { children: ReactNode }) { return <html lang="en"><body>{children}</body></html>; }
`,
      );
      await writeFile(
        join(consumer, 'app/page.tsx'),
        `import Examples from '../src/examples';
export default function Page() { return <Examples />; }
`,
      );
      await writeFile(
        join(consumer, 'next.config.mjs'),
        'export default { output: "export" };\n',
      );
    },
    async (url, consumer) => {
      if (radixVersion) {
        // First install/build the delivered registry normally, then exercise an
        // exact released dependency boundary through real installs and builds.
        // shadcn's explicitly versioned pnpm add can bypass prepare-time overrides.
        const run = promisify(execFile);
        for (const args of [
          ['add', `@radix-ui/react-switch@${radixVersion}`, '--save-exact'],
          ['exec', 'tsc', '--noEmit'],
          ['exec', 'vite', 'build'],
          ['exec', 'next', 'build'],
        ]) {
          console.log(`> pnpm ${args.join(' ')} (dependency boundary)`);
          const result = await run('pnpm', args, {
            cwd: consumer,
            timeout: 180_000,
            maxBuffer: 5_000_000,
          });
          console.log(result.stdout, result.stderr);
        }
      }

      const radix = JSON.parse(
        await readFile(
          join(consumer, 'node_modules/@radix-ui/react-switch/package.json'),
          'utf8',
        ),
      );
      assert.equal(
        radix.version,
        radixVersion || '1.4.1',
        'Documented tested dependency assumption; re-audit if the installed version changes',
      );
      const html = await readFile(join(consumer, 'out/index.html'), 'utf8');
      assert.match(html, /First uncontrolled/);
      assert.match(html, /External safety alerts/);
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', (error) => errors.push(error.message));
      await page.goto(url);
      for (const name of ['uncontrolled', 'controlled', 'external']) {
        const first = page.getByRole('region', {
          name: `First ${name}`,
          exact: true,
        });
        const second = page.getByRole('region', {
          name: `Second ${name}`,
          exact: true,
        });
        // Deliberately leave the neighboring copy changed while resetting the first.
        if (name === 'external') {
          await second
            .getByText('External safety alerts', { exact: true })
            .click();
          await assertSwitchExternal(page, first);
          assert.equal(
            await second.getByRole('switch').getAttribute('aria-checked'),
            'true',
          );
          await second
            .getByRole('button', {
              name: 'Submit external setting',
              exact: true,
            })
            .click();
          assert.equal(
            await second.getByRole('status').innerText(),
            'Submitted FormData: [["externalSafety","enabled"]]',
          );
          await second
            .getByRole('button', {
              name: 'Reset external setting',
              exact: true,
            })
            .click();
          await assertSwitchExternal(page, second);
          await first.getByRole('switch').click();
          await second
            .getByRole('button', {
              name: 'Reset external setting',
              exact: true,
            })
            .click();
          assert.equal(
            await first.getByRole('switch').getAttribute('aria-checked'),
            'true',
          );
        } else {
          await second.getByText('Initially on', { exact: true }).click();
          await assertSwitchReset(page, first, name === 'controlled');
          assert.equal(
            await second
              .getByRole('switch', { name: 'Initially on', exact: true })
              .getAttribute('aria-checked'),
            'false',
          );
          assert.deepEqual(
            await second
              .locator('form')
              .evaluate((node) => Array.from(new FormData(node).entries())),
            [],
          );
          await second
            .getByRole('button', { name: 'Reset settings', exact: true })
            .click();
          await assertSwitchReset(page, second, name === 'controlled');
        }
      }
      // Both external errors mounted to check generated error references too.
      for (const copy of ['First', 'Second']) {
        const external = page.getByRole('region', {
          name: `${copy} external`,
          exact: true,
        });
        await external
          .getByRole('button', { name: 'Reset external setting', exact: true })
          .click();
        await external
          .getByRole('button', { name: 'Submit external setting', exact: true })
          .click();
        await external.getByRole('alert').waitFor();
      }
      const ids = await page
        .locator('[id]')
        .evaluateAll((nodes) => nodes.map((node) => node.id));
      assert.equal(
        new Set(ids).size,
        ids.length,
        'Copied forms, results, errors, switches and descriptions have instance-unique IDs',
      );
      assert.ok(
        await page
          .locator('label[for]')
          .evaluateAll((labels) =>
            labels.every((label) => !!document.getElementById(label.htmlFor)),
          ),
      );
      assert.ok(
        await page.locator('[aria-describedby]').evaluateAll((nodes) =>
          nodes.every((node) =>
            node
              .getAttribute('aria-describedby')
              .split(' ')
              .every((id) => !!document.getElementById(id)),
          ),
        ),
      );
      for (const theme of ['light', 'dark']) {
        await page.evaluate((value) => {
          document.documentElement.className = value;
        }, theme);
        for (const width of [1280, 390, 320]) {
          await page.setViewportSize({ width, height: 900 });
          assert.ok(
            await page.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth,
            ),
          );
          await page.screenshot({
            path: `/tmp/yads-switch-reset-consumer-${theme}-${width}.png`,
            fullPage: true,
          });
        }
      }
      assert.deepEqual(errors, []);
    },
    { item: 'switch', nextBuild: true },
  );
  console.log(
    'Passed: actual collapsed clipboard form modules → real shadcn@4.23.1 LOCAL payload → TypeScript/Vite/Next-RSC builds; repeated instances, controlled/uncontrolled reset UI/parent/FormData, external required/submission/reset/focus and unique IDs without site CSS. Not proof of remote unpushed installation.',
  );
} finally {
  await browser.close();
}
