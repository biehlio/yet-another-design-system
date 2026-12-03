import assert from 'node:assert/strict';
import { verifyComponentStories } from './helpers/component-stories.mjs';

await verifyComponentStories({
  component: 'textarea',
  stories: ['multiline', 'placeholder', 'disabled', 'read-only', 'invalid', 'keyboard-and-ref', 'helper-and-error', 'native-form', 'sizing', 'playground', 'dark'],
  verify: async (page, story, theme) => {
    const field = page.getByRole('textbox').first();
    assert.equal(await field.evaluate(el => getComputedStyle(el).backgroundColor), theme === 'dark' || story === 'dark' ? 'rgb(32, 34, 29)' : 'rgb(247, 247, 239)');
  },
});
console.log('Passed: eleven Textarea stories, all play functions and isolated light/dark styles at desktop/mobile widths.');
