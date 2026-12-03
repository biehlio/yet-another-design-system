import { useRef } from 'react';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, within } from 'storybook/test';
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput, InputGroupText } from '@/components/ui/input-group';
import { InputGroupFormExample, InputGroupPlayground, InputGroupPrefixExample } from '@/components/input-group-examples';

const meta = {
  title: 'Components/Input Group',
  component: InputGroup,
  tags: ['autodocs'],
  parameters: { docs: { description: { component: 'Scoped text, icon and native button addons around Input/Textarea. Set native state on the control; disable related actions explicitly. Native props/ref/forms remain unchanged; buttons default to type=button.' } } },
  render: () => <InputGroupPrefixExample />,
} satisfies Meta<typeof InputGroup>;
export default meta;
type Story = StoryObj<typeof meta>;

export const PrefixAndSuffix: Story = {};
export const Playground: Story = {
  render: () => <InputGroupPlayground />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('textbox', { name: 'Search components' });
    await userEvent.clear(input);
    await userEvent.type(input, 'Input');
    await expect(input).toHaveValue('Input');
    const clear = canvas.getByRole('button', { name: 'Clear search' });
    await expect(clear).toHaveAttribute('type', 'button');
    await userEvent.click(clear);
    await expect(input).toHaveValue('');
    await expect(input).toHaveFocus();
  },
};
function StateExample({ disabled = false, readOnly = false, invalid = false }) {
  return <div style={{ maxWidth: '28rem' }}>
    <label htmlFor="state-query">Search components</label>
    <InputGroup>
      <InputGroupAddon><InputGroupText aria-hidden="true">/</InputGroupText></InputGroupAddon>
      <InputGroupInput id="state-query" disabled={disabled} readOnly={readOnly} aria-invalid={invalid || undefined} aria-describedby={invalid ? 'state-error' : undefined} defaultValue="components" />
      <InputGroupAddon align="inline-end"><InputGroupButton disabled={disabled || readOnly}>Search</InputGroupButton></InputGroupAddon>
    </InputGroup>
    {invalid && <p id="state-error">Use a component name.</p>}
  </div>;
}
export const Disabled: Story = {
  render: () => <StateExample disabled />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('textbox');
    await expect(input).toBeDisabled();
    await expect(canvas.getByRole('button', { name: 'Search' })).toBeDisabled();
    await userEvent.tab();
    await expect(input).not.toHaveFocus();
  },
};
export const ReadOnly: Story = {
  render: () => <StateExample readOnly />,
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox');
    await userEvent.tab();
    await expect(input).toHaveFocus();
    await userEvent.keyboard('ignored');
    await expect(input).toHaveValue('components');
  },
};
export const Invalid: Story = { render: () => <StateExample invalid /> };
export const NativeForm: Story = {
  render: () => <InputGroupFormExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const textarea = canvas.getByRole('textbox', { name: 'Message (required)' });
    await userEvent.clear(textarea);
    await userEvent.click(canvas.getByRole('button', { name: 'Send message' }));
    await expect(canvas.getByRole('status')).toHaveTextContent('');
    await userEvent.type(textarea, 'Hello{Enter}again');
    await expect(textarea).toHaveValue('Hello\nagain');
    await userEvent.click(canvas.getByRole('button', { name: 'Focus message' }));
    await expect(textarea).toHaveFocus();
    await expect(canvas.getByRole('status')).toHaveTextContent('');
    await userEvent.click(canvas.getByRole('button', { name: 'Send message' }));
    await expect(canvas.getByRole('status')).toHaveTextContent('Submitted locally: Hello again');
    await userEvent.click(canvas.getByRole('button', { name: 'Reset form' }));
    await expect(textarea).toHaveValue('Hello team');
    await expect(canvas.getByRole('status')).toHaveTextContent('');
  },
};
export const KeyboardAndRef: Story = {
  render: function RefExample() {
    const ref = useRef<HTMLInputElement>(null);
    return <div style={{ maxWidth: '28rem' }}>
      <button type="button" onClick={() => ref.current?.focus()}>Focus input ref</button>
      <label htmlFor="ref-query">Query</label>
      <InputGroup><InputGroupInput id="ref-query" ref={ref} defaultValue="original" /><InputGroupAddon align="inline-end"><InputGroupButton>Action</InputGroupButton></InputGroupAddon></InputGroup>
    </div>;
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    const input = canvas.getByRole('textbox', { name: 'Query' });
    await expect(input).toHaveFocus();
    await expect(getComputedStyle(input.parentElement!).outlineWidth).toBe('2px');
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Action' })).toHaveFocus();
    await userEvent.keyboard('{Shift>}{Tab}{/Shift}');
    await expect(input).toHaveFocus();
  },
};
export const Dark: Story = { globals: { theme: 'dark' } };
