import assert from 'node:assert/strict';
import { verifyComponentStories } from './helpers/component-stories.mjs';
import { verifySeparator, verifyComposition } from './helpers/separator-contract.mjs';

await verifyComponentStories({
  component: 'separator',
  stories: ['default', 'vertical', 'semantic', 'composition', 'props-and-ref', 'nested-themes', 'playground', 'dark'],
  screenshots: ['composition', 'semantic', 'nested-themes', 'dark'],
  verify: async (page, story, theme) => {
    const lines = page.locator('#storybook-root [data-orientation]');
    if (story === 'nested-themes') {
      for (const [probe, expected] of [['outer-dark', 'dark'], ['inner-light', 'light'], ['inner-dark', 'dark']]) await verifySeparator(page.locator(`[data-theme-probe="${probe}"]`), { theme: expected });
    } else if (story === 'composition') {
      await verifyComposition(page.locator('#storybook-root'), theme);
    } else if (story === 'semantic') {
      await verifySeparator(lines.nth(0), { decorative: false, theme });
      await verifySeparator(lines.nth(1), { orientation: 'vertical', decorative: false, height: 96, theme });
    } else {
      await verifySeparator(lines.first(), { orientation: story === 'vertical' ? 'vertical' : 'horizontal', theme: story === 'dark' ? 'dark' : theme, ...(story === 'vertical' ? { height: 96 } : {}) });
      if (story === 'props-and-ref') assert.equal(await page.getByRole('status').innerText(), 'DIV:1');
    }
  },
});
console.log('Passed eight Separator stories in both themes, finished semantic/ref/Tab play assertions, composition/dimensions/nested themes and 1440/390/320px layouts.');
