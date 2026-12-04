import { verifyComponentStories } from './helpers/component-stories.mjs';
import { verifyInvoiceTable, verifyTableTheme, verifyTableSpans } from './helpers/table-contract.mjs';

await verifyComponentStories({
  component: 'table',
  stories: ['invoices', 'grouped-headers', 'native-props-and-ref', 'long-content', 'empty', 'customization', 'playground', 'scoped-themes', 'dark'],
  screenshots: ['invoices', 'long-content', 'empty', 'grouped-headers', 'native-props-and-ref', 'dark'],
  verify: async (page, story, theme) => {
    if (story === 'grouped-headers') await verifyTableSpans(page);
    if (['invoices', 'long-content', 'empty', 'dark'].includes(story)) await verifyInvoiceTable(page, { dataset: story === 'empty' ? 'empty' : story === 'long-content' ? 'long' : 'invoices' });
    if (story === 'scoped-themes') {
      for (const [name, expected] of [['Scoped dark', 'dark'], ['Nested light', 'light'], ['Deeper dark', 'dark']]) await verifyTableTheme(page.getByRole('table', { name }), expected);
    } else await verifyTableTheme(page.getByRole('table'), story === 'dark' ? 'dark' : theme);
  },
});
console.log('Passed nine Table stories in both themes, finished play assertions, caption/header/body/footer/spans/native refs/events/link focus and 1440/390/320px layouts.');
