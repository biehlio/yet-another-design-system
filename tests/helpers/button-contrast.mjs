import assert from 'node:assert/strict';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { captureButtonLayout } from './button-layout.mjs';

export function contrastRatio(a, b) {
  const luminance = rgb => rgb.slice(0, 3).map(value => value / 255)
    .map(value => value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4)
    .reduce((sum, value, index) => sum + value * [.2126, .7152, .0722][index], 0);
  const values = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (values[0] + .05) / (values[1] + .05);
}

// Computed colors are resolved by Chrome's canvas, including color-mix. Refuse
// unsupported paint effects instead of turning an unknown background into a pass.
export async function renderedColors(locator) {
  return locator.evaluate(element => {
    const canvas = document.createElement('canvas'); canvas.width = canvas.height = 1;
    const context = canvas.getContext('2d', { willReadFrequently: true });
    const rgba = color => {
      context.clearRect(0, 0, 1, 1); context.fillStyle = color; context.fillRect(0, 0, 1, 1);
      return Array.from(context.getImageData(0, 0, 1, 1).data);
    };
    const layers = [];
    for (let node = element; node; node = node.parentElement) {
      const style = getComputedStyle(node);
      if (style.backgroundImage !== 'none' || style.opacity !== '1' || style.filter !== 'none' || style.mixBlendMode !== 'normal')
        throw new Error(`Unsupported background paint: ${node.tagName} ${style.cssText}`);
      layers.unshift({ tag: node.tagName, background: style.backgroundColor });
    }
    context.fillStyle = '#fff'; context.fillRect(0, 0, 1, 1);
    for (const layer of layers) { context.fillStyle = layer.background; context.fillRect(0, 0, 1, 1); }
    const background = Array.from(context.getImageData(0, 0, 1, 1).data);
    const style = getComputedStyle(element);
    const foreground = rgba(style.color);
    const outline = rgba(style.outlineColor);
    const border = rgba(style.borderTopColor);
    const parentLayers = layers.slice(0, -1);
    context.fillStyle = '#fff'; context.fillRect(0, 0, 1, 1);
    for (const layer of parentLayers) { context.fillStyle = layer.background; context.fillRect(0, 0, 1, 1); }
    return { text: element.textContent, foreground, background, outline, border, layers,
      outside: Array.from(context.getImageData(0, 0, 1, 1).data),
      fontSize: parseFloat(style.fontSize), fontWeight: Number(style.fontWeight),
      outlineWidth: style.outlineWidth, outlineOffset: style.outlineOffset,
      focusVisible: element.matches(':focus-visible'), box: element.getBoundingClientRect().toJSON() };
  });
}

async function confirmPaintedContent(page, path, locator, colors) {
  const image = (await readFile(path)).toString('base64');
  const capture = JSON.parse(await readFile(`${path}.capture.json`, 'utf8'));
  const fragment = await locator.evaluate(element => {
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    let text; while (walker.nextNode()) if (walker.currentNode.textContent.trim()) { text = walker.currentNode; break; }
    if (!text) return element.querySelector('svg').getBoundingClientRect().toJSON();
    const range = document.createRange(); range.setStart(text, 0); range.setEnd(text, Math.min(6, text.length));
    return range.getBoundingClientRect().toJSON();
  });
  const raster = await page.evaluate(async ({ image, fragment, colors, capture }) => {
    const bitmap = await createImageBitmap(await (await fetch(`data:image/png;base64,${image}`)).blob());
    const canvas = document.createElement('canvas'); canvas.width = bitmap.width; canvas.height = bitmap.height;
    const context = canvas.getContext('2d'); context.drawImage(bitmap, 0, 0);
    const data = context.getImageData(0, 0, bitmap.width, bitmap.height).data;
    const difference = (pixel, color) => Math.max(...pixel.slice(0, 3).map((value, index) => Math.abs(value - color[index])));
    let foregroundDifference = 255, backgroundDifference = 255, foregroundPixel, backgroundPixel;
    const scale = capture.raster.scale;
    if (bitmap.width !== Math.round(capture.cssBounds.width * scale) || bitmap.height !== Math.round(capture.cssBounds.height * scale))
      throw new Error('Raster dimensions do not match the independently recorded CSS bounds/device scale');
    for (let y = Math.max(0, Math.ceil(fragment.top * scale)); y < Math.min(bitmap.height, Math.floor(fragment.bottom * scale)); y++)
      for (let x = Math.max(0, Math.ceil(fragment.left * scale)); x < Math.min(bitmap.width, Math.floor(fragment.right * scale)); x++) {
        const pixel = Array.from(data.slice((y * bitmap.width + x) * 4, (y * bitmap.width + x) * 4 + 4));
        const fg = difference(pixel, colors.foreground), bg = difference(pixel, colors.background);
        if (fg < foregroundDifference) { foregroundDifference = fg; foregroundPixel = { x, y, pixel }; }
        if (bg < backgroundDifference) { backgroundDifference = bg; backgroundPixel = { x, y, pixel }; }
      }
    const outlineSamples = [];
    if (colors.focusVisible && parseFloat(colors.outlineWidth) > 0) {
      const distance = parseFloat(colors.outlineOffset) + parseFloat(colors.outlineWidth) / 2;
      for (const fraction of [.2, .5, .8]) {
        const x = Math.round((colors.box.left + colors.box.width * fraction) * scale);
        const y = Math.round((colors.box.top - distance) * scale);
        if (x >= 0 && y >= 0 && x < bitmap.width && y < bitmap.height) {
          const pixel = Array.from(data.slice((y * bitmap.width + x) * 4, (y * bitmap.width + x) * 4 + 4));
          outlineSamples.push({ x, y, pixel, difference: difference(pixel, colors.outline) });
        }
      }
    }
    bitmap.close();
    return { scale, fragment, foregroundDifference, backgroundDifference, foregroundPixel, backgroundPixel, outlineSamples };
  }, { image, fragment, colors, capture });
  assert.ok(raster.backgroundDifference <= 1, `Screenshot corroborates actual background: ${JSON.stringify(raster)}`);
  assert.ok(raster.foregroundDifference <= 20, `Screenshot contains the measured text ink (allow antialiasing): ${JSON.stringify(raster)}`);
  if (colors.focusVisible && parseFloat(colors.outlineWidth) > 0)
    assert.ok(raster.outlineSamples.some(sample => sample.difference <= 1), `Focus outline is actually painted, not just computed: ${JSON.stringify(raster.outlineSamples)}`);
  return raster;
}

export async function inspectContrastNode(page, locator, directory, name) {
  await mkdir(directory, { recursive: true });
  // Bring the first text fragment into the local table scroller and below the
  // sticky chrome. We move scroll positions only, never content/styles.
  await locator.evaluate(element => {
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    let text; while (walker.nextNode()) if (walker.currentNode.textContent.trim()) { text = walker.currentNode; break; }
    if (!text) throw new Error('No rendered text');
    const range = document.createRange(); range.setStart(text, 0); range.setEnd(text, Math.min(6, text.length));
    const region = element.closest('[role="region"][tabindex="0"]');
    if (region) {
      const rect = range.getBoundingClientRect(), box = region.getBoundingClientRect();
      region.scrollLeft += rect.left - box.left - 16;
    }
    window.scrollBy(0, range.getBoundingClientRect().top - 200);
  });
  const result = await renderedColors(locator);
  result.ratio = contrastRatio(result.foreground, result.background);
  result.required = result.fontSize >= 24 || (result.fontSize >= 18.6667 && result.fontWeight >= 700) ? 3 : 4.5;
  result.fragment = await locator.evaluate(element => {
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    let text; while (walker.nextNode()) if (walker.currentNode.textContent.trim()) { text = walker.currentNode; break; }
    const range = document.createRange(); range.setStart(text, 0); range.setEnd(text, Math.min(6, text.length));
    const box = range.getBoundingClientRect();
    const x = box.left + box.width / 2, y = box.top + box.height / 2;
    const top = document.elementFromPoint(x, y);
    return { box: box.toJSON(), visible: !!top && (element === top || element.contains(top)), top: top?.outerHTML.slice(0, 300), scrollY };
  });
  const screenshot = join(directory, `${name}.png`);
  await captureButtonLayout(page, screenshot);
  result.screenshot = `${name}.png`;
  result.raster = await confirmPaintedContent(page, screenshot, locator, result);
  await writeFile(join(directory, `${name}.json`), JSON.stringify(result, null, 2) + '\n');
  assert.ok(result.fragment.visible, `${name}: scroll/inspect the actual text, not an offscreen computed color`);
  assert.equal(result.foreground[3], 255, 'Opaque text measurement');
  assert.ok(result.ratio >= result.required, `${name}: ${result.ratio} must meet ${result.required}:1`);
  return result;
}

export async function inspectButtonVariants(page, buttons, directory, iconButton) {
  await mkdir(directory, { recursive: true });
  const results = [];
  for (const variant of ['default', 'secondary', 'outline', 'ghost', 'link', 'destructive']) {
    const button = buttons(variant);
    await button.scrollIntoViewIfNeeded();
    for (const state of ['normal', 'hover', 'focus']) {
      await page.mouse.move(0, 0);
      if (state === 'hover') await button.hover();
      if (state === 'focus') { await button.focus(); await page.keyboard.press('Shift'); }
      const result = await renderedColors(button);
      result.variant = variant; result.state = state;
      result.textRatio = contrastRatio(result.foreground, result.background);
      result.focusRatio = contrastRatio(result.outline, result.outside);
      result.boundaryRatio = contrastRatio(variant === 'outline' ? result.border : result.background, result.outside);
      const screenshot = join(directory, `${variant}-${state}.png`);
      await captureButtonLayout(page, screenshot);
      result.raster = await confirmPaintedContent(page, screenshot, button, result);
      results.push(result);
      await writeFile(join(directory, 'variants.json'), JSON.stringify(results, null, 2) + '\n');
      assert.ok(result.textRatio >= 4.5, `${variant}/${state}: normal-sized text ${result.textRatio}:1`);
      if (state === 'focus') {
        assert.ok(result.focusVisible && parseFloat(result.outlineWidth) > 0);
        assert.ok(result.focusRatio >= 3, `${variant}: focus contrast ${result.focusRatio}:1`);
      }
      // Text labels identify these actions without requiring a contrasting fill
      // or border. The outline variant's explicit boundary is measured separately.
    }
    await button.evaluate(element => element.blur());
  }
  await iconButton.scrollIntoViewIfNeeded();
  const icon = await renderedColors(iconButton);
  icon.ratio = contrastRatio(icon.foreground, icon.background);
  const screenshot = join(directory, 'icon.png');
  await captureButtonLayout(page, screenshot);
  icon.raster = await confirmPaintedContent(page, screenshot, iconButton, icon);
  await writeFile(join(directory, 'icon.json'), JSON.stringify(icon, null, 2) + '\n');
  assert.ok(icon.ratio >= 3, `Action icon contrast ${icon.ratio}:1`);
  console.log(`Measured ${results.length} variant/state text and focus colors, plus an action icon`);
  return results;
}
