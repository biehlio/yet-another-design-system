import { useId, useRef } from 'react';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useArgs } from 'storybook/preview-api';
import { expect, userEvent, within } from 'storybook/test';
import { Textarea, type TextareaProps } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { TextareaPlayground } from '@/components/textarea-playground';
import { TextareaFormExample, TextareaHelperExample, TextareaCustomizationExample } from '@/components/textarea-examples';

const meta = {
  title: 'Components/Textarea',
  tags: ['autodocs'],
  component: Textarea,
  args: { value: 'First line\nSecond line', disabled: false, readOnly: false, 'aria-invalid': false },
  argTypes: {
    value: { control: 'text' }, rows: { control: { type: 'number', min: 1 } },
    disabled: { control: 'boolean' }, readOnly: { control: 'boolean' },
    'aria-invalid': { control: 'boolean' }, onChange: { control: false },
  },
  render: function LabeledTextarea(args) {
    const id = useId();
    const [current, updateArgs] = useArgs<TextareaProps>();
    return <div className="grid gap-3 w-full max-w-sm">
      <Label htmlFor={id}>Message</Label>
      <Textarea {...args} id={id} value={current.value} onChange={event => updateArgs({ value: event.target.value })}
        aria-describedby={args['aria-invalid'] ? `${id}-error` : undefined} />
      {args['aria-invalid'] && <p id={`${id}-error`}>Explain what needs correcting.</p>}
    </div>;
  },
  parameters: { docs: { description: { component: 'A native multiline field with three default rows, vertical manual resizing and fixed-height scrolling. Compose labels and errors outside the primitive. Native props/ref, forms, validation and reset retain their browser semantics. No autosize or counter API.' } } },
} satisfies Meta<typeof Textarea>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Multiline: Story = {};
export const Placeholder: Story = { args: { value: '', placeholder: 'Write a message' } };
export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvasElement }) => {
    const field = within(canvasElement).getByRole('textbox', { name: 'Message' });
    await expect(field).toBeDisabled();
    await userEvent.tab();
    await expect(field).not.toHaveFocus();
    await expect(field).toHaveValue('First line\nSecond line');
  },
};
export const ReadOnly: Story = {
  args: { readOnly: true },
  play: async ({ canvasElement }) => {
    const field = within(canvasElement).getByRole('textbox', { name: 'Message' });
    await userEvent.tab();
    await expect(field).toHaveFocus();
    await userEvent.keyboard('ignored');
    await expect(field).toHaveValue('First line\nSecond line');
  },
};
export const Invalid: Story = { args: { 'aria-invalid': true } };
export const KeyboardAndRef: Story = {
  parameters: { controls: { disable: true } },
  render: function RefExample() {
    const id = useId();
    const ref = useRef<HTMLTextAreaElement>(null);
    return <div className="grid gap-3 w-full max-w-sm">
      <Button type="button" onClick={() => ref.current?.focus()}>Focus message</Button>
      <Label htmlFor={id}>Message</Label><Textarea id={id} ref={ref} defaultValue="Original message" />
    </div>;
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    const field = canvas.getByRole('textbox', { name: 'Message' });
    await expect(field).toHaveFocus();
    await expect(getComputedStyle(field).outlineWidth).toBe('2px');
    await userEvent.clear(field);
    await userEvent.type(field, 'First{Enter}Second');
    await expect(field).toHaveValue('First\nSecond');
  },
};
export const HelperAndError: Story = {
  parameters: { controls: { disable: true } }, render: () => <TextareaHelperExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole('textbox');
    await expect(field).toHaveAttribute('aria-invalid', 'true');
    await userEvent.type(field, 'Useful details');
    await expect(field).not.toHaveAttribute('aria-invalid');
    await expect(canvas.queryByText('Write a message before continuing.')).not.toBeInTheDocument();
  },
};
export const NativeForm: Story = {
  parameters: { controls: { disable: true } }, render: () => <TextareaFormExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole('textbox', { name: 'Message (required)' });
    await userEvent.type(field, 'First{Enter}Second');
    await expect(canvas.getByRole('status')).toHaveTextContent('');
    await userEvent.type(canvas.getByRole('textbox', { name: 'Additional context' }), 'Outside');
    await userEvent.click(canvas.getByRole('button', { name: 'Send message' }));
    await expect(canvas.getByRole('status')).toHaveTextContent('{"message":"First\\nSecond","context":"Outside"}');
    await userEvent.click(canvas.getByRole('button', { name: 'Reset form' }));
    await expect(field).toHaveValue('');
    await expect(canvas.getByRole('textbox', { name: 'Additional context' })).toHaveValue('');
  },
};
export const Sizing: Story = {
  parameters: { controls: { disable: true } }, render: () => <TextareaCustomizationExample />,
  play: async ({ canvasElement }) => {
    const field = within(canvasElement).getByRole('textbox');
    await expect(field).toHaveAttribute('rows', '5');
    await expect(getComputedStyle(field).resize).toBe('none');
  },
};
export const Playground: Story = {
  parameters: { controls: { disable: true } }, render: () => <TextareaPlayground />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole('textbox', { name: 'Message' });
    await userEvent.clear(field);
    await userEvent.type(field, 'First{Enter}Second');
    await expect(field).toHaveValue('First\nSecond');
    await userEvent.click(canvas.getByRole('button', { name: /(?=.*\bField state\b)(?=.*\bEditable\b)/ }));
    await userEvent.click(within(canvasElement.ownerDocument.body).getByRole('menuitemradio', { name: 'Read only' }));
    await userEvent.type(field, 'ignored');
    await expect(field).toHaveValue('First\nSecond');
    await userEvent.click(canvas.getByRole('button', { name: 'Expand sample' }));
    await expect(canvas.getByRole('region', { name: 'React sample' })).toHaveTextContent('readOnly');
    await userEvent.click(canvas.getByRole('button', { name: 'Reset playground' }));
    await expect(field).toHaveValue('Tell us about your project.\nInclude any useful details.');
  },
};
export const Dark: Story = { globals: { theme: 'dark' } };
