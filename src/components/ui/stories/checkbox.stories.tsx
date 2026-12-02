import { useId, type ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useArgs } from 'storybook/preview-api';
import { expect, fn, userEvent, within } from 'storybook/test';
import { Checkbox } from '@/components/ui/checkbox';
import { CheckboxCustomization, CheckboxForm, CheckboxSelectAll } from '@/components/checkbox-examples';

const meta = {
  title: 'Components/Checkbox',
  tags: ['autodocs'],
  component: Checkbox,
  args: { checked: false, disabled: false, onCheckedChange: fn() },
  argTypes: {
    checked: { control: 'select', options: [false, true, 'indeterminate'] },
    disabled: { control: 'boolean' },
    defaultChecked: { control: false },
    onCheckedChange: { control: false },
  },
  render: function LabeledCheckbox(args) {
    const id = useId();
    const [current, updateArgs] = useArgs<ComponentProps<typeof Checkbox>>();
    return <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <Checkbox {...args} id={id} checked={current.checked} onCheckedChange={checked => {
        args.onCheckedChange?.(checked);
        updateArgs({ checked });
      }} />
      <label htmlFor={id}>Email me product updates</label>
    </div>;
  },
  parameters: {
    docs: { description: { component: 'A standalone Radix Checkbox with scoped CSS and native labels. Space toggles; Enter does not. Controlled/defaultChecked, mixed, disabled and native form behavior are supported. No global theme or Label package required.' } },
  },
} satisfies Meta<typeof Checkbox>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Unchecked: Story = {};
export const Checked: Story = { args: { checked: true } };
export const Indeterminate: Story = {
  args: { checked: 'indeterminate' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const checkbox = canvas.getByRole('checkbox');
    await expect(checkbox).toHaveAttribute('aria-checked', 'mixed');
    await userEvent.click(canvas.getByText('Email me product updates'));
    await expect(checkbox).toBeChecked();
  },
};
export const DisabledUnchecked: Story = {
  args: { disabled: true, checked: false, onCheckedChange: fn() },
  play: async ({ canvasElement, args }) => {
    const checkbox = within(canvasElement).getByRole('checkbox');
    await expect(checkbox).toBeDisabled();
    await userEvent.click(within(canvasElement).getByText('Email me product updates'));
    await expect(checkbox).toHaveAttribute('aria-checked', 'false');
    await expect(args.onCheckedChange).not.toHaveBeenCalled();
  },
};
export const DisabledChecked: Story = {
  args: { disabled: true, checked: true, onCheckedChange: fn() },
  play: async ({ canvasElement, args }) => {
    const checkbox = within(canvasElement).getByRole('checkbox');
    await expect(checkbox).toBeDisabled();
    await userEvent.click(checkbox);
    await expect(checkbox).toBeChecked();
    await expect(args.onCheckedChange).not.toHaveBeenCalled();
  },
};
export const DisabledIndeterminate: Story = {
  args: { disabled: true, checked: 'indeterminate', onCheckedChange: fn() },
  play: async ({ canvasElement, args }) => {
    const checkbox = within(canvasElement).getByRole('checkbox');
    await expect(checkbox).toBeDisabled();
    await userEvent.click(checkbox);
    await expect(checkbox).toHaveAttribute('aria-checked', 'mixed');
    await expect(args.onCheckedChange).not.toHaveBeenCalled();
  },
};
export const KeyboardFocus: Story = {
  play: async ({ canvasElement }) => {
    const checkbox = within(canvasElement).getByRole('checkbox');
    await userEvent.tab();
    await expect(checkbox).toHaveFocus();
    await expect(getComputedStyle(checkbox).outlineWidth).toBe('2px');
    await userEvent.keyboard(' ');
    await expect(checkbox).toBeChecked();
    await userEvent.keyboard('{Enter}');
    await expect(checkbox).toBeChecked();
  },
};
export const Uncontrolled: Story = {
  render: () => <label style={{ display: 'flex', alignItems: 'center', gap: 12 }}><Checkbox defaultChecked />Weekly newsletter</label>,
  play: async ({ canvasElement }) => {
    const checkbox = within(canvasElement).getByRole('checkbox');
    await expect(checkbox).toBeChecked();
    await userEvent.click(checkbox);
    await expect(checkbox).not.toBeChecked();
  },
};
export const SelectAll: Story = {
  render: () => <CheckboxSelectAll />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const parent = canvas.getByRole('checkbox', { name: 'Select all formats' });
    await expect(parent).toHaveAttribute('aria-checked', 'mixed');
    await userEvent.click(parent);
    for (const checkbox of canvas.getAllByRole('checkbox')) await expect(checkbox).toBeChecked();
    await userEvent.click(parent);
    for (const checkbox of canvas.getAllByRole('checkbox')) await expect(checkbox).not.toBeChecked();
  },
};
export const Forms: Story = {
  render: () => <CheckboxForm />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('checkbox', { name: /Accept terms/ }));
    await userEvent.click(canvas.getByRole('button', { name: 'Save preferences' }));
    await expect(canvas.getByRole('status')).toHaveTextContent('Submitted: [["newsletter","weekly"],["terms","accepted"]]');
    await userEvent.click(canvas.getByRole('button', { name: 'Reset form' }));
    await expect(canvas.getByRole('checkbox', { name: /Accept terms/ })).not.toBeChecked();
  },
};
export const Customization: Story = { render: () => <CheckboxCustomization /> };
export const Dark: Story = { args: { checked: true }, globals: { theme: 'dark' } };
