import assert from 'node:assert/strict';
import { verifyComponentStories } from './helpers/component-stories.mjs';
import { assertAlertBounds, assertAlertDialog } from './helpers/alert-dialog-contract.mjs';

await verifyComponentStories({
  component: 'alert-dialog',
  stories: ['confirmation', 'keyboard', 'controlled', 'async', 'dark', 'initially-open', 'long-content', 'light-island', 'playground'],
  screenshots: ['confirmation', 'dark', 'initially-open', 'long-content', 'light-island'],
  verify: async (page, story, theme) => {
    if (['confirmation', 'dark', 'light-island', 'playground'].includes(story)) {
      const expected = story === 'dark' ? 'dark' : story === 'light-island' ? 'light' : theme;
      await assertAlertDialog(page, { theme: expected });
      await page.getByRole('button', { name: 'Delete workspace', exact: true }).click();
    }
    if (['confirmation', 'dark', 'light-island', 'initially-open', 'long-content', 'playground'].includes(story)) {
      const dialog = page.getByRole('alertdialog');
      await dialog.waitFor();
      for (const width of [1440, 390, 320]) {
        await page.setViewportSize({ width, height: 900 });
        await assertAlertBounds(page);
        assert.equal(await dialog.evaluate(el => getComputedStyle(el).animationName), 'none');
        assert.equal(await dialog.getByRole('button', { name: 'Cancel', exact: true }).evaluate(el => el === document.activeElement), true);
        if (story === 'long-content') assert.ok(await dialog.evaluate(el => el.scrollHeight > el.clientHeight));
      }
    }
  },
});
console.log('Passed nine Alert Dialog stories in both themes, all semantic/keyboard/controlled/async play assertions, initially-open/long-content/light-island/fixed Dark and reduced-motion 1440/390/320 boundaries.');
