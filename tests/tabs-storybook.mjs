import assert from 'node:assert/strict';
import { verifyComponentStories } from './helpers/component-stories.mjs';

await verifyComponentStories({
  component: 'tabs',
  stories: ['automatic', 'manual', 'vertical', 'vertical-manual', 'controlled', 'keyboard-and-ref', 'panel-retention', 'account-settings', 'playground', 'dark'],
  screenshots: ['automatic', 'vertical-manual', 'panel-retention', 'account-settings', 'playground', 'dark'],
  verify: async (page, story, theme) => {
    const panel = page.getByRole('tabpanel').first();
    await panel.waitFor();
    assert.equal(await panel.evaluate(el => getComputedStyle(el).backgroundColor), theme === 'dark' || story === 'dark' ? 'rgb(32, 34, 29)' : 'rgb(247, 247, 239)', `${story}/${theme} scoped panel`);
    if (story === 'vertical' || story === 'vertical-manual') assert.equal(await page.getByRole('tablist').getAttribute('aria-orientation'), 'vertical');
  },
});
console.log('Passed ten Tabs stories in both themes, keyboard/activation/orientation/disabled/refs/controlled/forms/retention play assertions, fixed Dark reference and 1440/390/320 layouts.');
