import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { BasicAlertDialog, ControlledDeletion, AsyncDeletion, AlertDialogPlayground } from './alert-dialog-examples';
import { AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction } from './ui/alert-dialog';

const meta = {
  title: 'Components/Alert Dialog',
  component: BasicAlertDialog,
  tags: ['autodocs'],
  parameters: { docs: { description: { component: 'Explicit destructive confirmation, distinct from Dialog. Cancel receives initial focus, Escape cancels, outside clicks never dismiss, focus is trapped and restored. Independent scoped live portal themes.' } } },
} satisfies Meta<typeof BasicAlertDialog>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Confirmation: Story = {};
export const Keyboard: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    const trigger = canvas.getByRole('button', { name: 'Delete workspace' });
    trigger.focus();
    await userEvent.keyboard('{Enter}');
    const dialog = await body.findByRole('alertdialog', { name: 'Are you absolutely sure?' });
    await expect(dialog).toHaveAccessibleDescription('This action cannot be undone. This will permanently delete your workspace and its saved notes.');
    await expect(within(dialog).getByRole('button', { name: 'Cancel' })).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect(within(dialog).getByRole('button', { name: 'Continue' })).toHaveFocus();
    await userEvent.tab();
    await expect(within(dialog).getByRole('button', { name: 'Cancel' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};
export const Controlled: Story = {
  render: () => <ControlledDeletion />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    const trigger = canvas.getByRole('button', { name: 'Review deletion' });
    await userEvent.click(trigger);
    let dialog = await body.findByRole('alertdialog');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Cancel' }));
    await expect(canvas.getByRole('status')).toHaveTextContent('Spring launch is unchanged.');
    await waitFor(() => expect(trigger).toHaveFocus());
    await userEvent.click(trigger);
    dialog = await body.findByRole('alertdialog');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Delete project' }));
    await expect(canvas.getByRole('status')).toHaveTextContent('Spring launch deleted locally.');
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};
export const Async: Story = {
  render: () => <AsyncDeletion />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole('button', { name: 'Try async deletion' }));
    const dialog = await body.findByRole('alertdialog');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Delete reports' }));
    await expect(within(dialog).getByRole('button', { name: 'Deleting…' })).toBeDisabled();
    await waitFor(() => expect(within(dialog).getByRole('alert')).toHaveTextContent('Deletion failed locally.'), { timeout: 3000 });
    await userEvent.click(within(dialog).getByRole('checkbox'));
    await userEvent.click(within(dialog).getByRole('button', { name: 'Delete reports' }));
    await waitFor(() => expect(canvas.getByRole('status')).toHaveTextContent('Reports deleted locally.'), { timeout: 3000 });
    await waitFor(() => expect(canvas.getByRole('button', { name: 'Try async deletion' })).toHaveFocus());
  },
};
export const Dark: Story = { globals: { theme: 'dark' } };
export const InitiallyOpen: Story = {
  render: () => <AlertDialog defaultOpen><AlertDialogTrigger>Reopen confirmation</AlertDialogTrigger><AlertDialogContent><AlertDialogTitle>Remove this draft?</AlertDialogTitle><AlertDialogDescription>This uncontrolled confirmation starts open.</AlertDialogDescription><AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction>Remove</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>,
};
export const LongContent: Story = {
  render: () => <AlertDialog defaultOpen><AlertDialogTrigger>Review long confirmation</AlertDialogTrigger><AlertDialogContent><AlertDialogTitle>Delete archived notes?</AlertDialogTitle><AlertDialogDescription>These notes cannot be restored.</AlertDialogDescription>{Array.from({ length: 30 }, (_, i) => <p key={i}>Note {i + 1}: Removing this record also removes its history.</p>)}<AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction>Delete notes</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>,
};
export const LightIsland: Story = { render: () => <div className="dark"><div className="light"><BasicAlertDialog /></div></div> };
export const Playground: Story = { render: () => <AlertDialogPlayground /> };
