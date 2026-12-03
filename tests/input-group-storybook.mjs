import assert from 'node:assert/strict';
import { verifyComponentStories } from './helpers/component-stories.mjs';

await verifyComponentStories({
  component: 'input-group',
  stories: ['prefix-and-suffix', 'playground', 'disabled', 'read-only', 'invalid', 'native-form', 'keyboard-and-ref', 'dark'],
  screenshots: ['prefix-and-suffix', 'playground', 'invalid', 'native-form', 'dark'],
  verify: async (page, story, theme) => {
    const input = page.getByRole('textbox').first();
    await input.waitFor();
    const group = input.locator('..');
    assert.equal(await group.evaluate(el => getComputedStyle(el).backgroundColor), theme === 'dark' || story === 'dark' ? 'rgb(32, 34, 29)' : 'rgb(247, 247, 239)', `${story}/${theme} scoped color`);
  },
});
console.log('Passed eight Input Group stories, both themes, play assertions, fixed Dark reference and 1440/390/320 layouts.');
