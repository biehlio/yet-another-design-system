import assert from 'node:assert/strict';
import { verifyComponentStories } from './helpers/component-stories.mjs';

await verifyComponentStories({
  component: 'toggle',
  stories: ['uncontrolled', 'initially-pressed', 'disabled', 'controlled-native-composition', 'icon-only', 'long-content', 'customization', 'playground', 'dark'],
  screenshots: ['initially-pressed', 'long-content', 'playground', 'dark'],
  verify: async (page, story, theme) => {
    const toggle = page.locator('button[data-state]').first();
    await toggle.waitFor();
    assert.equal(await toggle.evaluate(el => getComputedStyle(el).color), theme === 'dark' || story === 'dark' ? 'rgb(238, 238, 226)' : 'rgb(18, 18, 18)');
    assert.match(await toggle.evaluate(el => getComputedStyle(el).fontFamily), /JetBrains Mono/);
    assert.equal(await toggle.evaluate(el => getComputedStyle(el).transitionDuration), '0s');
    assert.equal(await toggle.evaluate(el => getComputedStyle(el).animationName), 'none');
  },
});
console.log('Passed nine Toggle stories in both themes, play assertions, colors/font/no motion and 1440/390/320 layouts.');
