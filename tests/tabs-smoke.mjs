import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { registrySchema } from 'shadcn/schema';
import { chromium } from 'playwright-core';
import { serveInputArtifact } from './helpers/input-static-server.mjs';
import { choosePlaygroundOption } from './helpers/playground-choice.mjs';
import { verifyTabsKeyboard, verifyTabsExamples } from './helpers/tabs-contract.mjs';

const manifest = registrySchema.parse(JSON.parse(readFileSync('registry.json', 'utf8')));
const item = manifest.items.find(item => item.name === 'tabs');
assert.ok(item);
assert.deepEqual(item.dependencies, ['@radix-ui/react-tabs@1.1.21', '@fontsource-variable/jetbrains-mono@5.3.0']);
assert.deepEqual(item.files.map(file => file.target), ['@ui/yads-tabs.tsx', '@ui/tabs.module.css']);
assert.equal(item.registryDependencies?.length ?? 0, 0);
for (const file of item.files) {
  assert.equal(execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '--', file.path], { encoding: 'utf8' }).trim(), file.path);
  assert.ok(readFileSync(file.path).length);
}
assert.doesNotMatch(readFileSync(item.files[0].path, 'utf8'), /@\/|\.\.\/|clsx|tailwind|cn\(/);
assert.doesNotMatch(readFileSync(item.files[1].path, 'utf8'), /@tailwind|var\(--(?!yads-tabs-)/);
const site = await serveInputArtifact('out');
console.log(`Tabs built showcase: ${site.url}`);
let browser;
try {
  browser = await chromium.launch({ channel: 'chrome' });
  const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'], reducedMotion: 'reduce' });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(site.url);
  await page.getByRole('link', { name: 'Tabs', exact: true }).first().click();
  await page.waitForURL(`${site.url}/tabs/`);
  await page.reload();
  await page.getByRole('heading', { level: 1, name: 'Tabs' }).waitFor();
  const command = await page.locator('[data-install-command]').innerText();
  assert.match(command, /^pnpm dlx shadcn@4\.23\.1 add biehlio\/yet-another-design-system\/tabs#[a-f0-9]{40}$/);
  assert.equal(command.split('#')[1], process.env.CF_PAGES_COMMIT_SHA || execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim(), 'Install command matches the built commit');
  await page.getByRole('button', { name: 'Copy command' }).click();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), command);
  for (const [name, path] of [['Storybook setup', '/README.md#storybook-reference'], ['Component source', '/src/components/ui/tabs.tsx'], ['Style source', '/src/components/ui/tabs.module.css']]) {
    assert.ok((await page.getByRole('link', { name, exact: true }).getAttribute('href')).endsWith(path));
  }
  for (const id of ['introduction', 'playground', 'installation', 'account', 'mounting', 'customization', 'accessibility', 'api']) {
    const section = page.locator(`#tabs-${id}`);
    assert.equal(await section.getAttribute('tabindex'), '-1');
    assert.equal(await section.getByRole('heading').first().getByRole('link').getAttribute('href'), `#tabs-${id}`);
  }
  const playground = page.locator('#tabs-playground');
  for (const theme of ['Light', 'Dark']) {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.getByRole('button', { name: 'Toggle theme' }).click();
    await page.getByRole('menuitem', { name: theme, exact: true }).click();
    await page.locator(`html.${theme.toLowerCase()}`).waitFor();
    await playground.getByRole('button', { name: 'Reset playground' }).click();
    for (const orientation of ['horizontal', 'vertical']) for (const activation of ['automatic', 'manual']) {
      await choosePlaygroundOption(playground, 'Orientation', orientation);
      await choosePlaygroundOption(playground, 'Activation mode', activation);
      await verifyTabsKeyboard(page, playground, { orientation, activation });
    }
    await choosePlaygroundOption(playground, 'Access tab', 'enabled');
    const access = playground.getByRole('tab', { name: 'Access', exact: true });
    assert.equal(await access.isDisabled(), false);
    await access.click();
    await playground.getByRole('status').filter({ hasText: 'Selected view: access' }).waitFor();
    await choosePlaygroundOption(playground, 'Access tab', 'disabled');
    assert.equal(await playground.getByRole('tab', { name: 'Overview' }).getAttribute('aria-selected'), 'true');
    await playground.getByRole('textbox', { name: 'Overview label' }).fill('Release notes');
    await playground.getByRole('tab', { name: 'Release notes' }).waitFor();
    await playground.getByRole('button', { name: 'Reset playground' }).click();
    const panel = playground.getByRole('tabpanel');
    assert.equal(await panel.evaluate(el => getComputedStyle(el).backgroundColor), theme === 'Dark' ? 'rgb(32, 34, 29)' : 'rgb(247, 247, 239)');
    await verifyTabsExamples(page, page.locator('#tabs-account').getByRole('region', { name: 'Live preview' }), page.locator('#tabs-mounting'), page.locator('#tabs-customization'));
    for (const id of ['playground', 'account', 'mounting', 'customization']) {
      const section = page.locator(`#tabs-${id}`);
      assert.equal(await section.getByRole('button', { name: 'Expand sample' }).getAttribute('aria-expanded'), 'false');
      await section.getByRole('button', { name: 'Copy sample' }).click();
      const source = await page.evaluate(() => navigator.clipboard.readText());
      assert.match(source, /from '@\/components\/ui\/yads-tabs'/);
      assert.match(source, /export default function/);
      assert.doesNotMatch(source, /className="(?:grid|flex|gap-|w-)/);
      await section.getByRole('button', { name: 'Expand sample' }).click();
      assert.equal(await section.getByRole('button', { name: 'Collapse sample' }).getAttribute('aria-expanded'), 'true');
      await section.getByRole('button', { name: 'Collapse sample' }).click();
    }
    for (const orientation of ['horizontal', 'vertical']) {
      await choosePlaygroundOption(playground, 'Orientation', orientation);
      for (const width of [1440, 1024, 768, 390, 320]) {
        await page.setViewportSize({ width, height: 900 });
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${theme}/${orientation}/${width} fits`);
        const table = page.getByRole('region', { name: 'Tabs props' });
        await table.scrollIntoViewIfNeeded();
        await table.focus();
        await page.waitForFunction(el => el === document.activeElement, await table.elementHandle());
        await page.screenshot({ path: `/tmp/yads-tabs-${theme}-${orientation}-${width}.png`, fullPage: true });
        if (width === 390) {
          const nav = page.getByRole('navigation', { name: 'Page sections', exact: true });
          await nav.locator('summary').click();
          await nav.getByRole('link', { name: 'Panel mounting and state', exact: true }).click();
          assert.equal(await nav.locator('details').getAttribute('open'), null);
          assert.equal(await page.evaluate(() => document.activeElement.id), 'tabs-mounting');
          await nav.locator('summary').click(); await page.keyboard.press('Escape');
          assert.equal(await nav.locator('details').getAttribute('open'), null);
          assert.ok(await nav.locator('summary').evaluate(el => el === document.activeElement));
        }
      }
      await page.setViewportSize({ width: 1440, height: 900 });
    }
    await page.getByRole('navigation', { name: 'On this page', exact: true }).getByRole('link', { name: 'API reference' }).click();
    await page.waitForFunction(() => document.querySelector('nav[aria-label="On this page"] a[href="#tabs-api"]').getAttribute('aria-current') === 'location');
  }
  await page.goto(`${site.url}/tabs/#tabs-mounting`);
  await page.waitForFunction(() => Math.abs(document.querySelector('#tabs-mounting').getBoundingClientRect().top - parseFloat(getComputedStyle(document.querySelector('#tabs-mounting')).scrollMarginTop)) < 5);
  assert.deepEqual(errors, []);
  console.log('Passed Tabs manifest/isolation, discovery, clipboard/resources, controlled playground, all orientation/activation keyboard modes, disabled/roving/associations, default unmount + forceMount retention/forms, API/navigation and light/dark 1440/1024/768/390/320 layouts.');
} finally { await browser?.close(); await site.close(); }
