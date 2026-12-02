import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, within } from 'storybook/test';
import { NotificationDemo } from './notification-demo';

const meta = {
  title: 'Examples/Notification Card',
  tags: ['autodocs'],
  component: NotificationDemo,
  parameters: {
    controls: { disable: true },
    docs: { description: { component: 'The same live composition used on the landing page: the launch Button, Card and Switch together. This example is not a fourth registry item. Try the switch, mark messages as read, then reset. Figma handoff is deferred; these stories document the code-side behavior only.' } },
  },
} satisfies Meta<typeof NotificationDemo>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Dark: Story = { globals: { theme: 'dark' } };

export const Interaction: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const toggle = canvas.getByRole('switch', { name: 'Push notifications' });
    const reset = canvas.getByRole('button', { name: 'Reset demo' });
    await expect(reset).toBeDisabled();
    await userEvent.click(canvas.getByText('Push notifications', { exact: true }));
    await expect(toggle).toHaveAttribute('aria-checked', 'true');
    await userEvent.click(canvas.getByRole('button', { name: 'Mark all as read' }));
    await expect(canvas.getByRole('status')).toHaveTextContent('You have no unread messages.');
    await expect(canvas.getByRole('button', { name: 'All messages read' })).toBeDisabled();
    await userEvent.click(reset);
    await expect(toggle).toHaveAttribute('aria-checked', 'false');
    await expect(canvas.getByRole('status')).toHaveTextContent('You have 3 unread messages.');
    await expect(reset).toBeDisabled();
  },
};

export const Keyboard: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const toggle = canvas.getByRole('switch', { name: 'Push notifications' });
    await userEvent.tab();
    await expect(toggle).toHaveFocus();
    await userEvent.keyboard(' ');
    await expect(toggle).toHaveAttribute('aria-checked', 'true');
    await userEvent.tab();
    const read = canvas.getByRole('button', { name: 'Mark all as read' });
    await expect(read).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(canvas.getByRole('button', { name: 'All messages read' })).toBeDisabled();
    const reset = canvas.getByRole('button', { name: 'Reset demo' });
    await expect(reset).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(toggle).toHaveAttribute('aria-checked', 'false');
    await expect(canvas.getByRole('status')).toHaveTextContent('You have 3 unread messages.');
    await expect(toggle).toHaveFocus();
  },
};
