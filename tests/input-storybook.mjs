import assert from 'node:assert/strict';
import { verifyComponentStories } from './helpers/component-stories.mjs';

await verifyComponentStories({
  component: 'input',
  stories: ['email', 'disabled', 'read-only', 'invalid', 'keyboard-and-ref', 'helper-and-error', 'native-form', 'playground', 'dark'],
  screenshots: ['email', 'invalid', 'dark', 'playground'],
  verify: async (page, story, theme) => {
    const input = page.getByRole('textbox').first();
    await input.waitFor();
    // Dark is a fixed reference; all other stories follow the toolbar theme.
    assert.equal(await input.evaluate(el => getComputedStyle(el).backgroundColor), theme === 'dark' || story === 'dark' ? 'rgb(32, 34, 29)' : 'rgb(247, 247, 239)', `${story}/${theme} scoped color`);
  },
});
console.log('Passed nine Input stories in both themes, all play functions, fixed Dark reference, and 1440/390/320 layouts.');
