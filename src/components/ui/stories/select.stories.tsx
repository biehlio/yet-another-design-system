import { useId, useRef, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, within } from 'storybook/test';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select';
import { SelectOptions, SelectFormExample, SelectRefExample, SelectPlayground } from '@/components/select-examples';

const meta = {
  title: 'Components/Select',
  tags: ['autodocs'],
  component: Select,
  args: { disabled: false },
  argTypes: { disabled: { control: 'boolean' } },
  render: function Example(args) {
    const id = useId();
    return <div style={{ width: '100%', maxWidth: '24rem', display: 'grid', gap: '.75rem' }}>
      <label htmlFor={id}>Produce</label>
      <Select {...args}><SelectTrigger id={id}><SelectValue placeholder="Choose produce" /></SelectTrigger><SelectContent><SelectOptions /></SelectContent></Select>
    </div>;
  },
  parameters: { docs: { description: { component: 'Single-choice Radix Select with scoped portal themes. Trigger ref targets a button. Native form reset restores the initial value in Radix 2.4.1; controlled consumers must accept onValueChange or restore state in onReset. Prefer Native Select for platform pickers. No search or multiselect.' } } },
} satisfies Meta<typeof Select>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Placeholder: Story = {};
export const GroupedOptions: Story = {
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole('combobox');
    trigger.focus();
    await userEvent.keyboard('{ArrowDown}');
    const body = within(document.body);
    await expect(body.getByRole('group', { name: 'Fruit' })).toBeInTheDocument();
    await expect(body.getByRole('option', { name: 'Blueberry (unavailable)' })).toHaveAttribute('data-disabled');
    await userEvent.keyboard('{Home}{ArrowDown}{ArrowDown}');
    await expect(body.getByRole('option', { name: 'Carrot' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    await expect(trigger).toHaveFocus();
    await expect(trigger).toHaveTextContent('Choose produce');
  },
};
export const KeyboardAndRef: Story = {
  render: function KeyboardExample() {
    const id = useId();
    const ref = useRef<HTMLButtonElement>(null);
    return <div style={{ maxWidth: '24rem' }}><button type="button" onClick={() => ref.current?.focus()}>Focus select</button><label htmlFor={id}>Produce</label>
      <Select><SelectTrigger ref={ref} id={id}><SelectValue placeholder="Choose produce" /></SelectTrigger><SelectContent><SelectOptions /></SelectContent></Select>
    </div>;
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Focus select' }));
    const trigger = canvas.getByRole('combobox');
    await expect(trigger).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await userEvent.keyboard('ban');
    await expect(within(document.body).getByRole('option', { name: 'Banana' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(trigger).toHaveTextContent('Banana');
    await expect(trigger).toHaveFocus();
  },
};
export const Disabled: Story = {
  args: { disabled: true, defaultValue: 'apple' },
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole('combobox');
    await expect(trigger).toBeDisabled();
    await userEvent.tab();
    await expect(trigger).not.toHaveFocus();
  },
};
export const Invalid: Story = { render: () => <SelectRefExample /> };
export const NativeForm: Story = {
  render: () => <SelectFormExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole('combobox');
    trigger.focus();
    await userEvent.keyboard('{ArrowDown}{End}{Enter}');
    await expect(trigger).toHaveTextContent('Pepper');
    await userEvent.click(canvas.getByRole('button', { name: 'Save choice' }));
    await expect(canvas.getByRole('status')).toHaveTextContent('Submitted locally: pepper');
    await userEvent.click(canvas.getByRole('button', { name: 'Reset form' }));
    await expect(trigger).toHaveTextContent('Apple');
  },
};
export const Controlled: Story = {
  render: function ControlledExample() {
    const [value, setValue] = useState('banana');
    const id = useId();
    return <form style={{ maxWidth: '24rem' }} onReset={() => setValue('banana')}>
      <label htmlFor={id}>Controlled produce</label>
      <Select name="produce" value={value} onValueChange={setValue}><SelectTrigger id={id}><SelectValue placeholder="Choose produce" /></SelectTrigger><SelectContent><SelectOptions /></SelectContent></Select>
      <p role="status">{value || 'none'}</p><button type="button" onClick={() => setValue('')}>Clear</button><button type="reset">Reset</button>
    </form>;
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Clear' }));
    await expect(canvas.getByRole('combobox')).toHaveTextContent('Choose produce');
    await userEvent.click(canvas.getByRole('button', { name: 'Reset' }));
    await expect(canvas.getByRole('combobox')).toHaveTextContent('Banana');
  },
};
export const ScopedPortal: Story = {
  render: () => <div className="dark" style={{ maxWidth: '24rem', padding: '1rem' }}><label htmlFor="scoped-select">Scoped produce</label><Select><SelectTrigger id="scoped-select"><SelectValue placeholder="Choose produce" /></SelectTrigger><SelectContent><SelectItem value="apple">Apple</SelectItem></SelectContent></Select></div>,
};
export const LongList: Story = {
  render: () => <div style={{ maxWidth: '24rem' }}><label htmlFor="long-select">Number</label><Select><SelectTrigger id="long-select"><SelectValue placeholder="Choose a number" /></SelectTrigger><SelectContent>{Array.from({ length: 40 }, (_, index) => <SelectItem key={index} value={String(index + 1)}>Option {index + 1}</SelectItem>)}</SelectContent></Select></div>,
  play: async ({ canvasElement }) => {
    const trigger = within(canvasElement).getByRole('combobox');
    trigger.focus();
    await userEvent.keyboard('{ArrowDown}{End}');
    const last = within(document.body).getByRole('option', { name: /^Option 40$/ });
    await expect(last).toHaveFocus();
    await expect(last).toBeVisible();
    await userEvent.keyboard('{Enter}');
    await expect(trigger).toHaveTextContent('Option 40');
  },
};
export const ItemAligned: Story = {
  render: () => <div style={{ maxWidth: '24rem' }}><label htmlFor="aligned-select">Aligned produce</label><Select defaultValue="banana"><SelectTrigger id="aligned-select"><SelectValue /></SelectTrigger><SelectContent position="item-aligned"><SelectOptions /></SelectContent></Select></div>,
};
export const Playground: Story = { render: () => <SelectPlayground /> };
export const Dark: Story = { globals: { theme: 'dark' } };
