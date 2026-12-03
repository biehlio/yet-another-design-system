import assert from 'node:assert/strict';
import { verifyComponentStories } from './helpers/component-stories.mjs';
import { verifyPopoverBounds } from './helpers/popover-contract.mjs';

await verifyComponentStories({
  component: 'popover',
  stories: ['keyboard-and-editing', 'keyboard-and-ref', 'controlled', 'modal', 'scoped-themes', 'collision', 'default-open', 'playground', 'dark'],
  screenshots: ['default-open', 'dark', 'playground', 'collision'],
  verify: async (page, story, theme) => {
    if (story === 'collision') {
      for (const width of [1440, 390, 320]) {
        await page.setViewportSize({ width, height: 900 });
        await page.waitForTimeout(100);
        await verifyPopoverBounds(page, width);
        assert.equal(await page.getByRole('dialog').getAttribute('data-side'), 'bottom');
      }
    }
    if (story === 'default-open' || story === 'dark') {
      await page.getByRole('dialog').waitFor();
      assert.equal(await page.getByRole('dialog').evaluate(el => getComputedStyle(el).backgroundColor), theme === 'dark' || story === 'dark' ? 'rgb(32, 34, 29)' : 'rgb(247, 247, 239)');
      assert.equal(await page.getByRole('dialog').evaluate(el => getComputedStyle(el).animationName), 'none');
    }
  },
});
console.log('Passed nine Popover stories in both themes, all keyboard/editing/ref/controlled/modal/live-theme play assertions, fixed Dark reference and 1440/390/320 layouts.');
