import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { registrySchema } from 'shadcn/schema';
import { chromium } from 'playwright-core';
import { withLabelStaticSite } from './helpers/label-static-server.mjs';

const manifest = registrySchema.parse(JSON.parse(readFileSync('registry.json', 'utf8')));
const item = manifest.items.find(item => item.name === 'label');
assert.ok(item);
assert.deepEqual(item.dependencies, ['@fontsource-variable/jetbrains-mono@5.3.0']);
assert.deepEqual(item.files.map(file => file.target), ['@ui/yads-label.tsx', '@ui/label.module.css']);
for (const file of item.files) {
  assert.equal(execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '--', file.path], { encoding: 'utf8' }).trim(), file.path);
  assert.ok(readFileSync(file.path).length);
}

await withLabelStaticSite('out', async base => {
  const browser = await chromium.launch({ channel: 'chrome' });
  try {
    const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'], reducedMotion: 'reduce' });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(base);
    // Catalog routing is additive; use the desktop sidebar entry.
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.getByRole('link', { name: 'Label', exact: true }).first().click();
    await page.waitForURL(`${base}/label/`);
    const usage = page.getByRole('region', { name: 'Usage', exact: true });
    const input = usage.getByRole('textbox', { name: 'Display name' });
    const label = usage.locator('label');
    await label.click();
    assert.ok(await input.evaluate(el => el === document.activeElement));
    await page.keyboard.type('Ada');
    assert.equal(await input.inputValue(), 'Ada');
    // The preceding heading link, not the label, is the previous tab stop.
    await page.keyboard.press('Shift+Tab');
    assert.equal(await page.evaluate(() => document.activeElement?.getAttribute('href')), '#label-usage');
    await page.keyboard.press('Tab');
    assert.ok(await input.evaluate(el => el === document.activeElement && el.matches(':focus-visible')));
    assert.notEqual(await input.evaluate(el => getComputedStyle(el).outlineStyle), 'none');
    assert.equal(await label.getAttribute('tabindex'), null);
    const required = page.getByRole('textbox', { name: 'Email (required)' });
    assert.ok(await required.evaluate(el => el.required));
    assert.equal(await required.evaluate(el => document.getElementById(el.getAttribute('aria-describedby')).textContent), 'We only use this address for account updates.');
    assert.equal(await required.evaluate(el => el.checkValidity()), false);
    await required.fill('ada@example.com');
    assert.equal(await required.evaluate(el => el.checkValidity()), true);
    // Native disabled behavior is retained without a fictional Label prop.
    await input.evaluate(el => { el.disabled = true; el.blur(); });
    await label.click({ force: true });
    assert.equal(await input.evaluate(el => el === document.activeElement), false);
    await input.evaluate(el => { el.disabled = false; });

    const command = page.locator('[data-install-command]');
    assert.match(await command.innerText(), /add biehlio\/yet-another-design-system\/label#[a-f0-9]{40}$/);
    await page.getByRole('button', { name: 'Copy command', exact: true }).click();
    assert.equal(await page.evaluate(() => navigator.clipboard.readText()), await command.innerText());
    const revision = (await command.innerText()).split('#')[1];
    for (const link of await page.getByRole('navigation', { name: 'Label resources' }).getByRole('link').all()) {
      assert.match(await link.getAttribute('href'), new RegExp(`/blob/${revision}/`));
    }
    for (const name of ['Usage', 'Required and helper text', 'Customization']) {
      const section = page.getByRole('region', { name, exact: true });
      const expand = section.getByRole('button', { name: 'Expand sample' });
      assert.equal(await expand.getAttribute('aria-expanded'), 'false');
      await section.getByRole('button', { name: 'Copy sample' }).click();
      const source = await page.evaluate(() => navigator.clipboard.readText());
      assert.match(source, /import \{ Label \} from '@\/components\/ui\/yads-label'/);
      assert.match(source, /export default function/);
      assert.match(source, /const inputClass/);
      assert.doesNotMatch(source, /style=/);
      assert.ok(source.trimEnd().endsWith('}'));
      await expand.click();
      assert.match(await section.getByRole('region', { name: 'React sample' }).innerText(), /export default function/);
      await section.getByRole('button', { name: 'Collapse sample' }).click();
    }
    const desktop = page.getByRole('navigation', { name: 'On this page', exact: true });
    assert.equal(await desktop.getByRole('link').count(), 7);
    for (const link of await desktop.getByRole('link').all()) {
      const href = await link.getAttribute('href');
      await link.click();
      await page.waitForFunction(hash => location.hash === hash, href);
      assert.equal(await page.locator(href).count(), 1);
    }
    // Reading-edge tracking follows a middle section, not only fragment strings.
    await page.locator('#label-required').evaluate(el => el.scrollIntoView());
    await page.waitForFunction(() => document.querySelector('nav[aria-label="On this page"] a[aria-current="location"]')?.getAttribute('href') === '#label-required');
    for (const theme of ['Light', 'Dark']) {
      await page.getByRole('button', { name: 'Toggle theme' }).click();
      await page.getByRole('menuitem', { name: theme, exact: true }).click();
      await page.locator(`html.${theme.toLowerCase()}`).waitFor();
      assert.equal(await label.evaluate(el => getComputedStyle(el).color), theme === 'Dark' ? 'rgb(238, 238, 226)' : 'rgb(18, 18, 18)');
      assert.match(await label.evaluate(el => getComputedStyle(el).fontFamily), /JetBrains Mono/);
      for (const width of [1440, 768, 390, 320]) {
        await page.setViewportSize({ width, height: 900 });
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `No page overflow at ${theme}/${width}`);
        await page.evaluate(() => scrollTo(0, 0));
        await page.screenshot({ path: `/tmp/yads-label-${theme.toLowerCase()}-${width}.png`, fullPage: true });
      }
      const mobile = page.getByRole('navigation', { name: 'Page sections', exact: true });
      const summary = mobile.locator('summary');
      await summary.focus();
      await page.keyboard.press('Enter');
      assert.ok(await mobile.locator('details').evaluate(el => el.open));
      await page.keyboard.press('Escape');
      assert.equal(await mobile.locator('details').evaluate(el => el.open), false);
      assert.ok(await summary.evaluate(el => el === document.activeElement));
      await page.keyboard.press('Enter');
      await mobile.getByRole('link', { name: 'Accessibility', exact: true }).focus();
      await page.keyboard.press('Enter');
      assert.equal(await page.evaluate(() => document.activeElement?.id), 'label-accessibility');
      assert.equal(await mobile.locator('details').evaluate(el => el.open), false);
      await page.setViewportSize({ width: 1440, height: 900 });
    }
    await page.goto(`${base}/label/#label-api`);
    await page.waitForFunction(() => {
      const top = document.getElementById('label-api').getBoundingClientRect().top;
      return top >= 0 && top < innerHeight;
    });
    assert.deepEqual(errors, []);
    console.log('Passed: Label registry schema, catalog route, pinned resources/copy, complete sources, native click/keyboard/required/helper/disabled behavior, section navigation, fragments and light/dark at 1440/768/390/320.');
  } finally {
    await browser.close();
  }
});
