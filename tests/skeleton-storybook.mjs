import assert from 'node:assert/strict';
import { verifyComponentStories } from './helpers/component-stories.mjs';
import { verifySkeleton, verifyLoadingExample } from './helpers/skeleton-contract.mjs';

await verifyComponentStories({
  component: 'skeleton',
  stories: ['default', 'composition', 'loading-to-content', 'ready', 'props-and-ref', 'nested-themes', 'playground', 'dark'],
  screenshots: ['composition', 'loading-to-content', 'nested-themes', 'dark'],
  verify: async (page, story, theme) => {
    if (story === 'ready') {
      assert.equal(await page.getByRole('region', { name: 'Contributor profile' }).getAttribute('aria-busy'), 'false');
      assert.equal(await page.locator('[inert]').count(), 0);
    } else if (story === 'nested-themes') {
      for (const [probe, expected] of [['outer-dark', 'dark'], ['inner-light', 'light'], ['inner-dark', 'dark']]) {
        await verifySkeleton(page.locator(`[data-theme-probe="${probe}"]`), { theme: expected });
      }
    } else {
      const shapes = page.locator('[aria-hidden="true"][inert]');
      await verifySkeleton(shapes.first(), { theme: story === 'dark' ? 'dark' : theme });
      if (['composition', 'loading-to-content', 'playground'].includes(story)) {
        assert.equal(await shapes.count(), 3);
        await verifySkeleton(shapes.first(), { width: 48, height: 48 });
      }
      if (story === 'loading-to-content' || story === 'playground') {
        await verifyLoadingExample(page.locator('#storybook-root'), page);
      }
      if (story === 'props-and-ref') {
        assert.equal(await page.getByRole('status').innerText(), 'DIV:120');
      }
    }
  },
});
console.log('Passed eight Skeleton stories in both themes, finished play assertions, dimensions/ref, composition, loading-to-content/region/status/decorative semantics, nested themes, reduced motion and 1440/390/320px layouts.');
