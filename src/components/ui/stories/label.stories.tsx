import { useId, useRef } from 'react';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, within } from 'storybook/test';
import { Label } from '@/components/ui/label';
import { LabelUsage, LabelRequired, LabelCustomization } from '@/components/label-examples';

const meta = {
  title: 'Components/Label',
  component: Label,
  tags: ['autodocs'],
  parameters: {
    controls: { disable: true },
    docs: { description: { component: 'A native label with scoped light/dark typography. htmlFor associates it with a control; keyboard interaction belongs to that control. Native props and HTMLLabelElement refs are preserved. No disabled, loading or variant API.' } },
  },
  render: () => <LabelUsage />,
} satisfies Meta<typeof Label>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Usage: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('textbox', { name: 'Display name' });
    await userEvent.click(canvas.getByText('Display name'));
    await expect(input).toHaveFocus();
    await userEvent.keyboard('Ada');
    await expect(input).toHaveValue('Ada');
    await userEvent.tab({ shift: true });
    await userEvent.tab();
    await expect(input).toHaveFocus();
  },
};
export const RequiredAndHelperText: Story = {
  render: () => <LabelRequired />,
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox', { name: 'Email (required)' });
    await expect(input).toBeRequired();
    await expect(input).toHaveAccessibleDescription('We only use this address for account updates.');
  },
};
export const Customization: Story = { render: () => <LabelCustomization /> };
export const NativePropsAndRef: Story = {
  render: function NativeLabel() {
    const id = useId();
    const ref = useRef<HTMLLabelElement>(null);
    return <div style={{ display: 'grid', gap: '0.5rem' }}>
      <Label ref={ref} htmlFor={id} title="Native title" data-native-label="true" onClick={() => {
        if (ref.current?.control) ref.current.control.setAttribute('data-label-clicked', 'true');
      }}>Native name</Label>
      <input id={id} type="text" />
    </div>;
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('textbox', { name: 'Native name' });
    const label = canvas.getByText('Native name');
    await expect(label).toHaveAttribute('title', 'Native title');
    await expect(label).toHaveAttribute('data-native-label', 'true');
    await userEvent.click(label);
    await expect(input).toHaveFocus();
    await expect(input).toHaveAttribute('data-label-clicked', 'true');
  },
};
export const Dark: Story = { ...Usage, globals: { theme: 'dark' } };
