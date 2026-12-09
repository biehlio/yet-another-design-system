import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { captureButtonLayout, setChromeTextSettings } from './button-layout.mjs';
import { inspectButtonVariants } from './button-contrast.mjs';

export const buttonFocusCases = [
  { name: 'normal', zoom: 1, font: 16 }, { name: 'narrow', zoom: 1, font: 16, width: 390 },
  { name: 'zoom-200', zoom: 2, font: 16 }, { name: 'zoom-400', zoom: 4, font: 16 },
];

export async function recordButtonFocusEnvironment(page, settings, testCase, directory, theme, preferences) {
  const metrics = await page.evaluate(() => ({ outerWidth, innerWidth, dpr: devicePixelRatio, scale: visualViewport.scale,
    font: getComputedStyle(document.documentElement).fontSize,
    buttonFont: getComputedStyle(document.querySelector('main button')).fontSize }));
  assert.equal(metrics.innerWidth, testCase.width || 1280 / testCase.zoom);
  assert.equal(metrics.dpr, testCase.zoom);
  assert.equal(metrics.scale, 1);
  assert.equal(metrics.font, '16px');
  assert.equal(metrics.buttonFont, '14px');
  if (!testCase.width) assert.equal(metrics.outerWidth, 1280);
  await settings.reload();
  const zoomControl = settings.getByRole('combobox', { name: 'Page zoom', exact: true });
  await zoomControl.scrollIntoViewIfNeeded();
  const selectedZoom = (await zoomControl.locator('option:checked').innerText()).trim();
  assert.equal(selectedZoom, `${testCase.zoom * 100}%`);
  await captureButtonLayout(settings, join(directory, 'settings.png'));
  await writeFile(join(directory, 'environment.json'), JSON.stringify({ chrome: page.context().browser().version(), theme, testCase, preferences, selectedZoom, metrics }, null, 2) + '\n');
}

// Hit-test the actually focused control after sequential input, without scrolling
// it into view ourselves. This tests AA's not-entirely-obscured requirement;
// partial coverage is retained in evidence, not incorrectly failed as AAA.
export async function recordButtonFocus(page, directory, name) {
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  const active = page.locator(':focus');
  const result = await active.evaluate(element => {
    const box = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    const points = [];
    for (const xFraction of [.1, .3, .5, .7, .9]) for (const yFraction of [.1, .3, .5, .7, .9]) {
      const x = box.left + box.width * xFraction, y = box.top + box.height * yFraction;
      const top = document.elementFromPoint(x, y);
      const visible = !!top && (top === element || element.contains(top));
      points.push({ x, y, visible, top: visible ? undefined : top?.outerHTML.slice(0, 250) });
    }
    return {
      html: element.outerHTML.slice(0, 1200), section: element.closest('section[id], header[id]')?.id || element.closest('section[aria-label]')?.getAttribute('aria-label'),
      box: box.toJSON(), scrollY, innerWidth, innerHeight, dpr: devicePixelRatio,
      focusVisible: element.matches(':focus-visible'), outline: style.outline, outlineOffset: style.outlineOffset,
      outlineStyle: style.outlineStyle, outlineWidth: style.outlineWidth,
      boxShadow: style.boxShadow, points, visiblePoints: points.filter(p => p.visible).length,
    };
  });
  result.tree = await active.ariaSnapshot();
  await mkdir(directory, { recursive: true });
  if (!name.startsWith('tab-'))
    await writeFile(join(directory, `${name}.json`), JSON.stringify(result, null, 2) + '\n');
  return result;
}

export async function traverseButtonFocus(page, directory, { showcase = false } = {}) {
  const records = [], pictured = new Set();
  let first, wrapped = false, selected = false, loading = false, navigation = false;
  for (let index = 0; index < 300; index++) {
    await page.keyboard.press('Tab');
    if (!await page.locator(':focus').count()) continue; // Chrome's browser-chrome stop.
    const key = await page.locator(':focus').evaluate(element => {
      const path = [];
      for (let node = element; node && node !== document.body; node = node.parentElement)
        path.unshift(`${node.tagName}:${Array.from(node.parentElement.children).indexOf(node)}`);
      return path.join('/');
    });
    if (!first) first = key;
    else if (key === first) { wrapped = true; break; }
    const name = `tab-${String(index).padStart(3, '0')}`;
    const result = await recordButtonFocus(page, directory, name);
    records.push(result);
    const inScope = await page.locator(':focus').evaluate(element => !!element.closest('main'));
    const frame = result.section === 'Variant and size matrix' ? result.tree.split(' ')[2] : result.section;
    if (inScope && (!pictured.has(frame) || !result.visiblePoints)) {
      await captureButtonLayout(page, join(directory, `${name}.png`));
      pictured.add(frame);
    }
    await writeFile(join(directory, 'order.json'), JSON.stringify(records, null, 2) + '\n');
    assert.ok(result.visiblePoints > 0, `Sequential focus entirely obscured: ${result.tree}`);
    assert.ok(result.focusVisible && ((result.outlineStyle !== 'none' && parseFloat(result.outlineWidth) > 0) || result.boxShadow !== 'none'),
      `Keyboard focus has a visual indicator, corroborated by rendered screenshots: ${result.tree}`);
    if (showcase && !navigation && result.html.startsWith('<summary')) {
      await verifyPageSectionTabExit(page, directory);
      navigation = true;
    }
    if (showcase && !selected && /button "Variant: default"/.test(result.tree)) {
      await verifyPlaygroundMenuFocus(page, directory);
      selected = true;
    }
    if (!loading && /button "Save changes"/.test(result.tree) && (showcase ? result.section === 'loading-action' : await page.locator(':focus').evaluate(element => element.closest('[aria-label]')?.getAttribute('aria-label') === 'Copied loading action'))) {
      await verifyLoadingFocus(page, directory);
      loading = true;
    }
  }
  assert.ok(wrapped, 'Sequential traversal returns to its first control without a trap');
  if (showcase) assert.ok(selected, 'Sequential traversal exercised the playground menu');
  assert.ok(loading, 'Sequential traversal exercised the loading lifecycle');
  if (navigation) await verifyPageSectionSelection(page, directory);
  console.log(`Sequential traversal: ${records.length} focused controls; loading${showcase ? ', menu selection/dismissal' : ''}; returned to first control`);
}

export async function verifyInstalledButtonFocus(page, settings, output) {
  const url = page.url().split('#')[0], context = page.context();
  for (const testCase of buttonFocusCases) {
    const preferences = await setChromeTextSettings(settings, testCase);
    for (const theme of ['light', 'dark']) {
      const directory = join(output, `${theme}-${testCase.name}`);
      await mkdir(directory, { recursive: true });
      const consumerPage = await context.newPage();
      try {
        if (testCase.width) await consumerPage.setViewportSize({ width: testCase.width, height: 900 });
        await consumerPage.goto(url);
        await consumerPage.evaluate(theme => { document.documentElement.className = theme; }, theme);
        await consumerPage.evaluate(() => document.fonts.ready);
        await recordButtonFocusEnvironment(consumerPage, settings, testCase, directory, theme, preferences);
        await traverseButtonFocus(consumerPage, directory);
        await verifyConsumerSequentialStates(consumerPage, directory);
        if (testCase.name === 'normal') {
          await inspectButtonVariants(consumerPage, variant => consumerPage
            .getByRole('region', { name: 'Variant and size matrix', exact: true })
            .getByRole('button', { name: `${variant} default`, exact: true }), join(directory, 'variants'),
            consumerPage.getByRole('button', { name: 'default icon action', exact: true }));
        }
      } finally { await consumerPage.close(); }
    }
  }
}

async function verifyConsumerSequentialStates(page, directory) {
  const contract = page.getByRole('region', { name: 'Native loading contract', exact: true });
  const trace = [];
  async function step(key, name) {
    await page.keyboard.press(key);
    const result = await recordButtonFocus(page, directory, `native-${trace.length}`);
    trace.push({ key, ...result });
    assert.ok(result.visiblePoints > 0, `Native flow obscured: ${result.tree}`);
    assert.match(result.tree, name);
    return result;
  }
  for (let index = 0; index < 50 && !/checkbox "Busy"/.test(await page.locator(':focus').ariaSnapshot()); index++)
    await page.keyboard.press('Tab');
  assert.match(await page.locator(':focus').ariaSnapshot(), /checkbox "Busy"/);
  await step('Space', /checkbox "Busy" \[checked\]/);
  await step('Tab', /checkbox "Unavailable"/);
  await step('Tab', /button "Perform action"/);
  await step('Enter', /button "Perform action"/);
  await step('Space', /button "Perform action"/);
  assert.equal(await contract.getByRole('status').innerText(), 'Clicks: 2; submissions: 0');
  await step('Tab', /button "Submit request"/);
  await step('Enter', /button "Submit request"/);
  const pending = await step('Space', /button "Submit request"/);
  assert.match(pending.html, /aria-busy="true"/);
  assert.equal(await contract.getByRole('status').innerText(), 'Clicks: 2; submissions: 0');
  await step('Shift+Tab', /button "Perform action"/);
  await step('Shift+Tab', /checkbox "Unavailable"/);
  await step('Space', /checkbox "Unavailable" \[checked\]/);
  await step('Tab', /button "Perform action"/);
  await step('Tab', /button "HTML action"/); // Native disabled submit is skipped.
  await step('Tab', /link "Destination"/);
  await step('Enter', /link "Destination"/);
  assert.notEqual(new URL(page.url()).hash, '#destination');
  await step('Tab', /link "Pending link"/); // Disabled link is skipped.
  await step('Enter', /link "Pending link"/);
  assert.notEqual(new URL(page.url()).hash, '#destination');
  await step('Shift+Tab', /link "Destination"/);
  await step('Shift+Tab', /button "HTML action"/);
  await step('Shift+Tab', /button "Perform action"/);
  await step('Shift+Tab', /checkbox "Unavailable"/);
  await step('Space', /checkbox "Unavailable"/);
  await step('Shift+Tab', /checkbox "Busy"/);
  await step('Space', /checkbox "Busy"/);
  await step('Tab', /checkbox "Unavailable"/);
  await step('Tab', /button "Perform action"/);
  await step('Tab', /button "Submit request"/);
  await step('Enter', /button "Submit request"/);
  await step('Space', /button "Submit request"/);
  assert.equal(await contract.getByRole('status').innerText(), 'Clicks: 4; submissions: 2');
  await step('Tab', /button "HTML action"/);
  const destination = await step('Tab', /link "Destination"/);
  assert.match(destination.html, /href="#destination"/);
  await page.keyboard.press('Enter');
  assert.equal(new URL(page.url()).hash, '#destination');
  await writeFile(join(directory, 'native-transitions.json'), JSON.stringify(trace, null, 2) + '\n');
  await captureButtonLayout(page, join(directory, 'native-destination.png'));
}

async function verifyPageSectionSelection(page, directory) {
  for (let index = 0; index < 10 && !await page.locator(':focus').evaluate(element => element.tagName === 'SUMMARY'); index++)
    await page.keyboard.press('Tab');
  assert.equal(await page.locator(':focus').evaluate(element => element.tagName), 'SUMMARY');
  await page.keyboard.press('Enter'); await page.keyboard.press('Tab');
  assert.match(await page.locator(':focus').ariaSnapshot(), /link "Introduction"/);
  await page.keyboard.press('Escape');
  const escaped = await recordButtonFocus(page, directory, 'sections-open-escape');
  assert.ok(escaped.html.startsWith('<summary'));
  assert.ok(escaped.visiblePoints > 0);
  await page.keyboard.press('Enter'); await page.keyboard.press('Tab'); await page.keyboard.press('Tab');
  assert.match(await page.locator(':focus').ariaSnapshot(), /link "Usage playground"/);
  await page.keyboard.press('Enter');
  const destination = await recordButtonFocus(page, directory, 'sections-destination');
  assert.equal(destination.section, 'button-playground');
  assert.equal(await page.getByRole('navigation', { name: 'Page sections', exact: true }).locator('details').getAttribute('open'), null);
  assert.ok(destination.visiblePoints > 0);
  await captureButtonLayout(page, join(directory, 'sections-destination.png'));
  // Observe the real keyboard-arrived focus, then remove focus only to obtain
  // the unchanged-layout reference image. No focus is forced as traversal proof.
  await page.locator(':focus').evaluate(element => element.blur());
  await captureButtonLayout(page, join(directory, 'sections-destination-blurred.png'));
  const images = await Promise.all(['sections-destination.png', 'sections-destination-blurred.png']
    .map(async name => (await readFile(join(directory, name))).toString('base64')));
  const painted = await page.evaluate(async images => {
    const pixels = [];
    for (const image of images) {
      const bitmap = await createImageBitmap(await (await fetch(`data:image/png;base64,${image}`)).blob());
      const canvas = document.createElement('canvas'); canvas.width = bitmap.width; canvas.height = bitmap.height;
      const context = canvas.getContext('2d'); context.drawImage(bitmap, 0, 0);
      pixels.push(context.getImageData(0, 0, bitmap.width, bitmap.height).data);
      bitmap.close();
    }
    let changedPixels = 0;
    for (let index = 0; index < pixels[0].length; index += 4)
      if (pixels[0].slice(index, index + 3).some((value, channel) => value !== pixels[1][index + channel])) changedPixels++;
    return { changedPixels };
  }, images);
  await writeFile(join(directory, 'sections-destination-paint.json'), JSON.stringify(painted, null, 2) + '\n');
  assert.ok(painted.changedPixels >= 10, 'Keyboard-selected destination paints a perceivable focus indicator');
}

async function verifyPageSectionTabExit(page, directory) {
  await page.keyboard.press('Enter');
  for (let link = 0; link < 17; link++) {
    await page.keyboard.press('Tab');
    const item = await recordButtonFocus(page, directory, `sections-${link}`);
    assert.match(item.tree, /link/);
    assert.ok(item.visiblePoints > 0, `Page-section link obscured: ${item.tree}`);
  }
  // Tab exits a disclosure as well as Escape/selection. Its sticky popup
  // must not entirely cover the next focused content control.
  await page.keyboard.press('Tab');
  const exited = await recordButtonFocus(page, directory, 'sections-tab-exit');
  await captureButtonLayout(page, join(directory, 'sections-tab-exit.png'));
  assert.ok(exited.visiblePoints > 0, `Sticky page sections entirely obscure next focus: ${exited.tree}`);
  await page.keyboard.press('Shift+Tab');
  for (let back = 0; back < 18 && !await page.locator(':focus').evaluate(element => element.tagName === 'SUMMARY'); back++)
    await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Escape');
  await recordButtonFocus(page, directory, 'sections-escape');
}

async function verifyPlaygroundMenuFocus(page, directory) {
  await page.keyboard.press('Enter');
  const opened = await recordButtonFocus(page, directory, 'menu-entry');
  assert.match(opened.tree, /menuitemradio "default" \[checked\]/);
  assert.ok(opened.visiblePoints > 0);
  await captureButtonLayout(page, join(directory, 'menu-entry.png'));
  await page.keyboard.press('ArrowDown');
  await page.waitForFunction(element => element === document.activeElement,
    await page.getByRole('menuitemradio', { name: 'secondary', exact: true }).elementHandle());
  const next = await recordButtonFocus(page, directory, 'menu-next');
  assert.ok(next.visiblePoints > 0);
  await page.keyboard.press('Enter');
  const trigger = page.getByRole('button', { name: 'Variant: secondary', exact: true });
  await page.waitForFunction(element => element === document.activeElement, await trigger.elementHandle());
  const restored = await recordButtonFocus(page, directory, 'menu-selection-restored');
  assert.ok(restored.visiblePoints > 0);
  await page.keyboard.press('Enter'); await page.keyboard.press('Escape');
  await page.waitForFunction(element => element === document.activeElement, await trigger.elementHandle());
  const escaped = await recordButtonFocus(page, directory, 'menu-escape-restored');
  assert.ok(escaped.visiblePoints > 0);
}

async function verifyLoadingFocus(page, directory) {
  await page.keyboard.press('Enter');
  const pending = await recordButtonFocus(page, directory, 'loading-pending');
  assert.match(pending.html, /aria-busy="true"/);
  assert.ok(pending.visiblePoints > 0);
  await page.keyboard.press('Space');
  await page.getByRole('status').filter({ hasText: 'Changes saved. Completed saves: 1.' }).waitFor();
  assert.equal(await page.locator(':focus').getAttribute('aria-busy'), null);
  assert.match(await page.locator(':focus').ariaSnapshot(), /Save changes/);
  await captureButtonLayout(page, join(directory, 'loading-complete.png'));
}
