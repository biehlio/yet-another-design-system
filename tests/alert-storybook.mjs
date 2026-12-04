import assert from 'node:assert/strict';
import { verifyComponentStories } from './helpers/component-stories.mjs';
import { verifyAlertTheme, verifyAlertLayout } from './helpers/alert-contract.mjs';

await verifyComponentStories({
  component: 'alert',
  stories: ['default', 'destructive', 'layouts', 'status', 'long-content', 'props-and-ref', 'scoped-themes', 'form-result', 'playground', 'dark'],
  screenshots: ['default', 'destructive', 'long-content', 'scoped-themes', 'dark'],
  verify: async (page, story, theme) => {
    const canvas = page.locator('#storybook-root');
    if (story === 'scoped-themes') {
      await verifyAlertTheme(canvas.getByRole('region', { name: 'Scoped dark' }), 'dark');
      await verifyAlertTheme(canvas.getByRole('region', { name: 'Scoped light' }), 'light');
      await verifyAlertTheme(canvas.getByRole('region', { name: 'Deeper dark' }), 'dark');
      return;
    }
    const notice = story === 'playground' ? canvas.getByRole('region', { name: 'Live preview', exact: true }).getByRole('status')
      : story === 'form-result' ? canvas.getByRole('status', { name: 'Form result' })
      : story === 'props-and-ref' ? canvas.getByRole('region', { name: 'Native notice' })
      : story === 'long-content' ? canvas.getByRole('region', { name: 'Long review notice' })
      : story === 'layouts' || story === 'status' ? canvas.getByRole('status').first() : canvas.getByRole('alert');
    await verifyAlertTheme(notice, story === 'dark' ? 'dark' : theme, story === 'destructive' || story === 'status');
    await verifyAlertLayout(notice, ['default', 'status', 'layouts', 'long-content', 'playground', 'dark'].includes(story));
    assert.equal(await notice.getAttribute('aria-live'), null);
  },
});
console.log('Passed ten Alert stories in both themes, finished play assertions, roles/ref/native props/form semantics, nested live themes, icons/long content and 1440/390/320px layouts.');
