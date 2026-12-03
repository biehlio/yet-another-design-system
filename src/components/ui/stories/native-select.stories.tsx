import { useId, useRef, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, within } from 'storybook/test';
import { NativeSelectGroupsExample, NativeSelectHelperExample, NativeSelectFormExample, NativeSelectMultipleExample, NativeSelectPlayground } from '@/components/native-select-examples';
import { NativeSelect } from '@/components/ui/native-select';

const meta = {
  title: 'Components/Native Select',
  tags: ['autodocs'],
  component: NativeSelect,
  args: { disabled: false, 'aria-invalid': false },
  render: function LabeledSelect(args) {
    const id = useId();
    const [value, setValue] = useState('todo');
    return <div style={{ display: 'grid', gap: '.75rem', width: '100%', maxWidth: '24rem' }}>
      <label htmlFor={id}>Status</label>
      <NativeSelect {...args} id={id} value={value} onChange={event => setValue(event.target.value)} aria-describedby={args['aria-invalid'] ? `${id}-error` : undefined}>
        <option value="todo">To do</option><option value="doing">In progress</option><option value="done">Done</option>
      </NativeSelect>
      {args['aria-invalid'] && <p id={`${id}-error`}>Choose an available status.</p>}
    </div>;
  },
  parameters: { docs: { description: { component: 'A thin native select with a forwarded HTMLSelectElement ref, native numeric size/multiple and external labels. The browser owns the option popup. No custom size variants.' } } },
} satisfies Meta<typeof NativeSelect>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Status: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const select = canvas.getByRole('combobox', { name: 'Status' });
    await userEvent.click(canvas.getByText('Status', { selector: 'label' }));
    await expect(select).toHaveFocus();
    await userEvent.selectOptions(select, 'done');
    await expect(select).toHaveValue('done');
  },
};
export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvasElement }) => {
    const select = within(canvasElement).getByRole('combobox');
    await expect(select).toBeDisabled();
    await userEvent.tab();
    await expect(select).not.toHaveFocus();
  },
};
export const Invalid: Story = { args: { 'aria-invalid': true } };
export const KeyboardAndRef: Story = {
  render: function RefExample() {
    const id = useId();
    const ref = useRef<HTMLSelectElement>(null);
    return <div style={{ display: 'grid', gap: '1rem', maxWidth: '24rem' }}>
      <button type="button" onClick={() => ref.current?.focus()}>Focus status</button>
      <label htmlFor={id}>Status</label>
      <NativeSelect id={id} ref={ref} defaultValue="todo"><option value="todo">To do</option><option value="done">Done</option></NativeSelect>
    </div>;
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    const select = canvas.getByRole('combobox');
    await expect(select).toHaveFocus();
    await expect(getComputedStyle(select).outlineWidth).toBe('2px');
    await userEvent.selectOptions(select, 'done');
    await expect(select).toHaveValue('done');
  },
};
export const Dark: Story = { globals: { theme: 'dark' } };

export const GroupsAndDisabledOptions: Story = {
  render: () => <NativeSelectGroupsExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const select = canvas.getByRole('combobox', { name: 'Department' });
    await expect(canvas.getByRole('group', { name: 'Operations' })).toBeDisabled();
    await expect(canvas.getByRole('option', { name: 'Security (unavailable)' })).toBeDisabled();
    await userEvent.selectOptions(select, 'design');
    await expect(select).toHaveValue('design');
  },
};
export const HelperAndError: Story = {
  render: () => <NativeSelectHelperExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const select = canvas.getByRole('combobox', { name: 'Role (required)' });
    await expect(select).toHaveAttribute('aria-invalid', 'true');
    await expect(select).toHaveAccessibleDescription('Choose the access needed for this project. Choose a role.');
    await userEvent.selectOptions(select, 'editor');
    await expect(select).not.toHaveAttribute('aria-invalid');
    await expect(canvas.queryByText('Choose a role.')).not.toBeInTheDocument();
  },
};
export const NativeForm: Story = {
  render: () => <NativeSelectFormExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const select = canvas.getByRole('combobox', { name: 'Priority (required)' });
    await userEvent.selectOptions(select, 'high');
    await userEvent.click(canvas.getByRole('button', { name: 'Save priority' }));
    await expect(canvas.getByRole('status')).toHaveTextContent('Submitted locally: high');
    await userEvent.click(canvas.getByRole('button', { name: 'Reset form' }));
    await expect(select).toHaveValue('normal');
    await expect(canvas.getByRole('status')).toHaveTextContent('');
  },
};
export const NativeSizeAndMultiple: Story = {
  render: () => <NativeSelectMultipleExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const select = canvas.getByRole('listbox', { name: 'Topics' });
    await expect(select).toHaveAttribute('size', '4');
    await expect(select).toHaveAttribute('multiple');
    await userEvent.selectOptions(select, ['design', 'engineering']);
    await expect(select).toHaveValue(['design', 'engineering']);
    await userEvent.click(canvas.getByRole('button', { name: 'Show topics' }));
    await expect(canvas.getByRole('status')).toHaveTextContent('design, engineering');
    await userEvent.click(canvas.getByRole('button', { name: 'Reset topics' }));
    await expect(select).toHaveValue(['design']);
  },
};
export const Playground: Story = { render: () => <NativeSelectPlayground /> };
