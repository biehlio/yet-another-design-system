import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { BasicDialog, ConfirmationDialog } from './dialog-examples';
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogTrigger } from './ui/yads-dialog';

const meta = {
  title: 'Components/Dialog',
  component: BasicDialog,
  tags: ['autodocs'],
  args: { title: 'About this workspace', description: 'A shared home for project notes and decisions.' },
  parameters: { docs: { description: { component: 'Radix Dialog with a scoped theme carried through its body portal. Escape and outside pointer dismiss; modal focus is trapped and returns to the trigger. Confirmation is reversible, not AlertDialog.' } } },
} satisfies Meta<typeof BasicDialog>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Information: Story = {};
export const Keyboard: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    const trigger = canvas.getByRole('button', { name: 'About workspace' });
    trigger.focus();
    await userEvent.keyboard('{Enter}');
    const dialog = await body.findByRole('dialog', { name: 'About this workspace' });
    await expect(dialog).toHaveAccessibleDescription('A shared home for project notes and decisions.');
    await expect(within(dialog).getByRole('button', { name: 'Got it' })).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect(within(dialog).getByRole('button', { name: 'Close dialog' })).toHaveFocus();
    await userEvent.tab();
    await expect(within(dialog).getByRole('button', { name: 'Got it' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(trigger).toHaveFocus());
  },
};
export const ControlledConfirmation: Story = {
  render: () => <ConfirmationDialog />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    const trigger = canvas.getByRole('button', { name: 'Review archive' });
    await userEvent.click(trigger);
    const dialog = await body.findByRole('dialog', { name: 'Archive Spring launch?' });
    await expect(within(dialog).getByRole('button', { name: 'Cancel' })).toHaveFocus();
    await userEvent.click(within(dialog).getByRole('button', { name: 'Archive project' }));
    await expect(canvas.getByRole('status')).toHaveTextContent('Spring launch archived locally.');
    await expect(trigger).toHaveFocus();
    await userEvent.click(canvas.getByRole('button', { name: 'Restore project' }));
    await expect(canvas.getByRole('status')).toHaveTextContent('Spring launch is active.');
  },
};
export const Dark: Story = { globals: { theme: 'dark' } };
export const LongContent: Story = {
  render: () => <Dialog><DialogTrigger>Read project notes</DialogTrigger><DialogContent><DialogTitle>Project notes</DialogTitle><DialogDescription>A long document scrolls inside the panel.</DialogDescription>{Array.from({ length: 30 }, (_, i) => <p key={i}>Note {i + 1}: Keep the workspace useful and accessible to everyone.</p>)}</DialogContent></Dialog>,
};
export const InitiallyOpen: Story = {
  render: () => <Dialog defaultOpen><DialogTrigger>Reopen information</DialogTrigger><DialogContent><DialogTitle>Welcome</DialogTitle><DialogDescription>This uncontrolled dialog starts open.</DialogDescription></DialogContent></Dialog>,
};
