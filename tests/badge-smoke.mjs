import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { registrySchema } from 'shadcn/schema';
import { chromium } from 'playwright-core';
import { serveInputArtifact } from './helpers/input-static-server.mjs';
import { choosePlaygroundOption } from './helpers/playground-choice.mjs';
import { verifyStaticBadge, verifyBadgeTheme, verifyBadgeContent, verifyBadgeLink } from './helpers/badge-contract.mjs';

const item = registrySchema.parse(JSON.parse(readFileSync('registry.json', 'utf8'))).items.find(item => item.name === 'badge');
assert.deepEqual(item.dependencies, ['@radix-ui/react-slot@1.5.0', '@fontsource-variable/jetbrains-mono@5.3.0']);
assert.deepEqual(item.files.map(file => file.target), ['@ui/yads-badge.tsx', '@ui/badge.module.css']);
assert.ok(!item.registryDependencies?.length);
for (const file of item.files) {
  assert.equal(execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', '--', file.path], { encoding: 'utf8' }).trim(), file.path);
  assert.ok(readFileSync(file.path).length);
}
assert.doesNotMatch(readFileSync(item.files[0].path, 'utf8'), /@\/|\.\.\/|clsx|tailwind/);
assert.doesNotMatch(readFileSync(item.files[1].path, 'utf8'), /@tailwind|var\(--(?!yads-badge-)/);
const site = await serveInputArtifact('out');
let browser;
console.log(`Badge built showcase: ${site.url}`);
try {
  browser = await chromium.launch({ channel: 'chrome' });
  const context = await browser.newContext({ permissions: ['clipboard-read', 'clipboard-write'], reducedMotion: 'reduce' });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(site.url);
  await page.getByRole('link', { name: 'Badge', exact: true }).first().click();
  await page.waitForURL(`${site.url}/badge/`);
  await page.reload();
  const revision = execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).trim();
  const command = `pnpm dlx shadcn@4.23.1 add biehlio/yet-another-design-system/badge#${revision}`;
  assert.equal(await page.locator('[data-install-command]').innerText(), command);
  await page.getByRole('button', { name: 'Copy command' }).click();
  assert.equal(await page.evaluate(() => navigator.clipboard.readText()), command);
  for (const [name, path] of [['Storybook setup', '/README.md#storybook-reference'], ['Component source', '/src/components/ui/badge.tsx'], ['Style source', '/src/components/ui/badge.module.css']]) {
    assert.equal(await page.getByRole('link', { name, exact: true }).getAttribute('href'), `https://github.com/biehlio/yet-another-design-system/blob/${revision}${path}`);
  }
  assert.equal(await page.getByRole('link', { name: 'shadcn reference' }).getAttribute('href'), 'https://ui.shadcn.com/docs/components/badge');
  for (const suffix of ['introduction', 'playground', 'installation', 'variants', 'content', 'link', 'customization', 'accessibility', 'api']) {
    const section = page.locator(`#badge-${suffix}`);
    assert.equal(await section.getAttribute('tabindex'), '-1');
    assert.equal(await section.getByRole('heading').first().getByRole('link').getAttribute('href'), `#badge-${suffix}`);
  }
  const playground = page.locator('#badge-playground');
  const badge = playground.locator('[data-badge-preview]');
  for (const theme of ['Light', 'Dark']) {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.getByRole('button', { name: 'Toggle theme' }).click();
    await page.getByRole('menuitem', { name: theme, exact: true }).click();
    await playground.getByRole('button', { name: 'Reset playground' }).click();
    assert.equal(await badge.innerText(), 'Published');
    await verifyStaticBadge(badge);
    for (const variant of ['default', 'secondary', 'destructive', 'outline']) {
      await choosePlaygroundOption(playground, 'Variant', variant);
      await verifyBadgeTheme(badge, theme.toLowerCase(), variant);
      await playground.getByRole('checkbox', { name: 'Decorative icon' }).check();
      assert.equal(await badge.locator('svg').getAttribute('aria-hidden'), 'true');
      await playground.getByRole('button', { name: 'Copy sample' }).click();
      const source = await page.evaluate(() => navigator.clipboard.readText());
      assert.ok(source.includes(`variant="${variant}"`));
      assert.match(source, /<CheckIcon \/>/);
      await playground.getByRole('checkbox', { name: 'Decorative icon' }).uncheck();
    }
    const label = playground.getByRole('textbox', { name: 'Label', exact: true });
    const escaped = 'Review "quoted" <draft> \\ path\nsecond line';
    await label.fill(escaped);
    await playground.getByRole('button', { name: 'Copy sample' }).click();
    assert.ok((await page.evaluate(() => navigator.clipboard.readText())).includes(JSON.stringify(await label.inputValue())));
    await label.fill('LongUnbrokenCategory'.repeat(12));
    assert.ok(await badge.evaluate(el => el.scrollWidth <= el.clientWidth));
    await playground.getByRole('button', { name: 'Reset playground' }).click();
    assert.equal(await badge.innerText(), 'Published');
    assert.equal(await playground.getByRole('checkbox', { name: 'Decorative icon' }).isChecked(), false);
    await verifyBadgeTheme(badge, theme.toLowerCase());
    const variants = page.locator('#badge-variants');
    for (const [index, variant] of ['default', 'secondary', 'destructive', 'outline'].entries()) await verifyBadgeTheme(variants.getByRole('region', { name: 'Live preview' }).locator('span').nth(index), theme.toLowerCase(), variant);
    await verifyBadgeContent(page.locator('#badge-content').getByRole('region', { name: 'Live preview' }));
    await verifyBadgeLink(page, page.locator('#badge-link').getByRole('region', { name: 'Live preview' }));
    const custom = page.locator('#badge-customization .categoryBadge');
    assert.equal(await custom.evaluate(el => getComputedStyle(el).padding), '4px 12px');
    assert.equal(await custom.evaluate(el => getComputedStyle(el).borderTopWidth), '2px');
    for (const suffix of ['playground', 'variants', 'content', 'link', 'customization']) {
      const section = page.locator(`#badge-${suffix}`);
      assert.equal(await section.getByRole('button', { name: 'Expand sample' }).getAttribute('aria-expanded'), 'false');
      await section.getByRole('button', { name: 'Copy sample' }).click();
      const source = await page.evaluate(() => navigator.clipboard.readText());
      assert.match(source, /from "@\/components\/ui\/yads-badge"/);
      assert.match(source, /export default function/);
      assert.doesNotMatch(source, /className="(?:flex|grid|gap-|space-)/);
      await section.getByRole('button', { name: 'Expand sample' }).click();
      await section.getByRole('button', { name: 'Collapse sample' }).click();
    }
    for (const width of [1440, 1024, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${theme}/${width} fits`);
      for (const preview of await page.getByRole('region', { name: 'Live preview', exact: true }).all()) {
        assert.ok(await preview.evaluate(el => el.scrollWidth <= el.clientWidth), `${theme}/${width} preview content fits without scrolling`);
      }
      await page.screenshot({ path: `/tmp/yads-badge-${theme}-${width}.png`, fullPage: true });
      await page.getByRole('region', { name: 'Badge props', exact: true }).focus();
      assert.ok(await page.getByRole('region', { name: 'Badge props', exact: true }).evaluate(el => el === document.activeElement));
      if (width === 390) {
        const nav = page.getByRole('navigation', { name: 'Page sections', exact: true });
        await nav.locator('summary').click();
        await nav.getByRole('link', { name: 'Variants', exact: true }).click();
        assert.equal(await page.evaluate(() => document.activeElement.id), 'badge-variants');
        assert.equal(await nav.locator('details').getAttribute('open'), null);
        await nav.locator('summary').click();
        await page.keyboard.press('Escape');
        assert.equal(await nav.locator('details').getAttribute('open'), null);
        assert.ok(await nav.locator('summary').evaluate(el => el === document.activeElement));
      }
    }
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.getByRole('navigation', { name: 'On this page', exact: true }).getByRole('link', { name: 'API reference' }).click();
    await page.waitForFunction(() => document.querySelector('nav[aria-label="On this page"] a[href="#badge-api"]').getAttribute('aria-current') === 'location');
  }
  await page.goto(`${site.url}/badge/#badge-variants`);
  await page.waitForFunction(() => Math.abs(document.querySelector('#badge-variants').getBoundingClientRect().top - parseFloat(getComputedStyle(document.querySelector('#badge-variants')).scrollMarginTop)) < 5);
  assert.deepEqual(errors, []);
  console.log('Passed Badge registry isolation, discovery, pinned install/resources, five complete clipboard modules, variants/icons/counts/wrapping/link keyboard/focus, customization, navigation/fragments/API and light/dark 1440/1024/768/390/320px layouts.');
} finally { await browser?.close(); await site.close(); }
