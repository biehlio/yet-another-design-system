import assert from 'node:assert/strict';
import { verifyComponentStories } from './helpers/component-stories.mjs';
import { verifyBreadcrumb, verifyBreadcrumbTheme } from './helpers/breadcrumb-contract.mjs';

await verifyComponentStories({
  component: 'breadcrumb',
  stories: ['default', 'slash', 'long-path', 'visual-ellipsis', 'customization', 'props-and-ref', 'playground', 'dark'],
  screenshots: ['default', 'long-path', 'visual-ellipsis', 'props-and-ref', 'dark'],
  verify: async (page, story, theme) => {
    const nav = story === 'playground' ? page.getByRole('navigation', { name: 'Documentation path' }) : page.locator('#storybook-root nav');
    if (story === 'long-path') await verifyBreadcrumb(nav, { links: ['Guides and implementation notes'], current: 'InternationalizationAndAccessibleNavigationAcrossApplications' });
    else if (story === 'visual-ellipsis') await verifyBreadcrumb(nav, { links: ['Archive'], current: 'Release notes', ellipsis: true });
    else if (story === 'customization') {
      await verifyBreadcrumb(nav, { links: ['Settings'], current: 'Profile' });
      assert.equal(await nav.locator('ol').evaluate(el => getComputedStyle(el).columnGap), '16px');
    } else if (story === 'props-and-ref') await verifyBreadcrumb(nav, { links: ['Library'], current: 'Current', ellipsis: true });
    else await verifyBreadcrumb(nav);
    await verifyBreadcrumbTheme(nav, story === 'dark' ? 'dark' : theme);
  },
});
console.log('Passed eight Breadcrumb stories in both themes, finished play assertions, nav/list/current/decorative semantics, native props/all refs/link keyboard/focus and 1440/390/320px layouts.');
