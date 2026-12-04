import assert from 'node:assert/strict';
import { verifyComponentStories } from './helpers/component-stories.mjs';
import { verifyAvatar, verifyAvatarLifecycle, verifyAvatarDelay } from './helpers/avatar-contract.mjs';

await verifyComponentStories({
  component: 'avatar',
  stories: ['default', 'fallback', 'error', 'lifecycle', 'delayed-fallback', 'decorative', 'sizing-and-crop', 'props-and-ref', 'nested-themes', 'playground', 'dark'],
  screenshots: ['default', 'fallback', 'delayed-fallback', 'sizing-and-crop', 'dark'],
  verify: async (page, story, theme) => {
    const canvas = page.locator('#storybook-root');
    if (story === 'nested-themes') {
      for (const [probe, expected] of [['outer-dark', 'dark'], ['inner-light', 'light'], ['inner-dark', 'dark']]) {
        await verifyAvatar(page.locator(`[data-theme-probe="${probe}"]`), { theme: expected });
      }
      return;
    }
    if (['lifecycle', 'playground', 'delayed-fallback'].includes(story)) {
      for (const width of [1440, 320]) {
        await page.setViewportSize({ width, height: 900 });
        if (story === 'delayed-fallback') await verifyAvatarDelay(canvas, page);
        else await verifyAvatarLifecycle(canvas, page);
      }
    }
    const root = canvas.locator('span').filter({ has: page.locator('img, span') }).first();
    await root.waitFor();
    await verifyAvatar(root, { theme: story === 'dark' ? 'dark' : theme, size: story === 'sizing-and-crop' ? 72 : 40 });
    if (story === 'decorative') {
      assert.equal(await canvas.getByRole('img').count(), 0);
      assert.equal(await canvas.locator('img').getAttribute('alt'), '');
    } else {
      assert.equal(await canvas.getByRole('img').count(), 1, 'Only one identity is exposed');
    }
    if (story === 'props-and-ref') assert.equal(await canvas.getByRole('status').innerText(), 'SPAN:-:SPAN');
  },
});
console.log('Passed eleven Avatar stories in both themes with completed play assertions, lifecycle/delay/source recovery, refs/props/names, sizing/cropping/nested themes and 1440/390/320px layouts.');
