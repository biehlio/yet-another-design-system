import assert from 'node:assert/strict';
import { verifyComponentStories } from './helpers/component-stories.mjs';
import { verifyStaticBadge, verifyBadgeTheme, verifyBadgeContent, verifyBadgeLink } from './helpers/badge-contract.mjs';

await verifyComponentStories({
  component: 'badge',
  stories: ['default', 'secondary', 'destructive', 'outline', 'variants', 'icons-counts-and-wrapping', 'link', 'props-and-ref', 'playground', 'dark'],
  screenshots: ['variants', 'icons-counts-and-wrapping', 'link', 'dark'],
  verify: async (page, story, theme) => {
    if (story === 'icons-counts-and-wrapping') {
      await verifyBadgeContent(page);
      await verifyBadgeTheme(page.getByText('Verified', { exact: true }), theme);
    } else if (story === 'link') {
      await verifyBadgeLink(page, page);
      await verifyBadgeTheme(page.getByRole('link', { name: 'Release notes' }), theme, 'outline');
    } else if (story === 'variants') {
      for (const [name, variant] of [['Published', 'default'], ['Draft', 'secondary'], ['Failed', 'destructive'], ['Archived', 'outline']]) {
        await verifyStaticBadge(page.getByText(name, { exact: true }));
        await verifyBadgeTheme(page.getByText(name, { exact: true }), theme, variant);
      }
    } else {
      const text = { secondary: 'Draft', destructive: 'Failed', outline: 'Archived' }[story] ?? 'Published';
      const badge = story === 'playground' ? page.locator('[data-badge-preview]') : page.getByText(text, { exact: true });
      await verifyStaticBadge(badge);
      await verifyBadgeTheme(badge, story === 'dark' ? 'dark' : theme, ['secondary', 'destructive', 'outline'].includes(story) ? story : 'default');
      if (story === 'props-and-ref') assert.equal(await badge.getAttribute('data-contract'), 'root');
    }
  },
});
console.log('Passed ten Badge stories, both themes, finished play assertions, variants/content/props/ref/noninteractive/link keyboard/focus semantics and 1440/390/320px layouts.');
