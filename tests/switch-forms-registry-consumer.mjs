import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from 'playwright-core';
import { withFreshRegistry } from './helpers/fresh-registry.mjs';
import { assertSwitchSubmission } from './switch-forms-assertions.mjs';
import { assertSwitchRequired } from './switch-required-assertions.mjs';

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
        ['submission', 'Native form submission'],
        ['required', 'Required validation'],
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
        `import Submission from './submission';
import Required from './required';
export default function Examples() { return <main style={{ maxWidth: "50rem", margin: "auto" }}>
  <section aria-label="First submission"><Submission /></section>
  <section aria-label="Second submission"><Submission /></section>
  <section aria-label="First required"><Required /></section>
  <section aria-label="Second required"><Required /></section>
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
      const radix = JSON.parse(
        await readFile(
          join(consumer, 'node_modules/@radix-ui/react-switch/package.json'),
          'utf8',
        ),
      );
      assert.equal(
        radix.version,
        '1.4.1',
        'Documented tested dependency assumption; re-audit if the installed version changes',
      );
      const html = await readFile(join(consumer, 'out/index.html'), 'utf8');
      assert.match(html, /First submission/);
      assert.match(html, /Enable safety alerts/);
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', (error) => errors.push(error.message));
      await page.goto(url);
      const firstSubmission = page.getByRole('region', {
        name: 'First submission',
        exact: true,
      });
      const secondSubmission = page.getByRole('region', {
        name: 'Second submission',
        exact: true,
      });
      const firstRequired = page.getByRole('region', {
        name: 'First required',
        exact: true,
      });
      const secondRequired = page.getByRole('region', {
        name: 'Second required',
        exact: true,
      });
      await assertSwitchSubmission(page, firstSubmission);
      assert.equal(
        await secondSubmission
          .getByRole('switch', { name: 'Product updates', exact: true })
          .getAttribute('aria-checked'),
        'true',
      );
      assert.equal(
        await secondSubmission.getByRole('status').innerText(),
        'Submit to inspect the successful controls.',
      );
      await assertSwitchRequired(page, firstRequired);
      assert.equal(
        await secondRequired.getByRole('switch').getAttribute('aria-checked'),
        'false',
      );
      assert.equal(await secondRequired.getByRole('alert').count(), 0);
      assert.equal(
        await secondRequired.getByRole('status').innerText(),
        'Submit to try native required validation.',
      );
      await assertSwitchSubmission(page, secondSubmission);
      await assertSwitchRequired(page, secondRequired);
      // Mount both errors together so generated error references are checked too.
      for (const required of [firstRequired, secondRequired]) {
        await required
          .getByRole('checkbox', { name: 'Disable required setting' })
          .uncheck();
        await required.getByRole('switch').click();
        await required
          .getByRole('button', { name: 'Submit required setting' })
          .click();
        await required.getByRole('alert').waitFor();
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
            path: `/tmp/yads-switch-forms-consumer-${theme}-${width}.png`,
            fullPage: true,
          });
        }
      }
      assert.deepEqual(errors, []);
    },
    { item: 'switch', nextBuild: true },
  );
  console.log(
    'Passed: actual collapsed clipboard form modules → real shadcn@4.23.1 LOCAL payload → TypeScript/Vite/Next-RSC builds; repeated instances, real submission/validation/focus, unique IDs without site CSS. Not proof of remote unpushed installation.',
  );
} finally {
  await browser.close();
}
