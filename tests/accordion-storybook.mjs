import assert from 'node:assert/strict';
import { verifyComponentStories } from './helpers/component-stories.mjs';

await verifyComponentStories({
  component: 'accordion',
  stories: ['single', 'multiple', 'non-collapsible', 'disabled', 'controlled-and-ref', 'horizontal-rtl', 'playground', 'dark'],
  screenshots: ['single', 'multiple', 'playground', 'dark'],
  verify: async (page, story, theme) => {
    const trigger = page.locator('h3 button').first();
    await trigger.waitFor();
    const root = trigger.locator('xpath=../../..');
    assert.equal(await root.evaluate(el => getComputedStyle(el).backgroundColor), theme === 'dark' || story === 'dark' ? 'rgb(32, 34, 29)' : 'rgb(247, 247, 239)', `${story}/${theme} scoped color`);
    assert.equal(await trigger.locator('span[aria-hidden=true]').evaluate(el => getComputedStyle(el).transitionDuration), '0s', 'Reduced motion');
    assert.match(await trigger.evaluate(el => getComputedStyle(el).fontFamily), /JetBrains Mono/);
  },
});
console.log('Passed eight Accordion stories in both themes, all play assertions, scoped colors/fonts/reduced motion and 1440/390/320 layouts.');
