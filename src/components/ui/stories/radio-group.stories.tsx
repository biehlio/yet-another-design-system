import { useId, useRef } from 'react';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useArgs } from 'storybook/preview-api';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { RadioGroup, RadioGroupItem, type RadioGroupProps } from '@/components/ui/radio-group';
import { RadioGroupFormExample, RadioGroupHelperExample, RadioGroupPlayground } from '@/components/radio-group-examples';

const meta = {
  title: 'Components/Radio Group',
  tags: ['autodocs'],
  component: RadioGroup,
  args: { value: 'standard', orientation: 'vertical', disabled: false, 'aria-invalid': false },
  argTypes: { value: { control: 'text' }, orientation: { control: 'inline-radio', options: ['vertical', 'horizontal'] }, disabled: { control: 'boolean' }, 'aria-invalid': { control: 'boolean' }, onValueChange: { control: false } },
  render: function Selection(args) {
    const id = useId();
    const [current, updateArgs] = useArgs<RadioGroupProps>();
    return <div style={{ display: 'grid', gap: '0.75rem', width: '100%', maxWidth: '28rem' }}>
      <p id={`${id}-label`}>Delivery speed</p>
      <RadioGroup {...args} value={current.value} onValueChange={value => updateArgs({ value })} aria-labelledby={`${id}-label`} aria-describedby={args['aria-invalid'] ? `${id}-error` : undefined}>
        <div className="flex min-h-11 items-center gap-3"><RadioGroupItem id={`${id}-standard`} value="standard" /><label htmlFor={`${id}-standard`}>Standard</label></div>
        <div className="flex min-h-11 items-center gap-3"><RadioGroupItem id={`${id}-express`} value="express" /><label htmlFor={`${id}-express`}>Express</label></div>
        <div className="flex min-h-11 items-center gap-3"><RadioGroupItem id={`${id}-priority`} value="priority" disabled /><label htmlFor={`${id}-priority`}>Priority (unavailable)</label></div>
      </RadioGroup>
      {args['aria-invalid'] && <p id={`${id}-error`}>This delivery speed is not available for your address.</p>}
    </div>;
  },
  parameters: { docs: { description: { component: 'A thin Radix Root/Item wrapper with scoped CSS, local circular indicator and forwarded div/button refs. Name the group and individually label each item. Values, keyboard navigation, native form constraints and reset remain upstream Radix semantics, verified with 1.5.1.' } } },
} satisfies Meta<typeof RadioGroup>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Selection: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByText('Express', { exact: true }));
    await waitFor(() => expect(canvas.getByRole('radio', { name: 'Express' })).toBeChecked());
    await expect(canvas.getByRole('radio', { name: 'Standard' })).not.toBeChecked();
  },
};
export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvasElement }) => {
    const radios = within(canvasElement).getAllByRole('radio');
    for (const radio of radios) await expect(radio).toBeDisabled();
    await userEvent.tab();
    for (const radio of radios) await expect(radio).not.toHaveFocus();
  },
};
export const Invalid: Story = { args: { 'aria-invalid': true } };
export const Horizontal: Story = { args: { orientation: 'horizontal' } };
export const KeyboardAndRef: Story = {
  parameters: { controls: { disable: true } },
  render: function KeyboardExample() {
    const id = useId();
    const ref = useRef<HTMLButtonElement>(null);
    const root = useRef<HTMLDivElement>(null);
    return <div className="grid gap-4">
      <button type="button" onClick={() => { root.current?.setAttribute('data-ref', 'forwarded'); ref.current?.focus(); }}>Before group</button>
      <p id={`${id}-label`}>Keyboard choice</p>
      <RadioGroup ref={root} aria-labelledby={`${id}-label`} defaultValue="alpha" orientation="vertical">
        <RadioGroupItem ref={ref} value="alpha" aria-label="Alpha" />
        <RadioGroupItem value="beta" disabled aria-label="Beta unavailable" />
        <RadioGroupItem value="charlie" aria-label="Charlie" />
      </RadioGroup>
      <button type="button">After group</button>
    </div>;
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const alpha = canvas.getByRole('radio', { name: 'Alpha' });
    const charlie = canvas.getByRole('radio', { name: 'Charlie' });
    await userEvent.tab(); await userEvent.keyboard('{Enter}');
    await expect(alpha).toHaveFocus();
    await expect(canvas.getByRole('radiogroup')).toHaveAttribute('data-ref', 'forwarded');
    await expect(getComputedStyle(alpha).outlineWidth).toBe('2px');
    await userEvent.keyboard('{ArrowDown>}');
    await waitFor(() => expect(charlie).toBeChecked());
    await userEvent.keyboard('{/ArrowDown}');
    await expect(charlie).toHaveFocus();
    await userEvent.tab(); await expect(canvas.getByRole('button', { name: 'After group' })).toHaveFocus();
    await userEvent.tab({ shift: true }); await expect(charlie).toHaveFocus();
    await userEvent.click(canvas.getByRole('button', { name: 'Before group' }));
    await userEvent.keyboard(' '); await expect(alpha).toBeChecked();
    await expect(charlie).not.toBeChecked();
  },
};
export const HelperAndError: Story = {
  parameters: { controls: { disable: true } },
  render: () => <RadioGroupHelperExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const group = canvas.getByRole('radiogroup');
    await expect(group).toHaveAttribute('aria-invalid', 'true');
    await expect(group).toHaveAccessibleDescription('Standard arrives in 3–5 working days; Express in 1–2. Choose a delivery speed.');
    await userEvent.click(canvas.getByRole('radio', { name: 'Express' }));
    await expect(group).not.toHaveAttribute('aria-invalid');
    await expect(canvas.queryByText('Choose a delivery speed.')).not.toBeInTheDocument();
  },
};
export const NativeForm: Story = {
  parameters: { controls: { disable: true } },
  render: () => <RadioGroupFormExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('radio', { name: 'Express' }));
    await userEvent.click(canvas.getByRole('button', { name: 'Save delivery' }));
    await expect(canvas.getByRole('status')).toHaveTextContent('Submitted locally: express');
    await userEvent.click(canvas.getByRole('button', { name: 'Reset form' }));
    await expect(canvas.getByRole('radio', { name: 'Standard' })).toBeChecked();
    await expect(canvas.getByRole('status')).toHaveTextContent('');
  },
};
export const Playground: Story = { parameters: { controls: { disable: true } }, render: () => <RadioGroupPlayground /> };
export const Dark: Story = { globals: { theme: 'dark' } };
