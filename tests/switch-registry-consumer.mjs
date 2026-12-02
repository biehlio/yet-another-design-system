import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from 'playwright-core';
import { withFreshRegistry } from './helpers/fresh-registry.mjs';
import { gallerySections, assertStateComparison, assertLabelRecipes, assertOwnershipAndGroups, assertCustomization } from './switch-gallery-assertions.mjs';
import { assertSwitchSubmission } from './switch-forms-assertions.mjs';
import { assertSwitchRequired } from './switch-required-assertions.mjs';
import { assertSwitchReset, assertSwitchExternal } from './switch-reset-assertions.mjs';

const integratedSections = [
  ...gallerySections,
  ['switch-submission', 'Native form submission'],
  ['switch-required', 'Required validation'],
  ['switch-reset-uncontrolled', 'Uncontrolled reset'],
  ['switch-reset-controlled', 'Controlled reset'],
  ['switch-external-form', 'External form association'],
];

const demo = process.argv[2];
if (!demo)
  throw new Error(
    'Pass the built docs URL and optionally a published full GitHub selector. Default verifies LOCAL candidate delivery only.',
  );
const githubSelector = process.argv[3];
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const context = await browser.newContext({
    permissions: ['clipboard-read', 'clipboard-write'],
    reducedMotion: 'reduce',
  });
  const docs = await context.newPage();
  await docs.goto(new URL('/switch/', demo).href);
  const playground = docs.getByRole('region', {
    name: 'Usage playground',
    exact: true,
  });
  const label = 'Send "quoted" <tag> {value} & \\ path ` ${safe} \u2028';
  const description =
    'Details\nwith "quotes", <markup>, {braces}, \\ and \u2029';
  await withFreshRegistry(
    async (consumer) => {
      async function copy(name) {
        assert.equal(
          await playground
            .getByRole('button', { name: 'Expand source' })
            .getAttribute('aria-expanded'),
          'false',
        );
        await playground.getByRole('button', { name: 'Copy source' }).click();
        const source = await docs.evaluate(() =>
          navigator.clipboard.readText(),
        );
        assert.match(source, /^"use client";/);
        assert.match(source, /from "@\/components\/ui\/yads-switch"/);
        await writeFile(join(consumer, `src/${name}.tsx`), source);
      }
      await playground.getByLabel('Label', { exact: true }).fill(label);
      await playground
        .getByLabel('Description', { exact: true })
        .fill(description);
      await playground
        .getByRole('combobox', { name: 'Label position' })
        .selectOption('start');
      await playground
        .getByRole('checkbox', { name: 'Checked', exact: true })
        .check();
      await copy('configured');
      await playground
        .getByRole('button', { name: 'Reset playground' })
        .click();
      await playground
        .getByRole('checkbox', { name: 'Disabled', exact: true })
        .check();
      await copy('disabled');
      await playground
        .getByRole('button', { name: 'Reset playground' })
        .click();
      await playground.getByLabel('Label', { exact: true }).fill('');
      await playground.getByLabel('Description', { exact: true }).fill('');
      await copy('blank');
      await playground.getByLabel('Label', { exact: true }).fill('   ');
      await playground
        .getByLabel('Description', { exact: true })
        .fill('Supporting description');
      await copy('whitespace');
      const imports = [];
      const examples = [];
      for (const [id, name] of integratedSections) {
        const section = docs.getByRole('region', { name, exact: true });
        assert.equal(await section.getByRole('button', { name: 'Expand source' }).getAttribute('aria-expanded'), 'false');
        await section.getByRole('button', { name: 'Copy source' }).click();
        const source = await docs.evaluate(() => navigator.clipboard.readText());
        assert.match(source, /^"use client";/);
        assert.match(source, /from "@\/components\/ui\/yads-switch"/);
        await writeFile(join(consumer, `src/${id}.tsx`), source);
        const component = `Integrated${imports.length}`;
        imports.push(`import ${component} from './${id}';`);
        for (const label of [name, `${name} repeated`]) {
          examples.push(`<section aria-label=${JSON.stringify(label)}><h2>${label}</h2><div role="region" aria-label="Live preview"><${component} /></div></section>`);
        }
      }
      await writeFile(
        join(consumer, 'src/examples.tsx'),
        `import Configured from './configured';
import Disabled from './disabled';
import Blank from './blank';
import Whitespace from './whitespace';
${imports.join('\n')}
export default function Examples() { return <main>
  <section aria-label="First instance"><Configured /></section>
  <section aria-label="Second instance"><Configured /></section>
  <button type="button">Before disabled</button>
  <section aria-label="Disabled instance"><Disabled /></section>
  <button type="button">After disabled</button>
  <section aria-label="Blank label"><Blank /></section>
  <section aria-label="Whitespace label"><Whitespace /></section>
  ${examples.join('\n')}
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
      // A server component must be able to import the actual copied client module.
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
      const serverPage = await readFile(
        join(consumer, 'out/index.html'),
        'utf8',
      );
      assert.match(serverPage, /First instance/);
      assert.match(serverPage, /Supporting description/);
      for (const [, name] of integratedSections) assert.ok(serverPage.includes(name));
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', (error) => errors.push(error.message));
      await page.goto(url);
      const first = page.getByRole('region', {
        name: 'First instance',
        exact: true,
      });
      const second = page.getByRole('region', {
        name: 'Second instance',
        exact: true,
      });
      const firstSwitch = first.getByRole('switch', {
        name: label.replace(/\s+/g, ' ').trim(),
        exact: true,
      });
      const secondSwitch = second.getByRole('switch');
      await firstSwitch.waitFor();
      assert.equal(await first.locator('label').textContent(), label);
      assert.equal(await first.locator('p').textContent(), description);
      assert.equal(
        await firstSwitch.getAttribute('aria-describedby'),
        await first.locator('p').getAttribute('id'),
      );
      assert.equal(await firstSwitch.getAttribute('aria-checked'), 'true');
      assert.ok(
        (await first.locator('label').boundingBox()).x <
          (await firstSwitch.boundingBox()).x,
      );
      const ids = await page
        .locator('[id]')
        .evaluateAll((nodes) => nodes.map((node) => node.id));
      assert.equal(
        new Set(ids).size,
        ids.length,
        'Repeated clipboard modules have unique control/description IDs',
      );
      await first.locator('label').click();
      assert.equal(await firstSwitch.getAttribute('aria-checked'), 'false');
      assert.equal(
        await secondSwitch.getAttribute('aria-checked'),
        'true',
        'The first label cannot activate its neighbor',
      );
      await firstSwitch.focus();
      await page.keyboard.press('Space');
      assert.equal(await firstSwitch.getAttribute('aria-checked'), 'true');
      await page.keyboard.press('Enter');
      assert.equal(await firstSwitch.getAttribute('aria-checked'), 'false');
      const disabled = page.getByRole('region', {
        name: 'Disabled instance',
        exact: true,
      });
      const disabledSwitch = disabled.getByRole('switch', {
        name: 'Push notifications',
        exact: true,
      });
      assert.ok(await disabledSwitch.isDisabled());
      assert.ok(
        (await disabledSwitch.boundingBox()).x <
          (await disabled.locator('label').boundingBox()).x,
      );
      await disabled.locator('label').click({ force: true });
      assert.equal(await disabledSwitch.getAttribute('aria-checked'), 'false');
      await page
        .getByRole('button', { name: 'Before disabled', exact: true })
        .focus();
      await page.keyboard.press('Tab');
      assert.ok(
        await page
          .getByRole('button', { name: 'After disabled', exact: true })
          .evaluate((el) => el === document.activeElement),
      );
      const blank = page
        .getByRole('region', { name: 'Blank label', exact: true })
        .getByRole('switch', { name: 'Push notifications', exact: true });
      const whitespace = page
        .getByRole('region', { name: 'Whitespace label', exact: true })
        .getByRole('switch', { name: 'Push notifications', exact: true });
      assert.equal(await blank.getAttribute('aria-describedby'), null);
      assert.ok(await whitespace.getAttribute('aria-describedby'));
      await blank.click();
      assert.equal(await blank.getAttribute('aria-checked'), 'true');
      assert.equal(await whitespace.getAttribute('aria-checked'), 'false');
      for (const theme of ['light', 'dark']) {
        await page.evaluate((value) => {
          document.documentElement.className = value;
        }, theme);
        for (const [checked, color] of [
          [false, 'rgb(114, 122, 96)'],
          [true, theme === 'dark' ? 'rgb(255, 233, 122)' : 'rgb(18, 18, 18)'],
        ]) {
          if (
            ((await firstSwitch.getAttribute('aria-checked')) === 'true') !==
            checked
          )
            await firstSwitch.click();
          await firstSwitch.evaluate((el) =>
            el.style.setProperty('--primary', '300 100% 50%'),
          );
          await page.waitForFunction(
            ({ id, color }) =>
              getComputedStyle(document.getElementById(id)).backgroundColor ===
              color,
            { id: await firstSwitch.getAttribute('id'), color },
          );
          const geometry = await firstSwitch.evaluate((el) => ({
            width: el.getBoundingClientRect().width,
            height: el.getBoundingClientRect().height,
            transform: getComputedStyle(el.firstElementChild).transform,
            thumb: getComputedStyle(el.firstElementChild).backgroundColor,
            animations: el.getAnimations({ subtree: true }).length,
          }));
          assert.deepEqual(geometry, {
            width: 44,
            height: 24,
            transform: `matrix(1, 0, 0, 1, ${checked ? 20 : 0}, 0)`,
            thumb: theme === 'dark' ? 'rgb(24, 25, 22)' : 'rgb(247, 247, 239)',
            animations: 0,
          });
        }
        await firstSwitch.focus();
        await page.keyboard.press('Tab');
        await page.keyboard.press('Shift+Tab');
        assert.ok(
          await firstSwitch.evaluate(
            (el) =>
              el === document.activeElement && el.matches(':focus-visible'),
          ),
        );
        assert.equal(
          await firstSwitch.evaluate((el) => getComputedStyle(el).outlineWidth),
          '2px',
        );
        for (const width of [1280, 390, 320]) {
          await page.setViewportSize({ width, height: 900 });
          assert.ok(
            await page.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth,
            ),
          );
          await page.screenshot({
            path: `/tmp/yads-switch-consumer-${theme}-${width}.png`,
            fullPage: true,
          });
        }
      }
      // All gallery and form modules coexist with the configured playground copies.
      await page.setViewportSize({ width: 1280, height: 900 });
      const repeatedSnapshots = new Map();
      for (const [, name] of integratedSections) {
        repeatedSnapshots.set(name, await page.getByRole('region', { name: `${name} repeated`, exact: true }).ariaSnapshot());
      }
      await assertStateComparison(page);
      await assertLabelRecipes(page);
      await assertOwnershipAndGroups(page);
      await assertCustomization(page, 'dark');
      const previewFor = name => page.getByRole('region', { name, exact: true }).getByRole('region', { name: 'Live preview', exact: true });
      await assertSwitchSubmission(page, previewFor('Native form submission'));
      await assertSwitchRequired(page, previewFor('Required validation'));
      await assertSwitchReset(page, previewFor('Uncontrolled reset'));
      await assertSwitchReset(page, previewFor('Controlled reset'), true);
      await assertSwitchExternal(page, previewFor('External form association'));
      for (const [, name] of integratedSections) {
        assert.equal(await page.getByRole('region', { name: `${name} repeated`, exact: true }).ariaSnapshot(), repeatedSnapshots.get(name), `${name}: repeated module state/labels/form results remain isolated`);
      }
      assert.deepEqual(await page.locator('[aria-describedby], label[for], [form]').evaluateAll(nodes => nodes.flatMap(node => (node.getAttribute('aria-describedby') || node.getAttribute('for') || node.getAttribute('form') || '').split(/\s+/).filter(id => id && !document.getElementById(id)))), [], 'Integrated copied ID references resolve');
      assert.deepEqual(errors, []);
    },
    { item: 'switch', nextBuild: true, githubSelector },
  );
  console.log(
    `Passed: ${githubSelector ? 'GitHub selector' : 'LOCAL registry payload'} → real shadcn@4.23.1 → fresh dependency/artifact checks, TypeScript, Vite and Next/RSC builds, actual clipboard modules with repeated IDs, unusual text, controlled/disabled behavior, blank names and scoped light/dark styling without site CSS. ${githubSelector ? '' : 'Not proof of remote unpublished-code delivery.'}`,
  );
} finally {
  await browser.close();
}
