import { choosePlaygroundOption } from './helpers/playground-choice.mjs';
import assert from 'node:assert/strict';
import { readFile, rename, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from 'playwright-core';
import { withFreshCheckboxRegistry } from './helpers/fresh-checkbox-registry.mjs';
import { assertCheckboxExamples, checkboxExamples } from './checkbox-assertions.mjs';

const demo = process.argv[2];
if (!demo) throw new Error('Pass the current built showcase URL (local candidate, not unpublished GitHub delivery)');
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'], reducedMotion: 'reduce' });
  const docs = await context.newPage();
  await docs.goto(new URL('/checkbox/', demo).href);
  await withFreshCheckboxRegistry(async consumer => {
    const imports = [];
    const examples = [];
    for (const [id, name] of checkboxExamples) {
      const section = docs.getByRole('region', { name, exact: true });
      assert.equal(await section.getByRole('button', { name: 'Expand sample' }).getAttribute('aria-expanded'), 'false');
      await section.getByRole('button', { name: 'Copy sample' }).click();
      const source = await docs.evaluate(() => navigator.clipboard.readText());
      assert.match(source, /from '@\/components\/ui\/yads-checkbox'/);
      await writeFile(join(consumer, 'src', `${id}.tsx`), source);
      const component = `Example${imports.length}`;
      imports.push(`import ${component} from './${id}';`);
      examples.push(`<section aria-label=${JSON.stringify(name)}><h2>${name}</h2><${component} /></section>`);
    }
    // Also compile the generated mixed/disabled playground path, not just defaults.
    const playground = docs.getByRole('region', { name: 'Usage playground', exact: true });
    await choosePlaygroundOption(playground, 'State', 'indeterminate');
    await playground.getByRole('checkbox', { name: 'Disabled', exact: true }).check();
    await playground.getByRole('button', { name: 'Copy sample' }).click();
    await writeFile(join(consumer, 'src/generated-mixed.tsx'), await docs.evaluate(() => navigator.clipboard.readText()));
    imports.push("import Mixed from './generated-mixed';");
    examples.push('<section aria-label="Generated mixed"><Mixed /></section>');
    await rename(join(consumer, 'src/form-contract.tsx.template'), join(consumer, 'src/form-contract.tsx'));
    const propTypes = await readFile(new URL('./checkbox-props.typecheck.tsx', import.meta.url), 'utf8');
    await writeFile(join(consumer, 'src/checkbox-props.typecheck.tsx'), propTypes.replace('@/components/ui/checkbox', '@/components/ui/yads-checkbox'));
    await writeFile(join(consumer, 'src/main.tsx'), `import { createRoot } from 'react-dom/client';
import FormContract from './form-contract';
${imports.join('\n')}
import './styles.css';
createRoot(document.getElementById('root')!).render(<main>${examples.join('\n')}<FormContract /></main>);
`);
  }, async url => {
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    for (const theme of ['light', 'dark']) {
      await page.goto(url);
      await page.evaluate(value => { document.documentElement.className = value; }, theme);
      await assertCheckboxExamples(page, theme);
      const mixed = page.getByRole('region', { name: 'Generated mixed', exact: true }).getByRole('checkbox');
      assert.equal(await mixed.isDisabled(), true);
      assert.equal(await mixed.getAttribute('aria-checked'), 'mixed');
      const contract = page.getByRole('region', { name: 'Native form contract', exact: true });
      const owned = contract.getByRole('checkbox', { name: 'Owned content' });
      assert.equal(await owned.evaluate(el => el.tagName), 'BUTTON');
      assert.equal(await owned.locator('svg').count(), 1);
      assert.equal(await owned.locator('b').count(), 0);
      assert.equal(await owned.innerText(), '');
      await contract.getByRole('button', { name: 'Focus via ref' }).click();
      const defaultValue = contract.getByRole('checkbox', { name: 'Default value' });
      assert.equal(await defaultValue.evaluate(el => el === document.activeElement && el.tagName === 'BUTTON'), true);
      await contract.getByRole('button', { name: 'Submit contract' }).click();
      assert.equal(await contract.getByRole('status').innerText(), '[["default-value","on"],["external","on"]]');
      await contract.getByRole('checkbox', { name: 'Controlled value' }).click();
      await contract.getByRole('checkbox', { name: 'External value' }).click();
      await contract.getByRole('checkbox', { name: 'Mixed value' }).click();
      await contract.getByRole('button', { name: 'Submit contract' }).click();
      assert.equal(await contract.getByRole('status').innerText(), '[["default-value","on"],["mixed","on"],["controlled","on"]]');
      await contract.getByRole('button', { name: 'Reset contract' }).click();
      // Radix 1.4.1 associates the hidden input, but not its trigger, with an
      // external form. Record the documented external-reset limitation.
      assert.equal(await contract.getByRole('checkbox', { name: 'External value' }).getAttribute('aria-checked'), 'false');
      assert.equal(await contract.getByRole('checkbox', { name: 'Controlled value' }).getAttribute('aria-checked'), 'false');
      assert.equal(await contract.getByRole('checkbox', { name: 'Mixed value' }).getAttribute('aria-checked'), 'mixed');
      for (const width of [1280, 390, 320]) {
        await page.setViewportSize({ width, height: 900 });
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
        await page.screenshot({ path: `/tmp/yads-checkbox-consumer-${theme}-${width}.png`, fullPage: true });
      }
      // Registry module retains its client boundary and needs no global theme install.
    }
    assert.deepEqual(errors, []);
  });
  console.log('Passed: complete collapsed clipboard modules + mixed/disabled generation → real shadcn@4.23.1 local add, actual deps/targets, tsc + Vite production build, ref and native/controlled form contracts, external submission/reset limitation, light/dark/mobile with with consumer Tailwind utilities (no site stylesheet). Unpublished GitHub delivery not verified.');
} finally { await browser.close(); }
