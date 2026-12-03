import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { registrySchema } from 'shadcn/schema';
import { chromium } from 'playwright-core';
import { serveInputArtifact } from './helpers/input-static-server.mjs';
import { choosePlaygroundOption } from './helpers/playground-choice.mjs';
import { verifyAccordionSingle, verifyAccordionExamples } from './helpers/accordion-contract.mjs';

const manifest = registrySchema.parse(JSON.parse(readFileSync('registry.json', 'utf8')));
const item = manifest.items.find(item => item.name === 'accordion');
assert.ok(item);
assert.deepEqual(item.dependencies, ['@radix-ui/react-accordion@1.3.1', '@fontsource-variable/jetbrains-mono@5.3.0']);
assert.deepEqual(item.files.map(file => file.target), ['@ui/yads-accordion.tsx', '@ui/accordion.module.css']);
for (const file of item.files) {
  assert.equal(execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '--', file.path], { encoding: 'utf8' }).trim(), file.path);
  assert.ok(readFileSync(file.path).length);
}
assert.doesNotMatch(readFileSync(item.files[0].path, 'utf8'), /@\/|\.\.\/|clsx|tailwind|lucide|from ['"]radix-ui/);
assert.doesNotMatch(readFileSync(item.files[1].path, 'utf8'), /@tailwind|var\(--(?!yads-accordion-)/);
const site = await serveInputArtifact('out');
console.log(`Accordion built showcase: ${site.url}`);
let browser;
try {
  browser = await chromium.launch({ channel: 'chrome' });
  const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'], reducedMotion: 'reduce' });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(site.url);
  await page.getByRole('link', { name: 'Accordion', exact: true }).first().click();
  await page.waitForURL(`${site.url}/accordion/`);
  await page.reload();
  const command = await page.locator('[data-install-command]').innerText();
  const revision = process.env.CF_PAGES_COMMIT_SHA || execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
  assert.equal(command, `pnpm dlx shadcn@4.23.1 add biehlio/yet-another-design-system/accordion#${revision}`);
  await page.getByRole('button', { name: 'Copy command' }).click();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), command);
  for (const [name, path] of [['Storybook setup', '/README.md#storybook-reference'], ['Component source', '/src/components/ui/accordion.tsx'], ['Style source', '/src/components/ui/accordion.module.css']]) assert.equal(await page.getByRole('link', { name, exact: true }).getAttribute('href'), `https://github.com/biehlio/yet-another-design-system/blob/${revision}${path}`);
  const examples = ['accordion-playground', 'accordion-multiple', 'accordion-required', 'accordion-focus', 'accordion-customization'];
  for (const id of ['accordion-introduction', 'accordion-installation', ...examples, 'accordion-accessibility', 'accordion-api']) {
    assert.equal(await page.locator(`#${id}`).getAttribute('tabindex'), '-1');
    assert.equal(await page.locator(`#${id}`).getByRole('heading').first().getByRole('link').getAttribute('href'), `#${id}`);
  }
  for (const theme of ['Light', 'Dark']) {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.getByRole('button', { name: 'Toggle theme' }).click();
    await page.getByRole('menuitem', { name: theme, exact: true }).click();
    await page.locator(`html.${theme.toLowerCase()}`).waitFor();
    const playground = page.locator('#accordion-playground');
    await playground.getByRole('button', { name: 'Reset playground' }).click();
    await verifyAccordionSingle(playground);
    const first = playground.getByRole('button', { name: 'What is included?', exact: true });
    assert.equal(await first.locator('span[aria-hidden=true]').evaluate(el => getComputedStyle(el).transitionDuration), '0s');
    await page.emulateMedia({ reducedMotion: 'no-preference' });
    assert.equal(await first.locator('span[aria-hidden=true]').evaluate(el => getComputedStyle(el).transitionDuration), '0.16s');
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await choosePlaygroundOption(playground, 'Single collapse', 'required');
    await first.press('Enter');
    assert.equal(await first.getAttribute('aria-expanded'), 'true');
    await choosePlaygroundOption(playground, 'Expansion mode', 'multiple');
    const shipping = playground.getByRole('button', { name: 'When will my order ship?', exact: true });
    await shipping.click();
    assert.equal(await first.getAttribute('aria-expanded'), 'true');
    assert.equal(await shipping.getAttribute('aria-expanded'), 'true');
    await choosePlaygroundOption(playground, 'Availability', 'disabled-item');
    assert.ok(await shipping.isDisabled());
    assert.equal(await shipping.getAttribute('aria-expanded'), 'true', 'Disabling does not clear open values');
    await choosePlaygroundOption(playground, 'Availability', 'disabled-all');
    for (const button of await playground.locator('h3 button').all()) assert.ok(await button.isDisabled());
    await playground.getByRole('button', { name: 'Reset playground' }).click();
    await verifyAccordionExamples(page, page.locator('#accordion-multiple'), page.locator('#accordion-required'), page.locator('#accordion-focus'));
    const custom = page.locator('#accordion-customization').getByRole('button', { name: 'What is included?' });
    assert.equal(await custom.evaluate(el => getComputedStyle(el).borderInlineStartWidth), '3px');
    for (const id of examples) {
      const section = page.locator(`#${id}`);
      assert.equal(await section.getByRole('button', { name: 'Expand sample' }).getAttribute('aria-expanded'), 'false');
      await section.getByRole('button', { name: 'Copy sample' }).click();
      const source = await page.evaluate(() => navigator.clipboard.readText());
      assert.match(source, /from "@\/components\/ui\/yads-accordion"/);
      assert.match(source, /export default function/);
      assert.doesNotMatch(source, /className="(?:grid|flex|gap-|w-)|@tailwind/);
      await section.getByRole('button', { name: 'Expand sample' }).click();
      await section.getByRole('button', { name: 'Collapse sample' }).click();
    }
    for (const width of [1440, 1024, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `No overflow ${theme}/${width}`);
      const table = page.getByRole('region', { name: 'Accordion props', exact: true });
      await table.focus();
      assert.ok(await table.evaluate(el => el === document.activeElement));
      await page.screenshot({ path: `/tmp/yads-accordion-${theme}-${width}.png`, fullPage: true });
      if (width === 390) {
        const nav = page.getByRole('navigation', { name: 'Page sections', exact: true });
        await nav.locator('summary').click();
        await nav.getByRole('link', { name: 'Controlled state and focus', exact: true }).click();
        assert.equal(await nav.locator('details').getAttribute('open'), null);
        assert.equal(await page.evaluate(() => document.activeElement.id), 'accordion-focus');
        await nav.locator('summary').click();
        await page.keyboard.press('Escape');
        assert.equal(await nav.locator('details').getAttribute('open'), null);
        assert.ok(await nav.locator('summary').evaluate(el => el === document.activeElement));
      }
    }
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.getByRole('navigation', { name: 'On this page', exact: true }).getByRole('link', { name: 'API reference' }).click();
    await page.waitForFunction(() => document.querySelector('nav[aria-label="On this page"] a[href="#accordion-api"]').getAttribute('aria-current') === 'location');
  }
  await page.goto(`${site.url}/accordion/#accordion-focus`);
  await page.waitForFunction(() => Math.abs(document.querySelector('#accordion-focus').getBoundingClientRect().top - parseFloat(getComputedStyle(document.querySelector('#accordion-focus')).scrollMarginTop)) < 5);
  assert.deepEqual(errors, []);
  console.log('Passed Accordion registry closure/isolation, discovery, pinned command/clipboard, all modes/disabled/keyboard/focus/associations/reduced motion, complete examples, API/navigation/fragments and light/dark 1440/1024/768/390/320 layouts.');
} finally { await browser?.close(); await site.close(); }
