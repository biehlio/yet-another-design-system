import { choosePlaygroundOption } from './helpers/playground-choice.mjs';
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const base = process.argv[2];
if (!base) throw new Error('Pass the demo base URL');
const luminance = color => {
  const values = color.match(/[\d.]+/g).slice(0, 3).map(Number).map(value => {
    const s = value / 255;
    return s <= .04045 ? s / 12.92 : ((s + .055) / 1.055) ** 2.4;
  });
  return values[0] * .2126 + values[1] * .7152 + values[2] * .0722;
};
const ratio = (a, b) => (Math.max(luminance(a), luminance(b)) + .05) / (Math.min(luminance(a), luminance(b)) + .05);
const failures = [];
const check = (condition, message) => { if (!condition) failures.push(message); };
const contrast = (a, b, minimum, label) => {
  const value = ratio(a, b);
  check(value >= minimum, `${label}: ${value.toFixed(2)}:1, requires ${minimum}:1`);
};
const browser = await chromium.launch({ channel: 'chrome' });
try {
  const page = await browser.newPage({ reducedMotion: 'reduce' });
  await page.addInitScript(() => localStorage.setItem('theme', 'light'));
  await page.goto(new URL('/colors/', base).href);
  await page.locator('html.light').waitFor();
  const tokens = await page.evaluate(() => {
    const sample = document.createElement('div');
    document.body.append(sample);
    const values = {};
    const style = getComputedStyle(document.documentElement);
    for (const name of ['background', 'foreground', 'card', 'card-foreground', 'popover', 'popover-foreground', 'primary', 'primary-foreground', 'secondary', 'secondary-foreground', 'muted', 'muted-foreground', 'accent', 'accent-foreground', 'destructive', 'destructive-foreground', 'border', 'input', 'ring']) {
      const value = `hsl(${style.getPropertyValue(`--${name}`)})`;
      sample.style.color = '';
      sample.style.color = value;
      values[name] = { color: getComputedStyle(sample).color, valid: CSS.supports('color', value) };
    }
    sample.remove();
    return values;
  });
  for (const [name, value] of Object.entries(tokens)) check(value.valid, `${name}: invalid CSS color`);
  const colors = Object.fromEntries(Object.entries(tokens).map(([name, value]) => [name, value.color]));
  for (const surface of ['background', 'card', 'popover', 'secondary', 'muted', 'accent']) {
    contrast(colors[`${surface}-foreground`] ?? colors.foreground, colors[surface], 4.5, `${surface} text`);
    contrast(colors['muted-foreground'], colors[surface], 4.5, `${surface} supporting text`);
    contrast(colors.ring, colors[surface], 3, `${surface} focus ring`);
  }
  for (const action of ['primary', 'destructive']) contrast(colors[`${action}-foreground`], colors[action], 4.5, `${action} text`);
  check(luminance(colors.background) < luminance(colors.card), 'Card must be lighter than canvas');
  check(luminance(colors.card) < luminance(colors.popover), 'Popover must be lighter than card');
  contrast(colors.input, colors.card, 3, 'Input edge');

  await page.goto(new URL('/card/', base).href);
  const card = page.locator('[data-card-preview]');
  const cardColors = await card.evaluate(el => ({ background: getComputedStyle(el).backgroundColor, text: getComputedStyle(el).color, muted: getComputedStyle(el.querySelector('p')).color }));
  check(cardColors.background === colors.card, 'Standalone card surface matches token');
  check(cardColors.text === colors['card-foreground'], 'Standalone card text matches token');
  check(cardColors.muted === colors['muted-foreground'], 'Standalone card supporting text matches token');
  contrast(cardColors.muted, cardColors.background, 4.5, 'Card supporting text');

  await page.goto(new URL('/button/', base).href);
  const playground = page.getByRole('region', { name: 'Usage playground' });
  for (const name of ['Variant', 'Size']) {
    const sample = await playground.getByRole('button', { name, exact: true }).evaluate(el => ({ edge: getComputedStyle(el).borderTopColor, background: getComputedStyle(el).backgroundColor }));
    contrast(sample.edge, sample.background, 3, `${name} select boundary`);
  }
  const button = playground.getByRole('region', { name: 'Live preview' }).getByRole('button', { name: 'Add item', exact: true });
  for (const [variant, token] of [['default', 'primary'], ['secondary', 'secondary'], ['outline', 'card'], ['ghost', null], ['link', null], ['destructive', 'destructive']]) {
    await choosePlaygroundOption(playground, 'Variant', variant);
    for (const hover of [false, true]) {
      if (hover) await button.hover();
      else await page.mouse.move(0, 0);
      // Compositing through Canvas handles color-mix() alpha on every host surface.
      const samples = await button.evaluate((el, surfaces) => {
        const style = getComputedStyle(el);
        const canvas = document.createElement('canvas');
        canvas.width = canvas.height = 1;
        const context = canvas.getContext('2d');
        return surfaces.map(surface => {
          context.clearRect(0, 0, 1, 1);
          context.fillStyle = surface;
          context.fillRect(0, 0, 1, 1);
          context.fillStyle = style.backgroundColor;
          context.fillRect(0, 0, 1, 1);
          const [r, g, b] = context.getImageData(0, 0, 1, 1).data;
          return { background: `rgb(${r}, ${g}, ${b})`, text: style.color, edge: style.borderTopColor };
        });
      }, [colors.background, colors.card, colors.popover]);
      for (const sample of samples) contrast(sample.text, sample.background, 4.5, `${variant}${hover ? ' hover' : ''} text`);
      if (!hover && token) check(samples[0].background === colors[token], `${variant} surface matches token`);
      if (!hover && variant === 'outline') check(samples[0].edge === colors.input, 'Outline matches input token');
    }
    await button.focus();
    check(await button.evaluate(el => getComputedStyle(el).outlineColor) === colors.ring, `${variant} focus matches token`);
  }
  await page.goto(new URL('/switch/', base).href);
  const toggle = page.getByRole('region', { name: 'Usage playground', exact: true }).getByRole('region', { name: 'Live preview', exact: true }).getByRole('switch', { name: 'Push notifications' });
  for (const checked of [false, true]) {
    if (checked) await toggle.click();
    const sample = await toggle.evaluate(el => ({ track: getComputedStyle(el).backgroundColor, thumb: getComputedStyle(el.firstElementChild).backgroundColor }));
    check(sample.track === colors[checked ? 'primary' : 'input'], 'Switch track matches token');
    contrast(sample.track, sample.thumb, 3, `Switch ${checked ? 'on' : 'off'} thumb`);
    contrast(sample.track, colors.card, 3, `Switch ${checked ? 'on' : 'off'} boundary`);
  }
  for (const route of ['', 'colors', 'button', 'card', 'switch']) {
    await page.goto(new URL(`/${route}${route ? '/' : ''}`, base).href);
    for (const width of [1440, 1024, 768, 390]) {
      await page.setViewportSize({ width, height: 900 });
      check(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${route || 'home'} overflow at ${width}`);
      if (width === 1440 || width === 390) await page.screenshot({ path: `/tmp/yads-light-theme-${route || 'home'}-${width}.png`, fullPage: true });
    }
  }
  assert.deepEqual(failures, [], 'Light theme audit findings');
  console.log('Passed: light palette validity, contrast, hierarchy, scoped parity, all button variants and hovers, switches, five routes at four widths.');
} finally {
  await browser.close();
}
