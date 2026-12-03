import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from 'playwright-core';
import {
  assertGalleryPreviews,
  gallerySections,
} from './button-gallery-assertions.mjs';
import { withFreshRegistry } from './helpers/fresh-registry.mjs';

const demo = process.argv[2];
if (!demo)
  throw new Error(
    'Pass the current built documentation URL; checks LOCAL candidate registry delivery, not an unpublished GitHub revision',
  );
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const context = await browser.newContext({
    permissions: ['clipboard-read', 'clipboard-write'],
    reducedMotion: 'reduce',
  });
  const docs = await context.newPage();
  await docs.goto(new URL('/button/', demo).href);
  await withFreshRegistry(
    async (consumer) => {
      const imports = [];
      const examples = [];
      for (const [id, name] of gallerySections) {
        const section = docs.getByRole('region', { name, exact: true });
        assert.equal(
          await section
            .getByRole('button', { name: 'Expand sample' })
            .getAttribute('aria-expanded'),
          'false',
        );
        await section.getByRole('button', { name: 'Copy sample' }).click();
        const source = await docs.evaluate(() =>
          navigator.clipboard.readText(),
        );
        assert.match(source, /from "@\/components\/ui\/yads-button"/);
        await writeFile(join(consumer, 'src', `${id}.tsx`), source);
        const component = `Example${imports.length}`;
        imports.push(`import ${component} from './${id}';`);
        examples.push(
          `<section aria-label=${JSON.stringify(name)}><h2>${name}</h2><div role="region" aria-label="Live preview"><${component} /></div></section>`,
        );
      }
      await writeFile(
        join(consumer, 'src/main.tsx'),
        `import { createRoot } from 'react-dom/client';
${imports.join('\n')}
import './styles.css';
createRoot(document.getElementById('root')!).render(<main>${examples.join('\n')}</main>);
`,
      );
    },
    async (url) => {
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', (error) => errors.push(error.message));
      await page.goto(url);
      for (const theme of ['light', 'dark']) {
        await page.evaluate((value) => {
          document.documentElement.className = value;
        }, theme);
        await assertGalleryPreviews(page, theme);
        const variants = page.getByRole('region', {
          name: 'Variants',
          exact: true,
        });
        const primary = variants.getByRole('button', {
          name: 'Default',
          exact: true,
        });
        await page.waitForFunction(
          ({ color }) =>
            getComputedStyle(document.querySelector('button'))
              .backgroundColor === color,
          {
            color: theme === 'dark' ? 'rgb(255, 233, 122)' : 'rgb(18, 18, 18)',
          },
        );
        assert.match(
          await primary.evaluate((el) => getComputedStyle(el).fontFamily),
          /JetBrains Mono/,
        );
        for (const name of ['Custom action', 'Compose styles']) {
          const custom = page.getByRole('button', { name, exact: true });
          await custom.focus();
          assert.ok(
            await custom.evaluate((el) => el.matches(':focus-visible')),
          );
          assert.equal(
            await custom.evaluate((el) => getComputedStyle(el).outlineWidth),
            '2px',
            'Recipe keeps installed focus styling',
          );
          assert.equal(
            await custom.evaluate((el) => getComputedStyle(el).borderRadius),
            '0px',
          );
          await custom.hover();
          assert.equal(
            await custom.evaluate((el) => getComputedStyle(el).borderTopStyle),
            'dashed',
            'Recipe survives hover',
          );
        }
        for (const width of [1280, 390, 320]) {
          await page.setViewportSize({ width, height: 900 });
          assert.ok(
            await page.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth,
            ),
            `${theme} installed gallery overflow at ${width}`,
          );
          await page.evaluate(() => window.scrollTo(0, 0));
          await page.evaluate(
            () =>
              new Promise((resolve) =>
                requestAnimationFrame(() => requestAnimationFrame(resolve)),
              ),
          );
          await page.screenshot({
            path: `/tmp/yads-button-gallery-consumer-${theme}-${width}.png`,
            fullPage: true,
          });
        }
        await page.setViewportSize({ width: 1280, height: 900 });
      }
      assert.deepEqual(errors, []);
    },
  );
  console.log(
    'Passed: all eight collapsed gallery clipboard modules → real shadcn@4.23.1 LOCAL candidate registry add → fresh consumer dependencies, TypeScript, production build, visible outcomes and customization in light/dark at desktop/narrow widths; with consumer Tailwind utilities (no site stylesheet). Unpublished GitHub-pinned delivery is not verified.',
  );
} finally {
  await browser.close();
}
