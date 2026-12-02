import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const base = process.argv[2];
if (!base) throw new Error('Pass the built Storybook base URL');
const index = await (await fetch(new URL('/index.json', base))).json();
const required = {
  'components-button': ['primary', 'secondary', 'outline', 'ghost', 'link', 'destructive', 'small', 'large', 'icon', 'disabled', 'keyboard-focus', 'variants-and-sizes', 'dark', 'playground', 'loading', 'disabled-loading', 'loading-action'],
  'components-card': ['composed', 'header-and-content', 'content-only', 'dark'],
  'components-switch': ['off', 'on', 'disabled-off', 'disabled-on', 'keyboard-focus', 'uncontrolled', 'dark'],
  'documentation-switch-playground': ['default', 'dark'],
  'examples-notification-card': ['default', 'dark', 'interaction', 'keyboard'],
};
const ids = Object.entries(required).flatMap(([group, stories]) => stories.map(story => `${group}--${story}`));
for (const id of ids) assert.ok(index.entries[id], `Missing story ${id}`);

const browser = await chromium.launch({ channel: 'chrome' });
try {
  const page = await browser.newPage({ reducedMotion: 'reduce', viewport: { width: 1280, height: 900 } });
  // Browsers request this implicitly for bare iframe URLs; Storybook's actual
  // favicon is declared in the manager, not the preview document.
  await page.route('**/favicon.ico', route => route.fulfill({ status: 204 }));
  let errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  async function open(id, theme, args) {
    errors = [];
    const url = new URL('/iframe.html', base);
    url.searchParams.set('id', id);
    url.searchParams.set('viewMode', 'story');
    url.searchParams.set('globals', `theme:${theme}`);
    if (args) url.searchParams.set('args', args);
    await page.goto(url.href);
    // Pinned Storybook 11 exposes this phase after loaders AND play functions.
    // Waiting only for visible markup would miss asynchronous assertion failures.
    await page.waitForFunction(() => ['finished', 'errored'].includes(window.__STORYBOOK_PREVIEW__?.currentRender?.phase));
    assert.deepEqual(errors, [], `${id}, ${theme}: render/play errors`);
    assert.equal(await page.evaluate(() => window.__STORYBOOK_PREVIEW__.currentRender.phase), 'finished');
    const effective = id.endsWith('--dark') ? 'dark' : theme;
    assert.equal(await page.locator('[data-story-theme]').getAttribute('data-story-theme'), effective);
    assert.equal(await page.locator('[data-story-theme]').evaluate(el => getComputedStyle(el).color), effective === 'dark' ? 'rgb(238, 238, 226)' : 'rgb(18, 18, 18)', 'Preview labels must remain readable in each theme');
    return effective;
  }
  for (const theme of ['light', 'dark']) {
    for (const id of ids) {
      const effective = await open(id, theme);
      if (id === 'components-button--primary') {
        const button = page.getByRole('button', { name: 'Primary button' });
        assert.equal(await button.evaluate(el => getComputedStyle(el).backgroundColor), effective === 'dark' ? 'rgb(255, 233, 122)' : 'rgb(18, 18, 18)');
      }
      if (id === 'components-button--variants-and-sizes' || id === 'components-button--dark') assert.equal(await page.getByRole('button').count(), 24);
      if (id === 'components-button--disabled') assert.ok(await page.getByRole('button').isDisabled());
      if (id === 'components-button--keyboard-focus') {
        const button = page.getByRole('button');
        assert.ok(await button.evaluate(el => el.matches(':focus-visible')));
        assert.equal(await button.evaluate(el => getComputedStyle(el).outlineWidth), '2px');
      }
      if (id.startsWith('components-card--')) {
        const card = page.locator('[data-story-theme] > div > div');
        assert.equal(await card.evaluate(el => getComputedStyle(el).backgroundColor), effective === 'dark' ? 'rgb(32, 34, 29)' : 'rgb(247, 247, 239)');
        assert.equal(await page.getByRole('button').count(), 0, 'Card has no invented interactive states');
      }
      if (id === 'components-switch--off') {
        const toggle = page.getByRole('switch', { name: 'Push notifications' });
        assert.equal(await toggle.getAttribute('aria-checked'), 'false');
        await page.getByText('Push notifications', { exact: true }).click();
        await page.getByRole('status').filter({ hasText: /^On$/ }).waitFor();
        assert.equal(await toggle.getAttribute('aria-checked'), 'true');
        await page.keyboard.press('Space');
        await page.getByRole('status').filter({ hasText: /^Off$/ }).waitFor();
        assert.equal(await toggle.getAttribute('aria-checked'), 'false');
      }
      if (id === 'components-switch--on' || id === 'components-switch--dark' || id === 'components-switch--uncontrolled') assert.equal(await page.getByRole('switch').getAttribute('aria-checked'), 'true');
      if (id.includes('components-switch--disabled')) assert.ok(await page.getByRole('switch').isDisabled());
      if (id.startsWith('examples-notification-card--')) {
        await page.getByText('You have 3 unread messages.', { exact: true }).waitFor();
        assert.equal(await page.getByRole('switch').getAttribute('aria-checked'), 'false');
        assert.equal(await page.locator('[data-notification-demo]').evaluate(el => getComputedStyle(el).backgroundColor), effective === 'dark' ? 'rgb(32, 34, 29)' : 'rgb(247, 247, 239)');
      }
    }
    // Args are what the Controls panel sends to the preview. Verify real props,
    // rather than just the existence of a controls table in generated docs.
    await open('components-button--primary', theme, 'variant:outline;size:lg');
    const button = page.getByRole('button', { name: 'Primary button' });
    assert.equal(await button.evaluate(el => el.getBoundingClientRect().height), 44);
    assert.equal(await button.evaluate(el => getComputedStyle(el).borderTopColor), 'rgb(114, 122, 96)');
    await open('components-switch--off', theme, 'checked:true;disabled:true');
    assert.equal(await page.getByRole('switch').getAttribute('aria-checked'), 'true');
    assert.ok(await page.getByRole('switch').isDisabled());
    for (const id of ['components-button--variants-and-sizes', 'components-card--composed', 'components-switch--on', 'documentation-switch-playground--default', 'examples-notification-card--default']) {
      await open(id, theme);
      for (const width of [1280, 390]) {
        await page.setViewportSize({ width, height: 900 });
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${id} overflow at ${width}`);
        const fullPage = await page.evaluate(() => document.documentElement.scrollHeight > innerHeight);
        await page.screenshot({ path: `/tmp/yads-storybook-${id}-${theme}-${width}.png`, fullPage });
      }
      await page.setViewportSize({ width: 1280, height: 900 });
    }
  }
  // Exercise the actual manager toolbar, not only its globals URL equivalent.
  errors = [];
  await page.goto(new URL('/?path=/story/components-button--primary', base).href);
  await page.getByRole('button', { name: 'Component color mode Light', exact: true }).click();
  await page.getByRole('option', { name: 'Dark', exact: true }).click();
  await page.frameLocator('#storybook-preview-iframe').locator('[data-story-theme="dark"]').waitFor();
  await page.getByRole('button', { name: 'Component color mode Dark', exact: true }).click();
  await page.getByRole('option', { name: 'Light', exact: true }).click();
  await page.frameLocator('#storybook-preview-iframe').locator('[data-story-theme="light"]').waitFor();
  assert.deepEqual(errors, [], 'Manager toolbar errors');
  for (const group of Object.keys(required)) {
    errors = [];
    const url = new URL('/iframe.html', base);
    url.searchParams.set('id', `${group}--docs`);
    url.searchParams.set('viewMode', 'docs');
    url.searchParams.set('globals', 'theme:light');
    await page.goto(url.href);
    const light = page.locator('[data-story-theme="light"]').first();
    const dark = page.locator('[data-story-theme="dark"]').first();
    await light.waitFor();
    await dark.waitFor();
    if (group === 'components-button') {
      assert.equal(await light.getByRole('button').first().evaluate(el => getComputedStyle(el).backgroundColor), 'rgb(18, 18, 18)');
      assert.equal(await dark.getByRole('button').first().evaluate(el => getComputedStyle(el).backgroundColor), 'rgb(255, 233, 122)');
    }
    if (group === 'examples-notification-card') {
      const toggles = page.locator('[data-notification-demo] button[role="switch"]');
      const ids = await toggles.evaluateAll(nodes => nodes.map(node => node.id));
      assert.ok(ids.length > 1, 'Docs render multiple instances of the demo');
      assert.equal(new Set(ids).size, ids.length, 'Each demo has unique label IDs');
      const first = toggles.first();
      const label = page.locator('[data-notification-demo]').first().getByText('Push notifications', { exact: true });
      await label.click();
      assert.equal(await first.getAttribute('aria-checked'), 'true');
      assert.equal(await toggles.nth(1).getAttribute('aria-checked'), 'false', 'A label cannot toggle a neighboring demo');
    }
    assert.deepEqual(errors, [], `${group} autodocs errors`);
  }
  console.log(`Passed: ${ids.length} stories in both themes, play functions, props/controls, theme toolbar, autodocs isolation and desktop/mobile previews.`);
} finally {
  await browser.close();
}
