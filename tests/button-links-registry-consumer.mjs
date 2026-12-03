import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from 'playwright-core';
import { assertButtonLinks, linkSections } from './button-links-assertions.mjs';
import { withFreshRegistry } from './helpers/fresh-registry.mjs';

const base = process.argv[2];
if (!base) throw new Error('Pass the current built documentation URL; verifies LOCAL candidate registry, not unpublished GitHub delivery');
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'], reducedMotion: 'reduce' });
  const docs = await context.newPage();
  await docs.goto(new URL('/button/', base).href);
  await withFreshRegistry(async (consumer) => {
    const imports = [];
    const examples = [];
    for (const [id, name] of linkSections) {
      const section = docs.getByRole('region', { name, exact: true });
      assert.equal(await section.getByRole('button', { name: 'Expand sample' }).getAttribute('aria-expanded'), 'false');
      await section.getByRole('button', { name: 'Copy sample' }).click();
      const source = await docs.evaluate(() => navigator.clipboard.readText());
      assert.match(source, /from "@\/components\/ui\/yads-button"/);
      await writeFile(join(consumer, 'src', `${id}.tsx`), source);
      const component = `Example${imports.length}`;
      imports.push(`import ${component} from './${id}';`);
      examples.push(`<section aria-label=${JSON.stringify(name)}><${component} /></section>`);
    }
    await writeFile(join(consumer, 'src/main.tsx'), `import { createRoot } from 'react-dom/client';
${imports.join('\n')}
import './styles.css';
createRoot(document.getElementById('root')!).render(<main>${examples.join('\n')}</main>);
`);
  }, async (url) => {
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.goto(url);
    for (const theme of ['light', 'dark']) {
      await page.evaluate((value) => { document.documentElement.className = value; }, theme);
      await assertButtonLinks(page);
      const enabled = page.getByRole('link', { name: 'Visit destination', exact: true });
      assert.match(await enabled.evaluate((el) => getComputedStyle(el).fontFamily), /JetBrains Mono/);
      assert.equal(await enabled.evaluate((el) => getComputedStyle(el).backgroundColor), theme === 'dark' ? 'rgb(255, 233, 122)' : 'rgb(18, 18, 18)');
      for (const width of [1280, 390, 320]) {
        await page.setViewportSize({ width, height: 900 });
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
        await page.screenshot({ path: `/tmp/yads-button-links-consumer-${theme}-${width}.png`, fullPage: true });
      }
    }
    assert.deepEqual(errors, []);
  });
  console.log('Passed: both actual collapsed clipboard modules, real shadcn LOCAL registry add, fresh TypeScript/Vite consumer, link pointer/keyboard behavior and light/dark scoped styling with consumer Tailwind utilities (no site stylesheet)');
} finally { await browser.close(); }
