import { useId } from 'react';
import type { ComponentProps } from 'react';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useArgs } from 'storybook/preview-api';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { Switch } from '@/components/ui/switch';

type SwitchProps = ComponentProps<typeof Switch>;

const meta = {
  title: 'Components/Switch',
  tags: ['autodocs'],
  component: Switch,
  args: { checked: false, disabled: false, onCheckedChange: fn() },
  argTypes: {
    checked: { control: 'boolean' },
    disabled: { control: 'boolean' },
    defaultChecked: { control: false },
    onCheckedChange: { control: false },
  },
  render: function LabeledSwitch(args) {
    const id = useId();
    const [current, updateArgs] = useArgs<SwitchProps>();
    return <div className="flex flex-wrap items-center gap-3">
      <Switch {...args} id={id} checked={current.checked} onCheckedChange={checked => {
        args.onCheckedChange?.(checked);
        updateArgs({ checked });
      }} />
      <label htmlFor={id}>Push notifications</label>
      <span role="status" className="text-sm">{current.checked ? 'On' : 'Off'}</span>
    </div>;
  },
  parameters: {
    docs: { description: { component: 'A labeled on/off control built with Radix Switch and scoped CSS. The checked control and live preview stay in sync. Space and Enter toggle a focused switch; disabled switches are skipped by Tab. The component also supports uncontrolled use with defaultChecked.' } },
  },
} satisfies Meta<typeof Switch>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Off: Story = {};
export const On: Story = { args: { checked: true } };
export const DisabledOff: Story = {
  args: { disabled: true, checked: false, onCheckedChange: fn() },
  play: async ({ canvasElement, args }) => {
    const toggle = within(canvasElement).getByRole('switch', { name: 'Push notifications' });
    await expect(toggle).toBeDisabled();
    await userEvent.click(toggle);
    await userEvent.tab();
    await expect(toggle).not.toHaveFocus();
    await expect(toggle).toHaveAttribute('aria-checked', 'false');
    await expect(args.onCheckedChange).not.toHaveBeenCalled();
  },
};
export const DisabledOn: Story = {
  ...DisabledOff,
  args: { disabled: true, checked: true, onCheckedChange: fn() },
  play: async ({ canvasElement, args }) => {
    const toggle = within(canvasElement).getByRole('switch', { name: 'Push notifications' });
    await expect(toggle).toBeDisabled();
    await userEvent.click(toggle);
    await expect(toggle).toHaveAttribute('aria-checked', 'true');
    await expect(args.onCheckedChange).not.toHaveBeenCalled();
  },
};
export const KeyboardFocus: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const toggle = canvas.getByRole('switch', { name: 'Push notifications' });
    await userEvent.tab();
    await expect(toggle).toHaveFocus();
    await expect(getComputedStyle(toggle).outlineWidth).toBe('2px');
    await userEvent.keyboard(' ');
    await waitFor(() => expect(toggle).toHaveAttribute('aria-checked', 'true'));
    await expect(canvas.getByRole('status')).toHaveTextContent('On');
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(toggle).toHaveAttribute('aria-checked', 'false'));
  },
};
export const Uncontrolled: Story = {
  args: { defaultChecked: true },
  render: function UncontrolledSwitch(args) {
    const id = useId();
    return <div className="flex items-center gap-3"><Switch id={id} defaultChecked={args.defaultChecked} disabled={args.disabled} /><label htmlFor={id}>Push notifications</label></div>;
  },
  parameters: { controls: { exclude: ['checked'] } },
};
export const Dark: Story = { args: { checked: true }, globals: { theme: 'dark' } };
