import assert from 'node:assert/strict';
import { verifyComponentStories } from './helpers/component-stories.mjs';

await verifyComponentStories({
  component: 'collapsible',
  stories: ['uncontrolled', 'initially-open', 'disabled', 'controlled-button-and-ref', 'mounting', 'explicit-focus', 'long-content', 'playground', 'dark'],
  screenshots: ['initially-open', 'controlled-button-and-ref', 'long-content', 'playground', 'dark'],
  verify: async (page, story, theme) => {
    const trigger = page.locator('button[data-state]').first();
    await trigger.waitFor();
    const root = trigger.locator('xpath=ancestor::div[@data-state][1]');
    assert.equal(await root.evaluate(el => getComputedStyle(el).backgroundColor), theme === 'dark' || story === 'dark' ? 'rgb(32, 34, 29)' : 'rgb(247, 247, 239)');
    assert.match(await trigger.evaluate(el => getComputedStyle(el).fontFamily), /JetBrains Mono/);
    assert.equal(await trigger.evaluate(el => getComputedStyle(el).transitionDuration), '0s');
    assert.equal(await trigger.evaluate(el => getComputedStyle(el).animationName), 'none');
  },
});
console.log('Passed nine Collapsible stories in both themes, play assertions, colors/font/no motion and 1440/390/320 layouts.');
