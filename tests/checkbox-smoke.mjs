import { choosePlaygroundOption } from './helpers/playground-choice.mjs';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { registrySchema } from 'shadcn/schema';
import { chromium } from 'playwright-core';
import { assertCheckboxExamples, checkboxExamples } from './checkbox-assertions.mjs';

const manifest = registrySchema.parse(JSON.parse(readFileSync(new URL('../registry.json', import.meta.url))));
const item = manifest.items.find(item => item.name === 'checkbox');
assert.deepEqual(item.dependencies, ['@radix-ui/react-checkbox', 'clsx']);
assert.deepEqual(item.files.map(file => file.target), ['@ui/yads-checkbox.tsx', '@ui/checkbox.module.css']);
for (const file of item.files) assert.ok(readFileSync(file.path).length);
const demo = process.argv[2];
if (!demo) throw new Error('Pass the current built showcase URL');
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'], reducedMotion: 'reduce' });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(new URL('/button/', demo).href);
  await page.getByRole('navigation', { name: 'Components', exact: true }).getByRole('link', { name: 'Checkbox', exact: true }).click();
  await page.waitForURL(new URL('/checkbox/', demo).href);
  for (const theme of ['light', 'dark']) {
    await page.goto(new URL('/checkbox/', demo).href);
    await page.getByRole('button', { name: 'Toggle theme' }).click();
    await page.getByRole('menuitem', { name: theme === 'dark' ? 'Dark' : 'Light', exact: true }).click();
    await page.locator(`html.${theme}`).waitFor();
    const playground = page.getByRole('region', { name: 'Usage playground', exact: true });
    const control = playground.getByRole('checkbox', { name: 'Email me product updates' });
    await playground.locator('label[for]').click();
    assert.equal(await control.getAttribute('aria-checked'), 'true');
    await choosePlaygroundOption(playground, 'State', 'indeterminate');
    assert.equal(await control.getAttribute('aria-checked'), 'mixed');
    await playground.getByRole('checkbox', { name: 'Disabled', exact: true }).check();
    await playground.locator('label[for]').click({ force: true });
    assert.equal(await control.getAttribute('aria-checked'), 'mixed');
    assert.equal(await control.isDisabled(), true);
    await playground.getByRole('button', { name: 'Copy sample' }).click();
    const mixedSource = await page.evaluate(() => navigator.clipboard.readText());
    assert.match(mixedSource, /indeterminate/);
    assert.match(mixedSource, / disabled/);
    await playground.getByRole('button', { name: 'Reset playground' }).click();
    assert.equal(await control.getAttribute('aria-checked'), 'false');
    assert.equal(await control.isDisabled(), false);
    assert.equal(await control.evaluate(el => getComputedStyle(el).backgroundColor), theme === 'dark' ? 'rgb(24, 25, 22)' : 'rgb(247, 247, 239)');
    const command = await page.locator('[data-install-command]').innerText();
    assert.match(command, /add biehlio\/yet-another-design-system\/checkbox#[a-f0-9]{40}$/);
    await page.getByRole('button', { name: 'Copy command' }).click();
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), command);
    const revision = command.split('#')[1];
    for (const link of await page.getByRole('navigation', { name: 'Checkbox resources' }).getByRole('link').all()) assert.ok((await link.getAttribute('href')).includes(revision));
    for (const [id, name] of checkboxExamples) {
      const section = page.getByRole('region', { name, exact: true });
      const expand = section.getByRole('button', { name: 'Expand sample' });
      assert.equal(await expand.getAttribute('aria-expanded'), 'false');
      await section.getByRole('button', { name: 'Copy sample' }).click();
      const source = await page.evaluate(() => navigator.clipboard.readText());
      assert.match(source, /from '@\/components\/ui\/yads-checkbox'/);
      assert.match(source, /export default function/);
      await expand.click();
      assert.equal((await section.getByRole('region', { name: 'React sample' }).innerText()).trimEnd(), source.trimEnd());
      await section.getByRole('button', { name: 'Collapse sample' }).click();
      assert.equal(await page.locator(`#${id}`).count(), 1);
    }
    await assertCheckboxExamples(page, theme);
    for (const width of [1440, 1024, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, `${theme} overflow at ${width}`);
      const nav = page.getByRole('navigation', { name: width >= 1280 ? 'On this page' : 'Page sections', exact: true });
      if (width < 1280) await nav.locator('summary').click();
      for (const link of await nav.getByRole('link').all()) {
        const id = (await link.getAttribute('href')).slice(1);
        assert.equal(await page.locator(`[id="${id}"]`).count(), 1);
      }
      await nav.getByRole('link', { name: 'API reference', exact: true }).click();
      await page.waitForFunction(() => location.hash === '#checkbox-api');
      if (width < 1280) {
        assert.equal(await nav.locator('details').getAttribute('open'), null);
        assert.equal(await page.locator('#checkbox-api').evaluate(el => el === document.activeElement), true);
        await nav.locator('summary').focus();
        await page.keyboard.press('Enter');
        await page.keyboard.press('Escape');
        assert.equal(await nav.locator('details').getAttribute('open'), null);
        assert.equal(await nav.locator('summary').evaluate(el => el === document.activeElement), true);
      }
      const table = page.getByRole('region', { name: 'Checkbox props', exact: true });
      assert.ok(await table.isVisible());
      await page.screenshot({ path: `/tmp/yads-checkbox-${theme}-${width}.png`, fullPage: true });
    }
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto(new URL('/checkbox/#checkbox-forms', demo).href);
    await page.waitForFunction(() => Math.abs(document.querySelector('#checkbox-forms').getBoundingClientRect().top - parseFloat(getComputedStyle(document.querySelector('#checkbox-forms')).scrollMarginTop)) < 4);
  }
  assert.deepEqual(errors, []);
  console.log('Passed: Checkbox manifest, clipboard modules, playground, native labels/Space/Enter, all states, form validation/submission/reset, scoped light/dark styles, resources and responsive navigation at 1440/1024/768/390/320.');
} finally { await browser.close(); }
