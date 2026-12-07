import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, within } from 'storybook/test';
import { useRef, useState } from 'react';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { ToggleGroupCustomizationExample, ToggleGroupPlayground, ToggleGroupUncontrolledExample } from '@/components/toggle-group-examples';

function Items() {
  return <><ToggleGroupItem value="Notes">Notes</ToggleGroupItem><ToggleGroupItem value="Guides" disabled>Guides</ToggleGroupItem><ToggleGroupItem value="Warnings">Warnings</ToggleGroupItem></>;
}
function ControlledExample() {
  const [value, setValue] = useState<string[]>(['Notes']);
  const [events, setEvents] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const item = useRef<HTMLButtonElement>(null);
  return <form onSubmit={event => { event.preventDefault(); throw new Error('Toggle Group submitted'); }}>
    <button type="button" onClick={() => { if (root.current?.tagName !== 'DIV') throw new Error('Root ref missing'); item.current?.focus(); }}>Focus item ref</button>
    <ToggleGroup type="multiple" value={value} onValueChange={setValue} ref={root} aria-label="Controlled layers" title="Root title">
      <ToggleGroupItem value="Notes" ref={item} title="Item title" name="layer" onClick={() => setEvents(value => value + 1)}>Notes</ToggleGroupItem>
      <ToggleGroupItem value="Warnings">Warnings</ToggleGroupItem>
    </ToggleGroup>
    <p role="status">{value.join(',') || 'empty'} / {events}</p>
    <button type="button" onClick={() => setValue([])}>Clear layers</button>
  </form>;
}
const meta = {
  title: 'Components/Toggle Group',
  component: ToggleGroup,
  tags: ['autodocs'],
  args: { type: 'single', 'aria-label': 'Preview layers', defaultValue: 'Notes', orientation: 'horizontal', children: <Items /> },
  argTypes: { type: { control: false }, value: { control: false }, defaultValue: { control: false }, onValueChange: { control: false }, asChild: { control: false }, disabled: { control: 'boolean' }, loop: { control: 'boolean' }, rovingFocus: { control: 'boolean' }, orientation: { control: 'radio', options: ['horizontal', 'vertical'] }, dir: { control: 'radio', options: ['ltr', 'rtl'] } },
  parameters: { docs: { description: { component: 'Radix 1.2.2: single radiogroup/radio aria-checked, multiple toolbar/button aria-pressed. Activation can clear selection; arrows move focus only. No native form serialization. Independent scoped CSS/font, nearest explicit light/dark themes using CSS @scope, no Tailwind/reset/provider or YADS Toggle dependency.' } } },
} satisfies Meta<typeof ToggleGroup>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Single: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const notes = canvas.getByRole('radio', { name: 'Notes' });
    const warnings = canvas.getByRole('radio', { name: 'Warnings' });
    await userEvent.tab();
    await expect(notes).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(warnings).toHaveFocus();
    await expect(notes).toHaveAttribute('aria-checked', 'true');
    await userEvent.keyboard('{Enter}');
    await expect(warnings).toHaveAttribute('aria-checked', 'true');
    await expect(notes).toHaveAttribute('aria-checked', 'false');
    await userEvent.keyboard(' ');
    await expect(warnings).toHaveAttribute('aria-checked', 'false');
    await userEvent.keyboard('{Home}');
    await expect(notes).toHaveFocus();
    await userEvent.keyboard('{End}');
    await expect(warnings).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(notes).toHaveFocus();
    await userEvent.keyboard('{Tab}');
    await expect(notes).not.toHaveFocus();
  },
};
export const Multiple: Story = {
  args: { type: 'multiple', defaultValue: ['Notes'] },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const notes = canvas.getByRole('button', { name: 'Notes' });
    const warnings = canvas.getByRole('button', { name: 'Warnings' });
    await userEvent.click(warnings);
    await expect(notes).toHaveAttribute('aria-pressed', 'true');
    await expect(warnings).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(notes);
    await userEvent.click(warnings);
    await expect(notes).toHaveAttribute('aria-pressed', 'false');
    await expect(warnings).toHaveAttribute('aria-pressed', 'false');
  },
};
export const Disabled: Story = { args: { disabled: true }, play: async ({ canvasElement }) => {
  for (const radio of within(canvasElement).getAllByRole('radio')) await expect(radio).toBeDisabled();
  await expect(within(canvasElement).getByRole('radio', { name: 'Notes' })).toHaveAttribute('aria-checked', 'true');
} };
export const Vertical: Story = { args: { orientation: 'vertical', 'aria-orientation': 'vertical' } };
export const Rtl: Story = { args: { dir: 'rtl' } };
export const NoLoop: Story = { args: { loop: false } };
export const NoRovingFocus: Story = { args: { rovingFocus: false } };
export const BothAxes: Story = { args: { orientation: undefined } };
export const ControlledNativeProps: Story = { render: () => <ControlledExample />, play: async ({ canvasElement }) => {
  const canvas = within(canvasElement);
  await userEvent.click(canvas.getByRole('button', { name: 'Focus item ref' }));
  const notes = canvas.getByRole('button', { name: 'Notes' });
  await expect(notes).toHaveFocus();
  await expect(notes).toHaveAttribute('type', 'button');
  await expect(notes).toHaveAttribute('name', 'layer');
  await expect(notes).toHaveAttribute('title', 'Item title');
  await userEvent.keyboard('{Enter}');
  await expect(canvas.getByRole('status')).toHaveTextContent('empty / 1');
  await userEvent.keyboard(' ');
  await expect(canvas.getByRole('status')).toHaveTextContent('Notes / 2');
  await userEvent.click(canvas.getByRole('button', { name: 'Clear layers' }));
  await expect(notes).toHaveAttribute('aria-pressed', 'false');
} };
export const IconOnly: Story = { args: { children: <ToggleGroupItem value="Notes" aria-label="Notes"><span aria-hidden="true">N</span></ToggleGroupItem> } };
export const LongContent: Story = { render: () => <ToggleGroupUncontrolledExample /> };
export const Customization: Story = { render: () => <ToggleGroupCustomizationExample /> };
export const Playground: Story = { render: () => <ToggleGroupPlayground /> };
export const Dark: Story = { globals: { theme: 'dark' } };
