import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, within } from 'storybook/test';
import { SwitchPlayground } from './switch-playground';

const meta = {
  title: 'Documentation/Switch playground',
  component: SwitchPlayground,
  tags: ['autodocs'],
} satisfies Meta<typeof SwitchPlayground>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const playground = within(
      canvas.getByRole('region', { name: 'Usage playground' }),
    );
    const preview = within(
      playground.getByRole('region', { name: 'Live preview' }),
    );
    const toggle = preview.getByRole('switch', { name: 'Push notifications' });
    const checked = playground.getByRole('checkbox', { name: 'Checked' });
    const disabled = playground.getByRole('checkbox', { name: 'Disabled' });
    await userEvent.click(checked);
    await expect(toggle).toHaveAttribute('aria-checked', 'true');
    await userEvent.click(
      preview.getByText('Push notifications', { exact: true }),
    );
    await expect(checked).not.toBeChecked();
    await userEvent.keyboard(' ');
    await expect(toggle).toHaveAttribute('aria-checked', 'true');
    await expect(checked).toBeChecked();
    await expect(getComputedStyle(toggle).outlineWidth).toBe('2px');
    await userEvent.keyboard('{Enter}');
    await expect(checked).not.toBeChecked();
    for (const on of [false, true]) {
      if (on) await userEvent.click(checked);
      await userEvent.click(disabled);
      await userEvent.click(
        preview.getByText('Push notifications', { exact: true }),
      );
      await expect(toggle).toBeDisabled();
      await expect(toggle).toHaveAttribute('aria-checked', String(on));
      await userEvent.click(disabled);
    }
    await userEvent.clear(playground.getByLabelText('Label', { exact: true }));
    await expect(toggle).toHaveAccessibleName('Push notifications');
    await userEvent.type(
      playground.getByLabelText('Label', { exact: true }),
      'Account updates',
    );
    await userEvent.clear(
      playground.getByLabelText('Description', { exact: true }),
    );
    await userEvent.type(
      playground.getByLabelText('Description', { exact: true }),
      'Only important updates.',
    );
    await expect(toggle).toHaveAccessibleName('Account updates');
    await expect(toggle).toHaveAccessibleDescription('Only important updates.');
    await userEvent.click(playground.getByRole('button', { name: /(?=.*\bLabel position\b)(?=.*\bAfter switch\b)/ }));
    await userEvent.click(within(canvasElement.ownerDocument.body).getByRole('menuitemradio', { name: 'Before switch' }));
    await userEvent.click(
      playground.getByRole('button', { name: 'Expand sample' }),
    );
    const source = playground.getByRole('region', { name: 'React sample' });
    await expect(source).toHaveTextContent('useState(true)');
    await expect(source).toHaveTextContent('onCheckedChange={setChecked}');
    await expect(source).toHaveTextContent('Account updates');
    await userEvent.click(
      playground.getByRole('button', { name: 'Reset playground' }),
    );
    await expect(toggle).toHaveAttribute('aria-checked', 'false');
    await expect(toggle).not.toBeDisabled();
    await expect(toggle).toHaveAccessibleName('Push notifications');
    await expect(toggle).toHaveAccessibleDescription(
      'Receive updates about your account.',
    );
    await expect(checked).not.toBeChecked();
    await expect(disabled).not.toBeChecked();
    await expect(
      playground.getByRole('button', { name: /(?=.*\bLabel position\b)(?=.*\bAfter switch\b)/ }),
    ).toHaveAttribute('data-value', 'end');
    await userEvent.click(
      playground.getByRole('button', { name: 'Collapse sample' }),
    );
  },
};
export const Dark: Story = { ...Default, globals: { theme: 'dark' } };
