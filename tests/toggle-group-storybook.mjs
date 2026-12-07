import assert from 'node:assert/strict';
import { verifyComponentStories } from './helpers/component-stories.mjs';
import { verifyNavigation, assertFocus } from './helpers/toggle-group-contract.mjs';
await verifyComponentStories({
  component: 'toggle-group',
  stories: ['single', 'multiple', 'disabled', 'vertical', 'rtl', 'no-loop', 'no-roving-focus', 'both-axes', 'controlled-native-props', 'icon-only', 'long-content', 'customization', 'playground', 'dark'],
  screenshots: ['single', 'vertical', 'rtl', 'long-content', 'playground', 'dark'],
  verify: async (page, story, theme) => {
    const item = page.locator('button[data-state]').first();
    await item.waitFor();
    assert.equal(await item.evaluate(el => getComputedStyle(el).color), theme === 'dark' || story === 'dark' ? 'rgb(238, 238, 226)' : 'rgb(18, 18, 18)');
    assert.match(await item.evaluate(el => getComputedStyle(el).fontFamily), /JetBrains Mono/);
    assert.equal(await item.evaluate(el => getComputedStyle(el).transitionDuration), '0s');
    if (['vertical', 'rtl', 'no-loop', 'no-roving-focus'].includes(story)) await verifyNavigation(page.getByRole('radiogroup'), { vertical: story === 'vertical', rtl: story === 'rtl', loop: story !== 'no-loop', roving: story !== 'no-roving-focus' });
    if (story === 'both-axes') {
      const group = page.getByRole('radiogroup');
      const first = group.getByRole('radio', { name: 'Notes' }), last = group.getByRole('radio', { name: 'Warnings' });
      await first.focus(); await first.press('ArrowDown'); await assertFocus(last);
      await last.press('ArrowRight'); await assertFocus(first);
    }
  },
});
console.log('Passed 14 Toggle Group stories in both themes with play assertions and keyboard/orientation/direction/loop/roving contracts.');
