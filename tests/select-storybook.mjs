import assert from 'node:assert/strict';
import { verifyComponentStories } from './helpers/component-stories.mjs';

await verifyComponentStories({
  component: 'select',
  stories: ['placeholder', 'grouped-options', 'keyboard-and-ref', 'disabled', 'invalid', 'native-form', 'controlled', 'scoped-portal', 'long-list', 'item-aligned', 'playground', 'dark'],
  screenshots: ['placeholder', 'invalid', 'dark', 'scoped-portal', 'long-list', 'item-aligned', 'playground'],
  verify: async (page, story, theme) => {
    const trigger = page.locator('button[role=combobox]').first();
    await trigger.waitFor();
    const expected = theme === 'dark' || story === 'dark' || story === 'scoped-portal' ? 'rgb(32, 34, 29)' : 'rgb(247, 247, 239)';
    assert.equal(await trigger.evaluate(el => getComputedStyle(el).backgroundColor), expected, `${story}/${theme} trigger`);
    if (story !== 'disabled') for (const width of [1440, 390, 320]) {
      console.log(`Select story portal: ${story}/${theme}/${width}`);
      await page.setViewportSize({ width, height: 900 });
      // Radix intentionally dismisses on window resize. Let the resize frame
      // finish before opening, rather than racing dismissal with the keypress.
      await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
      await trigger.focus();
      await trigger.press('ArrowDown');
      const list = page.getByRole('listbox');
      await list.waitFor();
      assert.equal(await list.evaluate(el => getComputedStyle(el).backgroundColor), expected, `${story}/${theme} portal`);
      const rect = await list.boundingBox();
      assert.ok(rect.x >= 0 && rect.x + rect.width <= width, `${story}/${theme}/${width} popup fits`);
      await page.screenshot({ path: `/tmp/yads-select-storybook-${story}-${theme}-${width}-open.png`, fullPage: false });
      await page.keyboard.press('Escape');
    }
  },
});
console.log('Passed twelve Select stories in both themes, play assertions, scoped portal and fixed dark references, open/closed 1440/390/320 layouts.');
