import assert from 'node:assert/strict';
import { verifyComponentStories } from './helpers/component-stories.mjs';

await verifyComponentStories({
  component: 'field',
  stories: ['email', 'helper-and-error', 'native-form', 'disabled-fieldset', 'keyboard-and-ref', 'playground', 'dark'],
  screenshots: ['email', 'native-form', 'disabled-fieldset', 'dark'],
  verify: async (page, story, theme) => {
    const label = page.locator('#storybook-root label').first();
    await label.waitFor();
    assert.match(await label.evaluate(el => getComputedStyle(el).fontFamily), /JetBrains Mono/);
    assert.equal(await label.evaluate(el => getComputedStyle(el).color), theme === 'dark' || story === 'dark' ? 'rgb(238, 238, 226)' : 'rgb(18, 18, 18)');
    if (story === 'disabled-fieldset') assert.ok(await page.getByRole('textbox').isDisabled());
  },
});
console.log('Passed seven Field stories in both themes, all play functions, fixed Dark reference, and 1440/390/320 layouts.');
