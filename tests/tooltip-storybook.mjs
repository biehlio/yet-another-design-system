import assert from 'node:assert/strict';
import { verifyComponentStories } from './helpers/component-stories.mjs';
import { tooltipSurface, verifyTooltipBounds } from './helpers/tooltip-contract.mjs';

await verifyComponentStories({
  component: 'tooltip',
  stories: ['hover-and-escape', 'keyboard-and-ref', 'controlled', 'shared-timing', 'scoped-themes', 'collision', 'default-open', 'playground', 'dark'],
  screenshots: ['default-open', 'dark', 'playground', 'collision'],
  verify: async (page, story, theme) => {
    if (story === 'collision') {
      for (const width of [1440, 390, 320]) {
        await page.setViewportSize({ width, height: 900 });
        await page.waitForTimeout(100);
        await verifyTooltipBounds(page, width);
        assert.equal(await tooltipSurface(page).getAttribute('data-side'), 'bottom');
      }
    }
    if (story === 'default-open' || story === 'dark') {
      await tooltipSurface(page).waitFor();
      assert.equal(await tooltipSurface(page).evaluate(el => getComputedStyle(el).backgroundColor), theme === 'dark' || story === 'dark' ? 'rgb(32, 34, 29)' : 'rgb(247, 247, 239)');
      assert.equal(await tooltipSurface(page).evaluate(el => getComputedStyle(el).animationName), 'none');
    }
  },
});
console.log('Passed nine Tooltip stories in both themes, all hover/keyboard/ref/description/Escape/controlled play functions, fixed Dark reference and 1440/390/320 layouts.');
