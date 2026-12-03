import assert from 'node:assert/strict';
import { verifyComponentStories } from './helpers/component-stories.mjs';
import { verifyProgress, verifyProgressTheme } from './helpers/progress-contract.mjs';

await verifyComponentStories({
  component: 'progress',
  stories: ['determinate', 'zero', 'complete', 'indeterminate', 'custom-maximum', 'props-and-ref', 'playground', 'dark'],
  screenshots: ['determinate', 'indeterminate', 'custom-maximum', 'dark'],
  verify: async (page, story, theme) => {
    const bars = page.getByRole('progressbar');
    if (story === 'custom-maximum') {
      for (const [index, value] of [0, 3, 8].entries()) await verifyProgress(bars.nth(index), value, 8, `${value} of 8 chapters`);
    } else {
      const values = { determinate: 40, zero: 0, complete: 100, indeterminate: null, 'props-and-ref': 8, playground: 40, dark: 40 };
      await verifyProgress(bars.first(), values[story], story === 'props-and-ref' ? 8 : 100);
    }
    await verifyProgressTheme(bars.first(), story === 'dark' ? 'dark' : theme);
    assert.equal(await bars.first().locator(':scope > div').evaluate(el => getComputedStyle(el).animationName), 'none');
    assert.equal(await bars.first().locator(':scope > div').evaluate(el => getComputedStyle(el).transitionDuration), '0s');
  },
});
console.log('Passed eight Progress stories, both themes, finished play assertions, zero/completion/custom max/ARIA/ref/noninteractive semantics, reduced motion and 1440/390/320px layouts.');
