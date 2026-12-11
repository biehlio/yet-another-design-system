import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { captureButtonLayout } from './button-layout.mjs';
import { recordButtonFocus } from './button-focus.mjs';

// Runs in the browser. Sample every one-CSS-pixel cell in the viewport-clipped
// target, including fractional edge cells; retain every hit owner, not just a
// bounding rectangle that might include offscreen or covered space.
async function copyTargetGeometry(element, replay = false) {
  function measure() {
    const box = element.getBoundingClientRect();
    const navigation = document.querySelector('nav[aria-label="Page sections"]');
    const summary = navigation.querySelector('summary');
    const clipped = { left: Math.max(0, box.left), top: Math.max(0, box.top),
      right: Math.min(innerWidth, box.right), bottom: Math.min(innerHeight, box.bottom) };
    const owners = [], ownerIds = new Map(), rows = [], exposed = [];
    for (let top = clipped.top; top < clipped.bottom; top++) {
      const y = (top + Math.min(top + 1, clipped.bottom)) / 2, hits = [];
      for (let left = clipped.left; left < clipped.right; left++) {
        const x = (left + Math.min(left + 1, clipped.right)) / 2;
        const owner = document.elementFromPoint(x, y);
        if (!ownerIds.has(owner)) {
          ownerIds.set(owner, owners.length);
          owners.push({ html: owner?.outerHTML.slice(0, 700), isTarget: !!owner && (owner === element || element.contains(owner)) });
        }
        hits.push(ownerIds.get(owner));
        if (owners[ownerIds.get(owner)].isTarget) exposed.push({ x, y });
      }
      rows.push({ y, hits });
    }
    return { box: box.toJSON(), summary: summary.getBoundingClientRect().toJSON(),
      navigation: { box: navigation.getBoundingClientRect().toJSON(), position: getComputedStyle(navigation).position },
      viewport: { left: 0, top: 0, right: innerWidth, bottom: innerHeight }, clipped,
      scrollY, scrollX, dpr: devicePixelRatio, visualViewportScale: visualViewport.scale,
      sampleColumns: rows.length ? rows[0].hits.length : 0, sampleCount: rows.reduce((sum, row) => sum + row.hits.length, 0),
      owners, rows, exposedSamples: exposed.length,
      exposedWidth: exposed.length ? Math.max(...exposed.map(p => p.x)) - Math.min(...exposed.map(p => p.x)) + 1 : 0,
      exposedHeight: exposed.length ? Math.max(...exposed.map(p => p.y)) - Math.min(...exposed.map(p => p.y)) + 1 : 0 };
  }
  if (!replay) return measure();
  const before = measure(), scrollPositions = [{ time: performance.now(), scrollY }];
  let frame;
  function sample() { scrollPositions.push({ time: performance.now(), scrollY }); frame = requestAnimationFrame(sample); }
  frame = requestAnimationFrame(sample);
  try {
    const result = await window.axe.run(document, { runOnly: { type: 'rule', values: ['target-size'] } });
    const after = measure();
    scrollPositions.push({ time: performance.now(), scrollY });
    return { before, after, scrollPositions, violations: result.violations, incomplete: result.incomplete };
  } finally { cancelAnimationFrame(frame); }
}

function copyTarget(page) {
  return page.locator('#loading').getByRole('button', { name: 'Copy sample', exact: true });
}

export async function recordCopyTargetGeometry(page) {
  return copyTarget(page).evaluate(copyTargetGeometry);
}

// Resolve only the reproduced node, not arbitrary sticky overlaps. A zero-hit
// state is NOT a successful size measurement. WCAG's target is the region of
// the display accepting pointer input; axe's reported strip is outside that
// region. Independent Spec review must accept this applicability disposition.
export async function inspectObscuredCopyTarget(page, rule, directory, scanGeometry) {
  assert.equal(rule.nodes.length, 1, 'Additional target findings need their own investigation');
  const node = rule.nodes[0], target = copyTarget(page);
  const size = node.any.find(check => check.id === 'target-size')?.data;
  const offset = node.any.find(check => check.id === 'target-offset')?.data;
  assert.deepEqual(size, { messageKey: 'partiallyObscured', minSize: 24, width: 40, height: 15.8 });
  assert.deepEqual(offset, { closestOffset: 16.8, minOffset: 24 });
  assert.ok(await target.evaluate((element, selector) => element === document.querySelector(selector), node.target[0]));
  const result = { raw: node, scanGeometry, replay: await target.evaluate(copyTargetGeometry, true), keyboard: [] };
  const evidence = join(directory, 'target-investigation.json');
  await writeFile(evidence, JSON.stringify(result, null, 2) + '\n');
  assert.deepEqual(scanGeometry.before, scanGeometry.after, 'Whole-page scan geometry/hit owners must remain synchronized');
  assert.deepEqual(result.replay.before, scanGeometry.before, 'Replay must retain the original flagged state');
  assert.deepEqual(result.replay.after, scanGeometry.before, 'Targeted scan must not change the measured state');
  assert.ok(result.replay.scrollPositions.length > 2, 'Retain during-scan animation-frame samples');
  assert.ok(result.replay.scrollPositions.every(sample => sample.scrollY === scanGeometry.before.scrollY));
  const replayNode = result.replay.violations.find(item => item.id === 'target-size')?.nodes;
  assert.deepEqual(replayNode, [node], 'Targeted replay must reproduce the exact original rule/node/check data');
  assert.deepEqual(result.replay.incomplete, []);
  const geometry = scanGeometry.before, { box, summary, navigation, clipped, viewport } = geometry;
  assert.equal(navigation.position, 'sticky');
  assert.ok(box.top < viewport.top && summary.top >= viewport.top);
  assert.equal(Math.round((summary.top - box.top) * 10) / 10, size.height,
    'Tool height matches the mathematical strip above summary, not the exposed pointer region');
  assert.ok(clipped.left >= navigation.box.left && clipped.right <= navigation.box.right &&
    clipped.top >= navigation.box.top && clipped.bottom <= navigation.box.bottom,
  'Every in-viewport part of the target is within the navigation occluder');
  assert.equal(geometry.exposedSamples, 0);
  assert.ok(geometry.sampleCount > 0, 'Do not confuse no target hit with no samples');
  result.offscreenStrip = { left: box.left, right: box.right, top: box.top, bottom: summary.top,
    height: summary.top - box.top, note: 'Above viewport except the sticky navigation border; not an exposed target area' };
  await captureButtonLayout(page, join(directory, 'target-original.png'));
  const lifecycle = page.getByRole('region', { name: 'Interactive loading', exact: true });
  const save = lifecycle.getByRole('button', { name: 'Save changes', exact: true });
  const status = lifecycle.getByRole('status').filter({ hasText: 'Changes saved. Completed saves: 1.' });
  result.stateBefore = { fragment: new URL(page.url()).hash, status: await status.innerText(), busy: await save.getAttribute('aria-busy') };
  assert.ok(await save.evaluate(element => element === document.activeElement), 'Start from actual completed-save keyboard focus');
  let reached = false;
  for (let index = 0; index < 12; index++) {
    await page.keyboard.press('Shift+Tab');
    result.keyboard.push(await page.locator(':focus').ariaSnapshot());
    if (await target.evaluate(element => element === document.activeElement)) { reached = true; break; }
  }
  result.keyboardArrival = await recordCopyTargetGeometry(page);
  result.keyboardFocus = await recordButtonFocus(page, directory, 'target-keyboard-focus');
  await captureButtonLayout(page, join(directory, 'target-keyboard.png'));
  assert.ok(reached && result.keyboardArrival.exposedSamples > 0, 'Real sequential keyboard arrival is not entirely obscured');
  assert.ok(result.keyboardFocus.focusVisible && result.keyboardFocus.visiblePoints > 0 &&
    ((result.keyboardFocus.outlineStyle !== 'none' && parseFloat(result.keyboardFocus.outlineWidth) > 0) || result.keyboardFocus.boxShadow !== 'none'),
    'Keyboard indicator is corroborated by the retained rendered screenshot, not computed styles alone');
  // Restore the same original scroll/focus state before separately testing wheel
  // reveal; keyboard auto-scroll must not masquerade as pointer recoverability.
  for (let index = 0; index < result.keyboard.length; index++) await page.keyboard.press('Tab');
  assert.ok(await save.evaluate(element => element === document.activeElement));
  await page.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), geometry.scrollY);
  result.pointerStart = await recordCopyTargetGeometry(page);
  assert.deepEqual(result.pointerStart, geometry);
  await page.mouse.wheel(0, -240);
  await page.waitForFunction(previous => scrollY < previous - 100, geometry.scrollY);
  await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
  result.revealed = await recordCopyTargetGeometry(page);
  await captureButtonLayout(page, join(directory, 'target-revealed.png'));
  assert.ok(result.revealed.exposedWidth >= 24 && result.revealed.exposedHeight >= 24, 'Ordinary scrolling exposes a full-sized pointer target');
  // Actual coordinate input, without locator auto-scrolling.
  const revealed = result.revealed.box;
  await page.mouse.click(revealed.left + revealed.width / 2, revealed.top + revealed.height / 2);
  result.copiedSource = await page.evaluate(() => navigator.clipboard.readText());
  result.stateAfter = { fragment: new URL(page.url()).hash, status: await status.innerText(), busy: await save.getAttribute('aria-busy') };
  await writeFile(evidence, JSON.stringify(result, null, 2) + '\n');
  assert.match(result.copiedSource, /<Button loading>Save changes<\/Button>/);
  assert.deepEqual(result.stateAfter, result.stateBefore, 'Reveal/copy preserves completion, loading and fragment state');
  return { rule: rule.id, target: node.target, disposition: 'no-exposed-pointer-region',
    outcome: 'Reproduced tool strip is offscreen/covered; no exposed pointer target in this recorded state, not a size pass',
    source: 'https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html#dfn-target',
    limitation: 'Node-specific target applicability requires independent Spec review; no blanket sticky-overlay exception or other-scroll-position claim',
    evidence: 'target-investigation.json' };
}
