import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

export const buttonLayoutCases = [
  { name: 'normal', zoom: 1, font: 16 },
  { name: 'zoom-200', zoom: 2, font: 16 },
  { name: 'zoom-400', zoom: 4, font: 16 },
  { name: 'text-200', zoom: 1, font: 32 },
  { name: 'spacing', zoom: 1, font: 16, spacing: true },
  { name: 'zoom-400-spacing', zoom: 4, font: 16, spacing: true },
];

// Chrome's own Appearance preferences, in a disposable persistent profile. No
// viewport, device metrics, root-font or page-scale emulation sets browser zoom.
export async function setChromeTextSettings(settings, { zoom, font }) {
  await settings.evaluate(async ({ zoom, font }) => {
    await new Promise(resolve => chrome.settingsPrivate.setDefaultZoom(zoom, resolve));
    await new Promise(resolve => chrome.settingsPrivate.setPref(
      'webkit.webprefs.default_font_size', font, '', resolve));
  }, { zoom, font });
  const actual = await settings.evaluate(async () => ({
    zoom: await new Promise(resolve => chrome.settingsPrivate.getDefaultZoom(resolve)),
    font: (await new Promise(resolve => chrome.settingsPrivate.getPref(
      'webkit.webprefs.default_font_size', resolve))).value,
  }));
  assert.ok(Math.abs(actual.zoom - zoom) < 0.001);
  assert.equal(actual.font, font);
  return actual;
}

export async function applyTextSpacing(page) {
  // These are the four WCAG 1.4.12 changes only; no width/height/overflow fixes.
  await page.addStyleTag({ content: '* { line-height: 1.5 !important; letter-spacing: .12em !important; word-spacing: .16em !important; } p { margin-block-end: 2em !important; }' });
  const spacing = await page.locator('main p').first().evaluate(element => {
    const style = getComputedStyle(element);
    const font = parseFloat(style.fontSize);
    return Object.fromEntries(['lineHeight', 'letterSpacing', 'wordSpacing', 'marginBlockEnd']
      .map(property => [property, parseFloat(style[property]) / font]));
  });
  for (const [property, minimum] of Object.entries({ lineHeight: 1.5, letterSpacing: .12, wordSpacing: .16, marginBlockEnd: 2 }))
    assert.ok(spacing[property] >= minimum - .001, `${property}: ${spacing[property]}`);
  return spacing;
}

// Explicit CSS bounds avoid Chrome occasionally returning its native surface
// instead of an emulated viewport. Browser zoom and device scale are distinct:
// CDP clip coordinates are DIPs (CSS coordinates × browser zoom); the
// device scale is already applied by Chrome, so clip.scale stays one.
export async function captureButtonLayout(page, path) {
  const cdp = await page.context().newCDPSession(page);
  try {
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const metrics = await cdp.send('Page.getLayoutMetrics');
    const viewport = metrics.cssVisualViewport;
    const environment = await page.evaluate(() => ({ innerWidth, innerHeight, devicePixelRatio, scrollX, scrollY, visualViewportScale: visualViewport.scale }));
    assert.equal(viewport.scale, 1, 'Pinch/page-scale capture needs a separate mapping');
    const zoom = viewport.zoom;
    const clip = { x: viewport.pageX * zoom, y: viewport.pageY * zoom,
      width: viewport.clientWidth * zoom, height: viewport.clientHeight * zoom, scale: 1 };
    const shot = await cdp.send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: false, clip });
    const image = Buffer.from(shot.data, 'base64');
    const raster = { width: image.readUInt32BE(16), height: image.readUInt32BE(20), scale: environment.devicePixelRatio };
    await writeFile(path, image);
    const cssBounds = { x: viewport.pageX, y: viewport.pageY, width: viewport.clientWidth, height: viewport.clientHeight };
    const metadata = { metrics, environment, cssBounds, browserZoom: zoom, clip, raster };
    await writeFile(`${path}.capture.json`, JSON.stringify(metadata, null, 2) + '\n');
    assert.equal(raster.width, Math.round(cssBounds.width * raster.scale), 'Capture width must match explicit CSS bounds × device pixel ratio');
    assert.equal(raster.height, Math.round(cssBounds.height * raster.scale), 'Capture height must match explicit CSS bounds × device pixel ratio');
    return metadata;
  } finally { await cdp.detach(); }
}

export async function assertReadableButtonLabels(scope) {
  const clipped = await scope.locator('button, a').evaluateAll(elements => elements.flatMap(element => {
    const box = element.getBoundingClientRect();
    if (!box.width || !box.height || getComputedStyle(element).color === 'rgba(0, 0, 0, 0)') return [];
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    const failures = [];
    while (walker.nextNode()) {
      const node = walker.currentNode;
      const parent = node.parentElement;
      if (!node.textContent.trim() || parent.closest('[aria-hidden="true"]')) continue;
      const style = getComputedStyle(parent);
      const parentBox = parent.getBoundingClientRect();
      if (style.visibility === 'hidden' || style.display === 'none' || parentBox.width <= 1 || parentBox.height <= 1) continue;
      const range = document.createRange(); range.selectNodeContents(node);
      for (const text of range.getClientRects()) {
        if (text.width && (text.left < box.left - 1 || text.right > box.right + 1 || text.top < box.top - 1 || text.bottom > box.bottom + 1))
          failures.push({ label: node.textContent.trim(), text: text.toJSON(), control: box.toJSON() });
      }
    }
    return failures;
  }));
  assert.deepEqual(clipped, [], 'Visible control labels fit their controls (not just document scroll width)');
}

export async function recordButtonLayout(page, settings, testCase, output, details) {
  await mkdir(output, { recursive: true });
  const preferences = await settings.evaluate(async () => ({
    zoom: await new Promise(resolve => chrome.settingsPrivate.getDefaultZoom(resolve)),
    font: (await new Promise(resolve => chrome.settingsPrivate.getPref('webkit.webprefs.default_font_size', resolve))).value,
  }));
  const metrics = await page.evaluate(() => ({
    outerWidth, innerWidth, innerHeight, dpr: devicePixelRatio,
    visualViewportScale: visualViewport.scale,
    rootFont: getComputedStyle(document.documentElement).fontSize,
    buttonFont: getComputedStyle(document.querySelector('main button')).fontSize,
    scrollWidth: document.documentElement.scrollWidth,
  }));
  assert.equal(metrics.outerWidth, 1280);
  assert.equal(metrics.innerWidth, 1280 / testCase.zoom);
  assert.equal(metrics.dpr, testCase.zoom);
  assert.equal(metrics.visualViewportScale, 1);
  assert.equal(metrics.rootFont, `${testCase.font}px`);
  assert.equal(metrics.buttonFont, testCase.font === 32 ? '28px' : '14px');
  assert.ok(metrics.scrollWidth <= metrics.innerWidth + 1, 'No page-level horizontal scrolling');
  const result = { chrome: page.context().browser().version(), testCase, preferences, metrics, ...details };
  await writeFile(join(output, 'result.json'), JSON.stringify(result, null, 2) + '\n');
  console.log(JSON.stringify(result));
}

export async function verifyInstalledButtonLayouts(page, settings, output) {
  const consumerUrl = page.url().split('#')[0];
  await mkdir(output, { recursive: true });
  for (const testCase of buttonLayoutCases) {
    await setChromeTextSettings(settings, testCase);
    await captureButtonLayout(settings, join(output, `settings-${testCase.name}.png`));
    for (const theme of ['light', 'dark']) {
      const directory = join(output, `${theme}-${testCase.name}`);
      await mkdir(directory, { recursive: true });
      try {
        await page.goto(consumerUrl);
        await page.evaluate(theme => { document.documentElement.className = theme; }, theme);
        await page.evaluate(() => document.fonts.ready);
        const spacing = testCase.spacing ? await applyTextSpacing(page) : null;
        const main = page.getByRole('main');
        await assertReadableButtonLabels(main);
        const matrix = page.getByRole('region', { name: 'Variant and size matrix', exact: true });
        assert.equal(await matrix.getByRole('button').count(), 24);
        assert.equal(await matrix.locator('svg[aria-hidden="true"]').count(), 6);
        for (const button of await matrix.getByRole('button').all()) {
          await button.press('Enter');
          await button.press('Space');
          const box = await button.boundingBox();
          assert.ok(box.width >= 24 && box.height >= 24);
        }
        await matrix.scrollIntoViewIfNeeded();
        await captureButtonLayout(page, join(directory, 'matrix.png'));
        const contract = page.getByRole('region', { name: 'Native loading contract', exact: true });
        const action = contract.getByRole('button', { name: 'Perform action', exact: true });
        await action.press('Enter'); await action.press('Space');
        assert.equal(await contract.getByRole('status').innerText(), 'Clicks: 2; submissions: 0');
        const submit = contract.getByRole('button', { name: 'Submit request', exact: true });
        await submit.press('Enter'); await submit.press('Space');
        assert.equal(await contract.getByRole('status').innerText(), 'Clicks: 4; submissions: 2');
        await contract.getByRole('checkbox', { name: 'Busy', exact: true }).check();
        await submit.press('Enter'); await submit.press('Space');
        assert.equal(await submit.getAttribute('aria-busy'), 'true');
        assert.equal(await submit.evaluate(element => element === document.activeElement), true);
        assert.equal(await contract.getByRole('status').innerText(), 'Clicks: 4; submissions: 2');
        await contract.getByRole('checkbox', { name: 'Unavailable', exact: true }).check();
        assert.equal(await submit.isDisabled(), true);
        await contract.getByRole('checkbox', { name: 'Unavailable', exact: true }).press('Tab');
        assert.equal(await action.evaluate(element => element === document.activeElement), true);
        await action.press('Tab');
        assert.equal(await submit.evaluate(element => element === document.activeElement), false);
        for (const name of ['Unavailable link', 'Pending link']) {
          const link = contract.getByRole('link', { name, exact: true });
          assert.equal(await link.getAttribute('href'), null);
          assert.equal(await link.getAttribute('aria-disabled'), 'true');
          assert.equal(await link.getAttribute('tabindex'), name === 'Pending link' ? '0' : '-1');
        }
        const pending = contract.getByRole('link', { name: 'Pending link', exact: true });
        await pending.press('Enter');
        assert.notEqual(new URL(page.url()).hash, '#destination');
        await contract.getByRole('checkbox', { name: 'Busy', exact: true }).uncheck();
        await contract.getByRole('link', { name: 'Destination', exact: true }).press('Enter');
        assert.equal(new URL(page.url()).hash, '#destination');
        const lifecycle = page.getByRole('region', { name: 'Copied loading action', exact: true });
        const save = lifecycle.getByRole('button', { name: 'Save changes', exact: true });
        await save.press('Enter');
        assert.equal(await save.getAttribute('aria-busy'), 'true');
        await save.press('Space');
        await lifecycle.getByRole('status').filter({ hasText: 'Changes saved. Completed saves: 1.' }).waitFor();
        await captureButtonLayout(page, join(directory, 'loading-complete.png'));
        await contract.scrollIntoViewIfNeeded();
        await captureButtonLayout(page, join(directory, 'native-links-form.png'));
        await assertReadableButtonLabels(main);
        await writeFile(join(directory, 'tree.yml'), await main.ariaSnapshot());
        await recordButtonLayout(page, settings, testCase, directory, {
          theme, spacing, matrix: 'six variants × four sizes',
          checks: ['readable labels', 'all matrix buttons Enter/Space', 'explicit action versus submit counts', 'loading duplicate suppression/name/focus', 'disabled native Tab skip', 'disabled/pending anchor contract', 'enabled anchor navigation', 'loading lifecycle completion'],
        });
      } catch (error) {
        await captureButtonLayout(page, join(directory, 'failure.png'));
        throw error;
      }
    }
  }
}
