import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { registrySchema } from 'shadcn/schema';
import { chromium } from 'playwright-core';

const manifest = registrySchema.parse(JSON.parse(readFileSync(new URL('../registry.json', import.meta.url))));
const item = manifest.items.find(item => item.name === 'switch');
assert.ok(item);
assert.deepEqual(item.dependencies, ['@radix-ui/react-switch@^1.3.3', 'clsx']);
assert.deepEqual(item.files.map(file => file.target), ['@ui/yads-switch.tsx', '@ui/switch.module.css']);
for (const file of item.files) {
  // Include new sources awaiting commit, but never ignored/generated files.
  const sources = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '--', file.path], { encoding: 'utf8' });
  assert.equal(sources.trim(), file.path);
  assert.ok(readFileSync(file.path).length);
}

const demo = process.argv[2];
if (!demo) throw new Error('Pass the static demo base URL');
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'], reducedMotion: 'reduce' });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(new URL('/#switch', demo).href);
  await page.getByRole('navigation', { name: 'Component directory', exact: true }).getByRole('link', { name: /^Switch\b/ }).click();
  await page.waitForURL(new URL('/switch/', demo).href);
  await page.reload();
  const section = page.getByRole('region', { name: 'Switch', exact: true });
  const playground = section.getByRole('region', { name: 'Usage playground', exact: true });
  const preview = playground.getByRole('region', { name: 'Live preview', exact: true });
  const toggle = preview.getByRole('switch', { name: 'Push notifications' });
  const disabled = playground.getByRole('checkbox', { name: 'Disabled', exact: true });
  const snippet = playground.getByRole('region', { name: 'React sample', exact: true }).locator('pre');
  await playground.getByRole('button', { name: 'Expand sample' }).click();
  assert.match(await section.locator('[data-install-command]').innerText(), /add biehlio\/yet-another-design-system\/switch#[a-f0-9]{40}$/);
  await section.getByRole('button', { name: 'Copy command' }).click();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), await section.locator('[data-install-command]').innerText());
  for (const theme of ['Light', 'Dark']) {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.getByRole('button', { name: 'Toggle theme' }).click();
    await page.getByRole('menuitem', { name: theme, exact: true }).click();
    await page.locator(`html.${theme.toLowerCase()}`).waitFor();
    // Radix restores trigger focus asynchronously when the menu unmounts.
    // Wait for that contract before deliberately moving focus to the form.
    await page.waitForFunction(() => document.activeElement?.textContent?.trim() === 'Toggle theme');
    assert.equal(await toggle.getAttribute('aria-checked'), 'false');
    await preview.getByText('Off', { exact: true }).waitFor();
    await playground.getByLabel('Label', { exact: true }).focus();
    await page.keyboard.press('Shift+Tab');
    const focus = await toggle.evaluate(el => ({ visible: el.matches(':focus-visible'), outline: getComputedStyle(el).outlineWidth }));
    assert.deepEqual(focus, { visible: true, outline: '2px' });
    for (const checked of [true, false]) {
      await page.keyboard.press('Space');
      assert.equal(await toggle.getAttribute('aria-checked'), String(checked));
      await preview.getByText(checked ? 'On' : 'Off', { exact: true }).waitFor();
      assert.match(await snippet.innerText(), new RegExp(`useState\\(${checked}\\)`));
      const style = await toggle.evaluate(el => ({
        background: getComputedStyle(el).backgroundColor,
        thumb: getComputedStyle(el.firstElementChild).backgroundColor,
        transform: getComputedStyle(el.firstElementChild).transform,
        width: el.getBoundingClientRect().width, height: el.getBoundingClientRect().height,
      }));
      assert.equal(style.background, checked ? (theme === 'Dark' ? 'rgb(255, 233, 122)' : 'rgb(18, 18, 18)') : 'rgb(114, 122, 96)');
      assert.equal(style.thumb, theme === 'Dark' ? 'rgb(24, 25, 22)' : 'rgb(247, 247, 239)');
      assert.equal(style.transform, `matrix(1, 0, 0, 1, ${checked ? 20 : 0}, 0)`);
      assert.equal(style.width, 44);
      assert.equal(style.height, 24);
    }
    // A visible label operates the control, and both disabled states stay fixed.
    await preview.locator('label').click();
    assert.equal(await toggle.getAttribute('aria-checked'), 'true');
    for (const checked of [true, false]) {
      await disabled.check();
      assert.ok(await toggle.isDisabled());
      assert.match(await snippet.innerText(), / disabled/);
      await preview.locator('label').click({ force: true });
      await toggle.dispatchEvent('click');
      assert.equal(await toggle.getAttribute('aria-checked'), String(checked));
      await playground.getByLabel('Label', { exact: true }).focus();
      await page.keyboard.press('Shift+Tab');
      assert.equal(await toggle.evaluate(el => el === document.activeElement), false);
      await disabled.uncheck();
      if (checked) await toggle.click();
    }
    await toggle.focus();
    await page.keyboard.press('Enter');
    assert.equal(await toggle.getAttribute('aria-checked'), 'true');
    await page.keyboard.press('Space');
    assert.equal(await toggle.getAttribute('aria-checked'), 'false');
    // Host theme variables must not change this independently installed style.
    await toggle.evaluate(el => el.style.setProperty('--primary', '300 100% 50%'));
    assert.equal(await toggle.evaluate(el => getComputedStyle(el).backgroundColor), 'rgb(114, 122, 96)');
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 900 });
      assert.ok(await section.evaluate(el => el.getBoundingClientRect().right <= innerWidth));
      await section.screenshot({ path: `/tmp/yads-switch-${theme.toLowerCase()}-${width}.png` });
    }
  }
  assert.deepEqual(errors, []);
  console.log('Passed: Switch manifest, pinned copy, snippet, label, keyboard, focus, disabled states, scoped styles and light/dark previews at 1440/390.');
} finally {
  await browser.close();
}
