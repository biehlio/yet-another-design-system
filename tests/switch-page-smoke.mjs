import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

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
  await page.goBack();
  await aligned('switch-playground', 1440);
  await page.goForward();
  await aligned('switch-installation', 1440);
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
        await page.goto(new URL(`/switch/#${id}`, base).href);
        await page.reload();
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
        const usage = menu.getByRole('link', {
          name: 'Usage playground',
          exact: true,
        });
        await usage.focus();
        await page.keyboard.press('Enter');
        await usage.waitFor({ state: 'hidden' });
        assert.ok(
          await page
            .locator('#switch-playground')
            .evaluate((el) => el === document.activeElement),
        );
        await aligned('switch-playground', width);
        await summary.focus();
        await page.keyboard.press('Space');
        await usage.waitFor();
        await page.keyboard.press('Escape');
        await usage.waitFor({ state: 'hidden' });
        assert.ok(
          await summary.evaluate((el) => el === document.activeElement),
        );
      }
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
      await playground.getByRole('button', { name: 'Expand source' }).click();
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
      await playground.getByRole('button', { name: 'Collapse source' }).click();
      await page.evaluate(() => scrollTo(0, 0));
      await page.waitForFunction(
        () =>
          document
            .querySelector(
              'nav[aria-label="On this page"] a[aria-current="location"]',
            )
            ?.getAttribute('href') === '#switch-introduction',
      );
      await page.screenshot({
        path: `/tmp/yads-switch-page-opening-${theme.toLowerCase()}-${width}.png`,
      });
    }
    await page.setViewportSize({ width: 1440, height: 900 });
  }
  assert.deepEqual(errors, []);
  console.log(
    'Passed: Switch heading/TOC anchors, active tracking, history, fresh fragments, mobile keyboard/Escape/focus, pinned resources and contained long text/source in both themes at 1440/1024/768/390/320.',
  );
} finally {
  await browser.close();
}
