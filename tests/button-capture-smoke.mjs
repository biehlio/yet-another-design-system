import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { chromium } from 'playwright-core';
import { serveInputArtifact } from './helpers/input-static-server.mjs';
import { setChromeTextSettings } from './helpers/button-layout.mjs';
import { recordButtonFocusEnvironment } from './helpers/button-focus.mjs';
import { inspectContrastNode } from './helpers/button-contrast.mjs';

const output = process.argv[2];
assert.ok(output, 'Pass an evidence output directory');
await mkdir(output, { recursive: true });
const profile = await mkdtemp(join(tmpdir(), 'yads-button-capture-'));
const site = await serveInputArtifact('out');
let context;
try {
  context = await chromium.launchPersistentContext(profile, { channel: 'chrome', viewport: null,
    reducedMotion: 'reduce', args: ['--window-size=1280,1000'] });
  const settings = context.pages()[0]; await settings.goto('chrome://settings/appearance');
  const page = await context.newPage();
  for (const testCase of [{ name: 'zoom-200', zoom: 2, font: 16 }, { name: 'zoom-400', zoom: 4, font: 16 }, { name: 'viewport-320', zoom: 1, font: 16, width: 320 }]) {
    const directory = join(output, testCase.name); await mkdir(directory, { recursive: true });
    const preferences = await setChromeTextSettings(settings, testCase);
    if (testCase.width) await page.setViewportSize({ width: testCase.width, height: 1000 });
    await page.goto(`${site.url}/button/`);
    await page.getByRole('button', { name: 'Toggle theme', exact: true }).click();
    await page.getByRole('menuitem', { name: 'Light', exact: true }).click();
    await page.getByRole('menu').waitFor({ state: 'hidden' });
    await page.evaluate(() => document.fonts.ready);
    await recordButtonFocusEnvironment(page, settings, testCase, directory, 'Light', preferences);
    const button = page.locator('#button-variants').getByRole('button', { name: 'Default', exact: true });
    await page.mouse.move(0, 0);
    const result = await inspectContrastNode(page, button, directory, 'default-button');
    assert.equal(result.raster.scale, testCase.zoom, 'Known CSS-to-raster mapping, independent of native surface width');
    const capture = JSON.parse(await readFile(join(directory, 'default-button.png.capture.json'), 'utf8'));
    const image = (await readFile(join(directory, 'default-button.png'))).toString('base64');
    const fill = await page.evaluate(async ({ image, box, scale }) => {
      const bitmap = await createImageBitmap(await (await fetch(`data:image/png;base64,${image}`)).blob());
      const canvas = document.createElement('canvas'); canvas.width = bitmap.width; canvas.height = bitmap.height;
      const context = canvas.getContext('2d'); context.drawImage(bitmap, 0, 0);
      const x = Math.round((box.left + 4) * scale), y = Math.round((box.top + 4) * scale);
      const pixel = Array.from(context.getImageData(x, y, 1, 1).data); bitmap.close();
      return { x, y, pixel };
    }, { image, box: result.box, scale: capture.raster.scale });
    await writeFile(join(directory, 'mapping.json'), JSON.stringify({ testCase, capture, fill, glyph: result.raster }, null, 2) + '\n');
    assert.deepEqual(fill.pixel, [18, 18, 18, 255], 'Known-position Default button fill must land on its actual light-theme ink pixels');
    console.log(`${testCase.name}: explicit bounds, actual zoom, independently positioned fill and glyph pixels agree`);
  }
} finally { await context?.close(); await rm(profile, { recursive: true, force: true }); await site.close(); }
