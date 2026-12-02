import { useId, useRef } from 'react';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useArgs } from 'storybook/preview-api';
import { expect, userEvent, within } from 'storybook/test';
import { Input, type InputProps } from '@/components/ui/input';
import { InputFormExample, InputHelperExample, InputPlayground } from '@/components/input-examples';

const meta = {
  title: 'Components/Input',
  tags: ['autodocs'],
  component: Input,
  args: { type: 'email', value: 'hello@example.com', disabled: false, readOnly: false, 'aria-invalid': false },
  argTypes: {
    type: { control: false },
    value: { control: 'text' },
    disabled: { control: 'boolean' },
    readOnly: { control: 'boolean' },
    'aria-invalid': { control: 'boolean' },
    onChange: { control: false },
  },
  render: function LabeledInput(args) {
    const id = useId();
    const [current, updateArgs] = useArgs<InputProps>();
    return <div style={{ display: 'grid', gap: '0.75rem', width: '100%', maxWidth: '24rem' }}>
      <label htmlFor={id}>Email</label>
      <Input {...args} id={id} value={current.value} onChange={event => updateArgs({ value: event.target.value })} aria-describedby={args['aria-invalid'] ? `${id}-error` : undefined} />
      {args['aria-invalid'] && <p id={`${id}-error`}>Enter a valid email address.</p>}
    </div>;
  },
  parameters: { docs: { description: { component: 'A native input with scoped CSS and a forwarded HTMLInputElement ref. Pair it with a native label and connected helper/error text. Controlled and uncontrolled values, browser constraints and form submission keep their native semantics; no form library or theme install is required.' } } },
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Email: Story = {};
export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox', { name: 'Email' });
    await expect(input).toBeDisabled();
    await userEvent.tab();
    await expect(input).not.toHaveFocus();
    await userEvent.type(input, 'ignored');
    await expect(input).toHaveValue('hello@example.com');
  },
};
export const ReadOnly: Story = {
  args: { readOnly: true },
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox', { name: 'Email' });
    await userEvent.tab();
    await expect(input).toHaveFocus();
    await userEvent.keyboard('ignored');
    await expect(input).toHaveValue('hello@example.com');
  },
};
export const Invalid: Story = { args: { value: 'not-an-email', 'aria-invalid': true } };
export const KeyboardAndRef: Story = {
  parameters: { controls: { disable: true } },
  render: function RefExample() {
    const id = useId();
    const ref = useRef<HTMLInputElement>(null);
    return <div style={{ display: 'grid', gap: '1rem', maxWidth: '24rem' }}>
      <button type="button" onClick={() => ref.current?.focus()}>Focus email</button>
      <label htmlFor={id}>Email</label><Input id={id} ref={ref} type="email" defaultValue="reader@example.com" />
    </div>;
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    const input = canvas.getByRole('textbox', { name: 'Email' });
    await expect(input).toHaveFocus();
    await expect(getComputedStyle(input).outlineWidth).toBe('2px');
    await userEvent.clear(input);
    await userEvent.type(input, 'new@example.com');
    await expect(input).toHaveValue('new@example.com');
  },
};
export const HelperAndError: Story = {
  parameters: { controls: { disable: true } },
  render: () => <InputHelperExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('textbox', { name: 'Contact email (required)' });
    await expect(input).toHaveAttribute('aria-invalid', 'true');
    await userEvent.clear(input);
    await userEvent.type(input, 'new@example.com');
    await expect(input).not.toHaveAttribute('aria-invalid');
    await expect(canvas.queryByText('Enter a valid email address.')).not.toBeInTheDocument();
  },
};
export const NativeForm: Story = {
  parameters: { controls: { disable: true } },
  render: () => <InputFormExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('textbox', { name: 'Newsletter email (required)' });
    await userEvent.clear(input);
    await userEvent.type(input, 'subscriber@example.com{Enter}');
    await expect(canvas.getByRole('status')).toHaveTextContent('Submitted locally: subscriber@example.com');
    await userEvent.click(canvas.getByRole('button', { name: 'Reset form' }));
    await expect(input).toHaveValue('reader@example.com');
    await expect(canvas.getByRole('status')).toHaveTextContent('');
  },
};
export const Playground: Story = { parameters: { controls: { disable: true } }, render: () => <InputPlayground /> };
export const Dark: Story = { globals: { theme: 'dark' } };
