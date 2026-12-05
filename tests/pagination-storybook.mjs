import { verifyComponentStories } from './helpers/component-stories.mjs';
import { verifyLocalPagination, verifyPaginationAnchors, verifyPaginationTheme } from './helpers/pagination-contract.mjs';

await verifyComponentStories({
  component: 'pagination',
  stories: ['local-content', 'first-page', 'last-page', 'native-anchors-and-ref', 'long-labels-and-customization', 'playground', 'scoped-themes', 'dark'],
  screenshots: ['local-content', 'first-page', 'last-page', 'long-labels-and-customization', 'dark'],
  verify: async (page, story, theme) => {
    if (story === 'native-anchors-and-ref') await verifyPaginationAnchors(page, page);
    else if (story === 'scoped-themes') {
      await verifyPaginationTheme(page.getByRole('navigation', { name: 'Outer dark' }), 'dark');
      await verifyPaginationTheme(page.getByRole('navigation', { name: 'Nested light' }), 'light');
      await verifyPaginationTheme(page.getByRole('navigation', { name: 'Deeper dark' }), 'dark');
    } else if (story === 'long-labels-and-customization') await verifyPaginationTheme(page.getByRole('navigation', { name: 'Review archive' }), theme);
    else {
      await verifyLocalPagination(page, story === 'playground' ? page.locator('#pagination-playground') : page);
      await verifyPaginationTheme(page.getByRole('navigation', { name: 'Review notes pages' }), story === 'dark' ? 'dark' : theme);
    }
  },
});
console.log('Passed eight Pagination stories, both themes, completed play assertions, current/boundaries/native anchors/ref/keyboard/ellipsis/long labels/scoped themes and 1440/390/320px layouts.');
