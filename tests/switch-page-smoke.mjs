import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
import { assertSwitchSubmission } from './switch-forms-assertions.mjs';
import { assertSwitchRequired } from './switch-required-assertions.mjs';
import { assertSwitchReset, assertSwitchExternal } from './switch-reset-assertions.mjs';

const base = process.argv[2];
if (!base) throw new Error('Pass the built documentation URL');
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
  page.on('pageerror', (error) => errors.push(error.message));
  const sections = [
    ['switch-introduction', 'Introduction'],
    ['switch-playground', 'Usage playground'],
    ['switch-installation', 'Installation'],
    ['switch-states', 'State comparison'],
    ['switch-label-description', 'Label and description'],
    ['switch-accessible-name', 'Visually unlabeled'],
    ['switch-label-position', 'Label placement'],
    ['switch-controlled', 'Controlled state'],
    ['switch-uncontrolled', 'Uncontrolled initialization'],
    ['switch-groups', 'Settings groups'],
    ['switch-customization', 'Customization'],
    ['switch-submission', 'Native form submission'],
    ['switch-required', 'Required validation'],
    ['switch-reset-uncontrolled', 'Uncontrolled reset'],
    ['switch-reset-controlled', 'Controlled reset'],
    ['switch-external-form', 'External form association'],
    ['switch-accessibility', 'Accessibility'],
    ['switch-api', 'API reference'],
  ];
  const toc = page.getByRole('navigation', {
    name: 'On this page',
    exact: true,
  });
  async function aligned(id, width) {
    await page.waitForFunction(
      ({ id, min }) => {
        const target = document.getElementById(id);
        const top = target?.getBoundingClientRect().top;
        return (
          top >= min &&
          top < 250 &&
          document
            .querySelector(
              'nav[aria-label="On this page"] a[aria-current="location"]',
            )
            ?.getAttribute('href') === `#${id}`
        );
      },
      { id, min: width >= 1280 ? 64 : width >= 768 ? 128 : 64 },
      { timeout: 5000 },
    );
  }
  await page.goto(new URL('/switch/', base).href);
  const api = page.getByRole('region', { name: 'Switch props', exact: true });
  await api.waitFor();
  for (const name of ['checked', 'defaultChecked', 'onCheckedChange', 'disabled', 'required', 'name', 'value', 'form', 'ref', 'className', 'id', 'aria-label / aria-labelledby', 'aria-describedby']) {
    assert.equal(await api.getByRole('rowheader', { name, exact: true }).count(), 1);
  }
  const reference = page.locator('#switch-api');
  assert.match(await reference.innerText(), /ComponentPropsWithoutRef/);
  assert.match(await reference.innerText(), /HTMLButtonElement/);
  assert.match(await reference.innerText(), /children.*asChild/s);
  assert.match(await reference.innerText(), /sizes, variants, thumb.*group/s);
  assert.match(await reference.innerText(), /1\.3\.3/);
  assert.match(await reference.innerText(), /1\.4\.1/);
  assert.match(await reference.innerText(), /cancel.*reset/s);
  assert.match(await reference.innerText(), /stable.*mounted.*form/s);
  assert.match(await reference.innerText(), /Push notifications/);
  assert.match(await reference.innerText(), /Receive updates about your account\./);
  assert.deepEqual(await toc.getByRole('link').evaluateAll(nodes => nodes.map(node => node.getAttribute('href'))), sections.map(([id]) => `#${id}`));
  for (const [id, name] of sections) {
    await toc.getByRole('link', { name, exact: true }).focus();
    await page.keyboard.press('Enter');
    assert.equal(new URL(page.url()).hash, `#${id}`);
    await aligned(id, 1440);
    assert.equal(
      await page
        .locator(`#${id}`)
        .getByRole('heading')
        .first()
        .getByRole('link')
        .getAttribute('href'),
      `#${id}`,
    );
  }
  for (const [id] of sections.slice(0, -1).reverse()) {
    await page.goBack();
    await aligned(id, 1440);
  }
  for (const [id] of sections.slice(1)) {
    await page.goForward();
    await aligned(id, 1440);
  }
  for (const [id] of sections) {
    await page.locator(`#${id}`).evaluate(el => window.scrollTo(0, scrollY + el.getBoundingClientRect().top - 96));
    await aligned(id, 1440);
  }
  await page
    .locator('#switch-playground')
    .evaluate((el) =>
      window.scrollTo(0, scrollY + el.getBoundingClientRect().top - 96),
    );
  await aligned('switch-playground', 1440);
  const installation = page.getByRole('region', {
    name: 'Installation',
    exact: true,
  });
  await installation.getByRole('button', { name: 'Copy command' }).click();
  const command = await page.evaluate(() => navigator.clipboard.readText());
  assert.match(
    command,
    /shadcn@4\.23\.1 add biehlio\/yet-another-design-system\/switch#[a-f0-9]{40}$/,
  );
  const revision = command.split('#').at(-1);
  const resources = page.getByRole('navigation', { name: 'Switch resources' });
  for (const [name, path] of [
    ['Storybook setup', '/README.md'],
    ['Component source', '/src/components/ui/switch.tsx'],
    ['Style source', '/src/components/ui/switch.module.css'],
  ]) {
    const url = new URL(
      await resources
        .getByRole('link', { name, exact: true })
        .getAttribute('href'),
    );
    assert.ok(url.pathname.endsWith(path));
    assert.ok(url.pathname.includes(`/blob/${revision}/`));
    if (name === 'Storybook setup')
      assert.equal(url.hash, '#storybook-reference');
  }
  for (const theme of ['Light', 'Dark']) {
    await page.getByRole('button', { name: 'Toggle theme' }).click();
    await page.getByRole('menuitem', { name: theme, exact: true }).click();
    await page.locator(`html.${theme.toLowerCase()}`).waitFor();
    for (const width of [1440, 1024, 768, 390, 320]) {
      await page.setViewportSize({ width, height: 900 });
      for (const [id] of sections) {
        const fragment = new URL(`/switch/#${id}`, base).href;
        // Start a fresh document: same-document goto/reload can race Next's
        // pending history restoration and reload the previous fragment.
        await page.goto('about:blank');
        await page.goto(fragment);
        await page.reload();
        assert.equal(page.url(), fragment, 'Fresh reload retains the requested fragment');
        await aligned(id, width);
      }
      if (width < 1280) {
        const menu = page.getByRole('navigation', { name: 'Page sections' });
        const summary = menu.locator('summary');
        await summary.focus();
        await page.keyboard.press('Enter');
        await page.keyboard.press('Tab');
        assert.ok(
          await menu
            .getByRole('link', { name: 'Introduction', exact: true })
            .evaluate((el) => el === document.activeElement),
        );
        for (const [id, name] of sections) {
          if (!await menu.locator('details').evaluate(node => node.open)) {
            await summary.focus();
            await page.keyboard.press('Enter');
          }
          const link = menu.getByRole('link', { name, exact: true });
          await link.focus();
          await page.keyboard.press('Enter');
          await link.waitFor({ state: 'hidden' });
          assert.ok(await page.locator(`#${id}`).evaluate(el => el === document.activeElement));
          await aligned(id, width);
        }
        const usage = menu.getByRole('link', { name: 'Usage playground', exact: true });
        await summary.focus();
        await page.keyboard.press('Space');
        await usage.waitFor();
        await page.keyboard.press('Escape');
        await usage.waitFor({ state: 'hidden' });
        assert.ok(
          await summary.evaluate((el) => el === document.activeElement),
        );
      }
      await api.focus();
      const tableScrollBefore = await api.evaluate(node => node.scrollLeft);
      await page.keyboard.press('ArrowRight');
      if (width < 768) {
        await page.waitForFunction(before => document.querySelector('[aria-label="Switch props"]').scrollLeft > before, tableScrollBefore);
      }
      await api.screenshot({ path: `/tmp/yads-switch-reference-${theme.toLowerCase()}-${width}.png` });
      const playground = page.getByRole('region', {
        name: 'Usage playground',
        exact: true,
      });
      await playground
        .getByLabel('Label', { exact: true })
        .fill('LongSettingName'.repeat(30));
      await playground
        .getByLabel('Description', { exact: true })
        .fill('LongDescription'.repeat(30));
      await playground.getByRole('button', { name: 'Expand sample' }).click();
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        `${theme}/${width}: no document overflow`,
      );
      const preview = playground.getByRole('region', {
        name: 'Live preview',
        exact: true,
      });
      assert.ok(
        await preview.evaluate((el) => el.scrollWidth <= el.clientWidth),
        'Long text wraps within preview',
      );
      await page.screenshot({
        path: `/tmp/yads-switch-page-${theme.toLowerCase()}-${width}.png`,
        fullPage: true,
      });
      await playground
        .getByRole('button', { name: 'Reset playground' })
        .click();
      await playground.getByRole('button', { name: 'Collapse sample' }).click();
      await page.evaluate(() => scrollTo(0, 0));
      await page.waitForFunction(
        () =>
          document
            .querySelector(
              'nav[aria-label="On this page"] a[aria-current="location"]',
            )
            ?.getAttribute('href') === '#switch-introduction',
      );
      assert.ok((await preview.getByRole('switch').boundingBox()).y < 900 - 24, 'Opening live switch is visible within the 900px viewport');
      await page.screenshot({
        path: `/tmp/yads-switch-page-opening-${theme.toLowerCase()}-${width}.png`,
      });
    }
    // Exercise real forms together on the integrated narrow page, not isolated fixtures.
    await page.setViewportSize({ width: 390, height: 900 });
    await page.goto(new URL('/switch/', base).href);
    const previewFor = id => page.locator(`#${id}`).getByRole('region', { name: 'Live preview', exact: true });
    const playgroundSwitch = previewFor('switch-playground').getByRole('switch');
    const neighbor = previewFor('switch-controlled').getByRole('switch');
    const neighborInitial = await neighbor.getAttribute('aria-checked');
    await playgroundSwitch.click();
    assert.equal(await neighbor.getAttribute('aria-checked'), neighborInitial, 'Playground state is independent of gallery state');
    await assertSwitchSubmission(page, previewFor('switch-submission'));
    await assertSwitchRequired(page, previewFor('switch-required'));
    await assertSwitchReset(page, previewFor('switch-reset-uncontrolled'));
    await assertSwitchReset(page, previewFor('switch-reset-controlled'), true);
    await assertSwitchExternal(page, previewFor('switch-external-form'));
    assert.equal(await playgroundSwitch.getAttribute('aria-checked'), 'true', 'Native form resets do not reset unrelated controlled playground state');
    const ids = await page.locator('[id]').evaluateAll(nodes => nodes.map(node => node.id));
    assert.equal(new Set(ids).size, ids.length, 'All integrated examples have unique IDs');
    assert.deepEqual(await page.locator('[aria-describedby], label[for], [form]').evaluateAll(nodes => nodes.flatMap(node => {
      const references = (node.getAttribute('aria-describedby') || node.getAttribute('for') || node.getAttribute('form') || '').split(/\s+/).filter(Boolean);
      return references.filter(id => !document.getElementById(id));
    })), [], 'All labels, descriptions and external form references resolve');
    await page.setViewportSize({ width: 1440, height: 900 });
  }
  assert.deepEqual(errors, []);
  console.log(
    'Passed: every Switch heading/TOC target, passive active tracking, back/forward history, fresh fragments, all mobile keyboard destinations/Escape/focus, pinned resources, complete API/defaults/limits, contained text/source/table and integrated form/state/ID isolation in both themes at 1440/1024/768/390/320.',
  );
} finally {
  await browser.close();
}
