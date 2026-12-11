import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';

// ACT 6cfa84's focusable definition excludes elements that automatically lose
// focus within one second. Prove the actual immediate redirect per flagged node;
// a library name or a final screenshot alone is not a disposition.
export async function inspectHiddenMenuFocus(page, rules, directory) {
  const targets = [...new Set(rules.flatMap(rule => rule.nodes.flatMap(node => [
    ...node.target, ...[...node.any, ...node.all, ...node.none].flatMap(check => (check.relatedNodes || []).flatMap(related => related.target)),
  ])))];
  const result = await page.evaluate(async targets => {
    const menu = document.querySelector('[role="menu"]');
    if (!menu) throw new Error('Expected open rendered menu');
    const events = [];
    const describe = element => ({ html: element?.outerHTML?.slice(0, 500), hidden: !!element?.closest?.('[aria-hidden="true"]'), inMenu: !!element && menu.contains(element) });
    const record = event => events.push({ type: event.type, time: performance.now(), ...describe(event.target) });
    document.addEventListener('focusin', record, true);
    document.addEventListener('focusout', record, true);
    const probes = [];
    try {
      const elements = new Map();
      for (const selector of targets) {
        const root = document.querySelector(selector);
        if (!root) throw new Error(`Missing flagged target ${selector}`);
        for (const element of [root, ...root.querySelectorAll('a[href],button,input,select,textarea,summary,[tabindex]')])
          if (typeof element.focus === 'function' && (element.tabIndex >= 0 || element === root)) {
            const selectors = elements.get(element) || []; selectors.push(selector); elements.set(element, selectors);
          }
      }
      for (const [element, selectors] of elements) {
        const start = performance.now(), offset = events.length;
        element.focus({ preventScroll: true });
        const synchronous = { elapsed: performance.now() - start, ...describe(document.activeElement) };
        await Promise.resolve();
        const microtask = { elapsed: performance.now() - start, ...describe(document.activeElement) };
        await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        probes.push({ selectors, attempted: describe(element), synchronous, microtask,
          settled: { elapsed: performance.now() - start, ...describe(document.activeElement) }, events: events.slice(offset) });
      }
    } finally {
      document.removeEventListener('focusin', record, true);
      document.removeEventListener('focusout', record, true);
    }
    return { targets, probes };
  }, targets);
  result.keyboard = [];
  for (const key of [...Array(8).fill('Tab'), ...Array(8).fill('Shift+Tab'), 'ArrowDown', 'ArrowUp']) {
    await page.keyboard.press(key);
    result.keyboard.push({ key, ...await page.locator(':focus').evaluate(element => ({
      html: element.outerHTML, inMenu: !!element.closest('[role="menu"]'), hidden: !!element.closest('[aria-hidden="true"]'),
    })) });
  }
  await page.screenshot({ path: join(directory, 'menu-focus.png') });
  await page.keyboard.press('Escape');
  const trigger = page.getByRole('button', { name: 'Variant: default', exact: true });
  await page.waitForFunction(element => element === document.activeElement, await trigger.elementHandle());
  result.afterEscape = await page.evaluate(() => ({
    menuCount: document.querySelectorAll('[role="menu"]').length,
    hiddenAncestors: !!document.activeElement.closest('[aria-hidden="true"]'),
    hiddenFocusable: Array.from(document.querySelectorAll('[aria-hidden="true"]')).flatMap(root =>
      [root, ...root.querySelectorAll('a[href],button,input,select,textarea,summary,[tabindex]')])
      .filter(element => element.tabIndex >= 0 && !element.disabled && element.getClientRects().length).map(element => element.outerHTML),
  }));
  await writeFile(join(directory, 'menu-focus.json'), JSON.stringify(result, null, 2) + '\n');
  for (const probe of result.probes) {
    for (const point of ['synchronous', 'microtask', 'settled']) {
      assert.ok(probe[point].inMenu && !probe[point].hidden, `Hidden/background focus remained at ${point}: ${JSON.stringify(probe)}`);
    }
    assert.ok(probe.synchronous.elapsed < 1000, 'ACT exception requires automatic focus loss within one second');
  }
  assert.ok(result.probes.length > 0);
  assert.ok(result.keyboard.every(step => step.inMenu && !step.hidden), 'Sequential input cannot reach hidden background');
  assert.deepEqual(result.afterEscape, { menuCount: 0, hiddenAncestors: false, hiddenFocusable: [] });
  // Leave the real menu dismissed so any overlapped background text can be
  // inspected without changing its content or authored colors.
  return { rule: 'aria-hidden-focus', outcome: 'ACT focusable exception demonstrated in Chrome',
    source: 'https://www.w3.org/WAI/standards-guidelines/act/rules/6cfa84/#focusable',
    evidence: 'menu-focus.json', targets, probes: result.probes.length };
}
