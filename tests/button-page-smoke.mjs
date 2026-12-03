import { choosePlaygroundOption } from './helpers/playground-choice.mjs';
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const base = process.argv[2];
if (!base) throw new Error('Pass the built candidate documentation URL');
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const context = await browser.newContext({
    permissions: ['clipboard-read', 'clipboard-write'],
    reducedMotion: 'reduce',
    viewport: { width: 1440, height: 900 },
  });
  const page = await context.newPage();
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.goto(new URL('/button/', base).href);
  const toc = page.getByRole('navigation', { name: 'On this page', exact: true });
  await toc.waitFor();
  const sections = [
    ['button-introduction', 'Introduction'], ['button-playground', 'Usage playground'],
    ['button-installation', 'Installation'], ['button-variants', 'Variants'],
    ['button-sizes', 'Sizes'], ['button-icons', 'Leading and trailing icons'],
    ['button-icon-only', 'Icon only'], ['button-full-width', 'Full width'],
    ['button-disabled', 'Disabled'], ['loading', 'Static loading'],
    ['loading-action', 'Interactive loading'], ['button-links', 'Link composition'],
    ['button-loading-links', 'Pending links'], ['button-customization', 'className customization'],
    ['button-composition', 'buttonVariants composition'], ['button-accessibility', 'Accessibility'],
    ['button-api', 'API reference'],
  ];
  async function active(id) {
    await page.waitForFunction((id) => document.querySelector('nav[aria-label="On this page"] a[aria-current="location"]')?.getAttribute('href') === `#${id}`, id).catch(async (error) => {
      throw new Error(`Expected active ${id} at ${page.viewportSize().width}px, got ${await toc.locator('[aria-current]').getAttribute('href')} (${page.url()})`, { cause: error });
    });
  }
  async function clearTarget(id) {
    const top = await page.locator(`#${id}`).evaluate(el => el.getBoundingClientRect().top);
    const stickyBottom = await page.getByRole('button', { name: 'Toggle theme' }).evaluate(el => el.getBoundingClientRect().bottom);
    assert.ok(top >= Math.max(0, stickyBottom) && top < 250, `${id}: target clears sticky UI (${top})`);
  }
  await active('button-introduction');
  for (const [id, name] of sections) {
    await toc.getByRole('link', { name, exact: true }).focus();
    await page.keyboard.press('Enter');
    assert.equal(new URL(page.url()).hash, `#${id}`);
    await active(id);
    await clearTarget(id);
    // Every section is shareable from its own heading, not just the TOC.
    assert.equal(await page.locator(`#${id}`).getByRole('heading').first().getByRole('link').getAttribute('href'), `#${id}`);
  }
  await toc.getByRole('link', { name: 'Accessibility', exact: true }).click();
  await page.goBack();
  await active('button-api');
  await page.goForward();
  await active('button-accessibility');
  // Passive scrolling, not only link clicks, updates the current location.
  await page.locator('#button-sizes').evaluate(el => window.scrollTo(0, scrollY + el.getBoundingClientRect().top - 90));
  await active('button-sizes');
  const railBox = await toc.boundingBox();
  assert.ok(railBox.y >= 64 && railBox.y < 120, 'Desktop TOC stays sticky');
  assert.ok((await page.getByRole('region', { name: 'Usage playground' }).boundingBox()).width >= 700, 'Desktop rail does not squeeze examples');

  // A reader can install, configure/copy, compare, run an action and consult the reference.
  await toc.getByRole('link', { name: 'Installation', exact: true }).click();
  const installation = page.getByRole('region', { name: 'Installation', exact: true });
  await installation.getByRole('button', { name: 'Copy command' }).focus();
  await page.keyboard.press('Enter');
  const installCommand = await page.evaluate(() => navigator.clipboard.readText());
  assert.match(installCommand, /shadcn@4\.23\.1 add .*\/button#[a-f0-9]{40}$/);
  const revision = installCommand.split('#').at(-1);
  const playground = page.getByRole('region', { name: 'Usage playground' });
  await toc.getByRole('link', { name: 'Usage playground', exact: true }).click();
  await playground.getByLabel('Label', { exact: true }).fill('Publish changes');
  await choosePlaygroundOption(playground, 'Variant', 'outline');
  await playground.getByRole('button', { name: 'Expand sample' }).focus();
  await page.keyboard.press('Space');
  await playground.getByRole('button', { name: 'Copy sample' }).click();
  const source = await page.evaluate(() => navigator.clipboard.readText());
  assert.match(source, /variant="outline"/);
  assert.match(source, /\{"Publish changes"\}/);
  assert.equal((await playground.getByRole('region', { name: 'React sample' }).innerText()).trim(), source.trim());
  await playground.getByRole('region', { name: 'Live preview' }).getByRole('button', { name: 'Publish changes' }).waitFor();
  await playground.getByRole('button', { name: 'Reset playground' }).click();
  assert.equal(await playground.getByLabel('Label', { exact: true }).inputValue(), 'Add item');
  await toc.getByRole('link', { name: 'Interactive loading', exact: true }).click();
  const lifecycle = page.getByRole('region', { name: 'Interactive loading', exact: true });
  const save = lifecycle.getByRole('button', { name: 'Save changes' });
  await save.focus();
  await page.keyboard.press('Enter');
  assert.equal(await save.getAttribute('aria-busy'), 'true');
  await page.keyboard.press('Space');
  assert.ok(await save.evaluate(el => el === document.activeElement));
  await lifecycle.getByRole('status').filter({ hasText: 'Changes saved. Completed saves: 1.' }).waitFor();
  await toc.getByRole('link', { name: 'Pending links', exact: true }).click();
  const pendingSection = page.getByRole('region', { name: 'Pending links', exact: true });
  const pendingLink = pendingSection.getByRole('link', { name: 'Continue to destination' });
  await pendingLink.focus();
  await page.keyboard.press('Enter');
  assert.equal(new URL(page.url()).hash, '#button-loading-links');
  assert.equal(await pendingLink.getAttribute('href'), null);
  assert.ok(await pendingLink.evaluate(el => el === document.activeElement));
  await pendingSection.getByRole('checkbox').uncheck();
  await pendingLink.focus();
  await page.keyboard.press('Enter');
  assert.equal(new URL(page.url()).hash, '#button-pending-destination');

  const api = page.getByRole('region', { name: 'API reference', exact: true });
  await toc.getByRole('link', { name: 'API reference', exact: true }).click();
  for (const [prop, type, defaultValue] of [
    ['variant', /default.*secondary.*outline.*ghost.*link.*destructive/, '"default"'],
    ['size', /default.*sm.*lg.*icon/, '"default"'],
    ['loading', /boolean/, 'false'], ['asChild', /boolean/, 'false'],
    ['disabled', /boolean/, 'false'], ['type', /button.*submit.*reset/, 'Not set'],
  ]) {
    const row = api.getByRole('row').filter({ has: page.getByRole('rowheader', { name: prop, exact: true }) });
    assert.match(await row.innerText(), type);
    assert.ok((await row.innerText()).includes(defaultValue), `${prop} default`);
  }
  assert.match(await api.innerText(), /native button attributes/i);
  assert.match(await api.innerText(), /server.*buttonVariants|buttonVariants.*server/s);
  const accessibility = page.getByRole('region', { name: 'Accessibility', exact: true });
  for (const text of [/aria-label/, /tabIndex=-1/, /aria-busy/, /Enter/, /Space/, /direct.*<a>/s, /nested Slot/]) assert.match(await accessibility.innerText(), text);
  const resources = page.getByRole('navigation', { name: 'Button resources' });
  for (const [name, path] of [['Storybook setup', '/README.md'], ['Component source', '/src/components/ui/yads-button-client.tsx'], ['Style source', '/src/components/ui/button.module.css']]) {
    const url = new URL(await resources.getByRole('link', { name, exact: true }).getAttribute('href'), base);
    assert.ok(url.pathname.endsWith(path), `${name} points to its real resource`);
    assert.ok(url.pathname.includes(`/blob/${revision}/`), 'Resources match the pinned installation revision');
    if (name === 'Storybook setup') assert.equal(url.hash, '#storybook-reference');
  }

  for (const theme of ['Light', 'Dark']) {
    await page.getByRole('button', { name: 'Toggle theme' }).click();
    await page.getByRole('menuitem', { name: theme, exact: true }).click();
    await page.locator(`html.${theme.toLowerCase()}`).waitFor();
    for (const width of [1440, 1024, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      for (const id of ['button-playground', 'button-customization', 'button-accessibility', 'button-api']) {
        await page.goto(new URL(`/button/#${id}`, base).href);
        await page.reload(); // A fresh fragment load must also survive hydration.
        await page.locator(`#${id}`).waitFor();
        await active(id);
        await page.waitForFunction(({ id, min }) => {
          const top = document.getElementById(id).getBoundingClientRect().top;
          return top >= min && top < 250;
        }, { id, min: width >= 1280 ? 64 : width >= 768 ? 128 : 64 });
        const targetTop = await page.locator(`#${id}`).evaluate(el => el.getBoundingClientRect().top);
        assert.ok(targetTop >= (width >= 1280 ? 64 : width >= 768 ? 128 : 64) && targetTop < 250, `Direct ${id} clears sticky UI at ${width}: ${targetTop}`);
      }
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${theme}/${width}: no document overflow`);
      if (width < 1280) {
        assert.equal(await toc.isVisible(), false);
        const menu = page.getByRole('navigation', { name: 'Page sections' });
        const toggle = menu.locator('summary');
        await toggle.focus();
        await page.keyboard.press('Enter');
        const usage = menu.getByRole('link', { name: 'Usage playground', exact: true });
        await page.keyboard.press('Tab');
        assert.ok(await menu.getByRole('link', { name: 'Introduction', exact: true }).evaluate(el => el === document.activeElement));
        await usage.focus();
        await page.keyboard.press('Enter');
        assert.equal(new URL(page.url()).hash, '#button-playground');
        await usage.waitFor({ state: 'hidden' });
        assert.ok(await playground.evaluate(el => el === document.activeElement), 'Mobile selection transfers focus to the section');
        await toggle.focus();
        await page.keyboard.press('Space');
        await usage.waitFor();
        if (width === 390) await page.screenshot({ path: `/tmp/yads-button-page-menu-${theme}-390.png` });
        await page.keyboard.press('Escape');
        await usage.waitFor({ state: 'hidden' });
        assert.ok(await toggle.evaluate(el => el === document.activeElement));
      }
      await save.click();
      await lifecycle.getByRole('status').filter({ hasText: 'Changes saved. Completed saves:' }).waitFor();
      for (const preview of await page.getByRole('region', { name: 'Live preview', exact: true }).all()) {
        assert.ok(await preview.evaluate(el => el.scrollWidth <= el.clientWidth), `Example previews wrap in ${theme} at ${width}`);
      }
      const table = api.getByRole('region', { name: 'Button props' });
      if (width <= 390) {
        await table.focus();
        const scrollEnded = table.evaluate(el => new Promise(resolve => el.addEventListener('scrollend', () => resolve(), { once: true })));
        await page.keyboard.press('ArrowRight');
        await scrollEnded;
        assert.ok(await table.evaluate(el => el.scrollLeft > 0), 'Focused API table scrolls with ArrowRight');
        await table.evaluate(el => { el.scrollLeft = 0; });
      }
      await page.evaluate(() => scrollTo(0, 0));
      await page.screenshot({ path: `/tmp/yads-button-page-${theme}-${width}.png`, fullPage: true });
      await page.screenshot({ path: `/tmp/yads-button-page-opening-${theme}-${width}.png` });
      await page.goto(new URL('/button/#button-api', base).href);
      await active('button-api');
      await page.screenshot({ path: `/tmp/yads-button-page-api-${theme}-${width}.png` });
    }
    await page.setViewportSize({ width: 1440, height: 900 });
  }
  assert.deepEqual(errors, []);
  console.log('Passed: complete Button reader journey, all TOC/heading targets, passive active tracking, direct fragments, mobile keyboard selection/Escape/focus, API/resources, both themes at 1440/1024/768/390/320');
} finally {
  await browser.close();
}
