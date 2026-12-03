import { choosePlaygroundOption } from './helpers/playground-choice.mjs';
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const base = process.argv[2];
if (!base) throw new Error('Pass the demo base URL');
const luminance = color => {
  const channels = color.match(/[\d.]+/g).slice(0, 3).map(Number).map(value => {
    const s = value / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  });
  return channels[0] * .2126 + channels[1] * .7152 + channels[2] * .0722;
};
const contrast = (a, b) => (Math.max(luminance(a), luminance(b)) + .05) / (Math.min(luminance(a), luminance(b)) + .05);
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  await page.addInitScript(() => localStorage.setItem('theme', 'dark'));
  await page.goto(new URL('/colors/', base).href);
  await page.locator('html.dark').waitFor();
  const tokens = await page.evaluate(() => {
    const sample = document.createElement('div');
    document.body.append(sample);
    const colors = {};
    for (const token of ['background', 'foreground', 'card', 'card-foreground', 'popover', 'popover-foreground', 'primary', 'primary-foreground', 'secondary', 'secondary-foreground', 'muted', 'muted-foreground', 'accent', 'accent-foreground', 'destructive', 'destructive-foreground', 'border', 'input', 'ring']) {
      sample.style.color = `hsl(var(--${token}))`;
      colors[token] = getComputedStyle(sample).color;
    }
    sample.remove();
    return colors;
  });
  for (const surface of ['background', 'card', 'popover', 'secondary', 'muted', 'accent']) {
    const text = tokens[`${surface}-foreground`] ?? tokens.foreground;
    assert.ok(contrast(text, tokens[surface]) >= 4.5, `${surface} text contrast`);
    assert.ok(contrast(tokens['muted-foreground'], tokens[surface]) >= 4.5, `${surface} supporting text contrast`);
    assert.ok(contrast(tokens.ring, tokens[surface]) >= 3, `${surface} focus contrast`);
  }
  for (const action of ['primary', 'destructive']) {
    assert.ok(contrast(tokens[`${action}-foreground`], tokens[action]) >= 4.5, `${action} text contrast`);
  }
  assert.ok(luminance(tokens.background) < luminance(tokens.card));
  assert.ok(luminance(tokens.card) < luminance(tokens.popover));
  assert.ok(contrast(tokens.input, tokens.card) >= 3, 'Control edge contrast');

  await page.goto(new URL('/button/', base).href);
  const playground = page.getByRole('region', { name: 'Usage playground' });
  const button = playground.getByRole('region', { name: 'Live preview' }).getByRole('button', { name: 'Add item', exact: true });
  for (const [variant, token] of [['default', 'primary'], ['secondary', 'secondary'], ['outline', 'card'], ['destructive', 'destructive']]) {
    await choosePlaygroundOption(playground, 'Variant', variant);
    const colors = await button.evaluate(el => ({ background: getComputedStyle(el).backgroundColor, text: getComputedStyle(el).color, edge: getComputedStyle(el).borderTopColor }));
    assert.equal(colors.background, tokens[token], `${variant} matches global palette`);
    assert.ok(contrast(colors.text, colors.background) >= 4.5, `${variant} text contrast`);
    if (variant === 'outline') assert.equal(colors.edge, tokens.input);
    await button.focus();
    assert.equal(await button.evaluate(el => getComputedStyle(el).outlineColor), tokens.ring);
  }
  await page.goto(new URL('/card/', base).href);
  assert.equal(await page.locator('[data-card-preview]').evaluate(el => getComputedStyle(el).backgroundColor), tokens.card);
  await page.goto(new URL('/switch/', base).href);
  const toggle = page.getByRole('region', { name: 'Usage playground', exact: true }).getByRole('region', { name: 'Live preview', exact: true }).getByRole('switch', { name: 'Push notifications' });
  for (const checked of [false, true]) {
    if (checked) await toggle.click();
    const colors = await toggle.evaluate(el => ({
      track: getComputedStyle(el).backgroundColor,
      thumb: getComputedStyle(el.firstElementChild).backgroundColor,
    }));
    assert.equal(colors.track, checked ? tokens.primary : tokens.input);
    assert.ok(contrast(colors.track, colors.thumb) >= 3, 'Thumb contrast in both states');
  }
  for (const route of ['colors', 'button', 'card', 'switch']) {
    await page.goto(new URL(`/${route}/`, base).href);
    for (const width of [1440, 1024, 768, 390]) {
      await page.setViewportSize({ width, height: 900 });
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${route} overflow at ${width}`);
      if (width === 1440 || width === 390) await page.screenshot({ path: `/tmp/yads-dark-theme-${route}-${width}.png`, fullPage: true });
    }
  }
  await page.goto(new URL('/colors/', base).href);
  await page.getByRole('button', { name: 'Toggle theme' }).click();
  await page.getByRole('menuitem', { name: 'Light', exact: true }).click();
  await page.locator('html.light').waitFor();
  assert.equal(await page.locator('body').evaluate(el => getComputedStyle(el).backgroundColor), 'rgb(238, 238, 226)');
  await page.screenshot({ path: '/tmp/yads-dark-theme-light-390.png', fullPage: true });
  console.log('Passed: dark semantic contrast, raised surfaces, scoped cards and switches, light canvas, four routes at four widths.');
} finally {
  await browser.close();
}
