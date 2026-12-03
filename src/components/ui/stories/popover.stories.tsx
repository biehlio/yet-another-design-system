import { useRef, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ControlledPopoverExample, DimensionsPopover, PopoverPlayground } from '@/components/popover-examples';

const meta = {
  title: 'Components/Popover',
  component: Popover,
  tags: ['autodocs'],
  args: { modal: false },
  argTypes: { modal: { control: 'boolean' }, open: { control: false }, defaultOpen: { control: 'boolean' }, children: { control: false } },
  render: args => <DimensionsPopover modal={args.modal} defaultOpen={args.defaultOpen} />,
  parameters: { docs: { description: { component: 'Interactive anchored content. Name the dialog and label each field. Enter/Space open; Escape closes and returns focus. Nonmodal permits outside focus, modal traps it. Content follows the nearest live explicit theme through a body portal. No global CSS, Tailwind or theme provider required.' } } },
} satisfies Meta<typeof Popover>;
export default meta;
type Story = StoryObj<typeof meta>;

export const KeyboardAndEditing: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    const trigger = canvas.getByRole('button', { name: 'Edit dimensions' });
    await userEvent.tab();
    await expect(trigger).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(body.getByRole('dialog', { name: 'Dimensions' })).toBeInTheDocument());
    const width = body.getByRole('textbox', { name: 'Width' });
    await expect(width).toHaveFocus();
    await userEvent.clear(width);
    await userEvent.type(width, '42rem');
    await expect(width).toHaveValue('42rem');
    await userEvent.tab();
    await expect(body.getByRole('textbox', { name: 'Height' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(body.queryByRole('dialog')).not.toBeInTheDocument());
    await expect(trigger).toHaveFocus();
  },
};
export const Modal: Story = {
  args: { modal: true },
  play: async ({ canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    const trigger = within(canvasElement).getByRole('button', { name: 'Edit dimensions' });
    await userEvent.click(trigger);
    const width = await body.findByRole('textbox', { name: 'Width' });
    await expect(width).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect(body.getByRole('textbox', { name: 'Height' })).toHaveFocus();
    await userEvent.tab();
    await expect(width).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(body.queryByRole('dialog')).not.toBeInTheDocument());
    await expect(trigger).toHaveFocus();
  },
};
export const Controlled: Story = {
  render: () => <ControlledPopoverExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole('button', { name: 'Rename draft' }));
    const input = await body.findByRole('textbox', { name: 'Name (required)' });
    await userEvent.clear(input);
    await userEvent.type(input, 'Weekly report');
    await userEvent.click(body.getByRole('button', { name: 'Done' }));
    await waitFor(() => expect(body.queryByRole('dialog')).not.toBeInTheDocument());
    await expect(canvas.getByRole('status')).toHaveTextContent('Closed: Weekly report');
  },
};
export const KeyboardAndRef: Story = {
  render: function RefExample() {
    const ref = useRef<HTMLButtonElement>(null);
    const [focused, setFocused] = useState(false);
    return <div style={{ display: 'grid', gap: '1rem', justifyItems: 'start' }}>
      <Button type="button" onClick={() => ref.current?.focus()}>Focus trigger ref</Button>
      <Popover><PopoverTrigger asChild ref={ref} onFocus={() => setFocused(true)}><Button type="button" variant="outline">Open notes</Button></PopoverTrigger><PopoverContent aria-label="Notes"><a href="#notes">Read notes</a></PopoverContent></Popover>
      <p role="status">{focused ? 'focused' : 'waiting'}</p>
    </div>;
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    const trigger = canvas.getByRole('button', { name: 'Open notes' });
    await expect(trigger).toHaveFocus();
    await expect(canvas.getByRole('status')).toHaveTextContent('focused');
    await userEvent.keyboard(' ');
    await waitFor(() => expect(body.getByRole('dialog', { name: 'Notes' })).toHaveFocus());
    await userEvent.tab();
    await expect(body.getByRole('link', { name: 'Read notes' })).toHaveFocus();
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(body.queryByRole('dialog')).not.toBeInTheDocument());
    await expect(trigger).toHaveFocus();
  },
};
export const ScopedThemes: Story = {
  render: () => <div className="dark" data-scoped><div data-theme="light"><DimensionsPopover /></div></div>,
  play: async ({ canvasElement }) => {
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(within(canvasElement).getByRole('button', { name: 'Edit dimensions' }));
    await waitFor(() => expect(body.getByRole('dialog')).toHaveAttribute('data-yads-theme', 'light'));
    const scope = canvasElement.querySelector('[data-theme="light"]')!;
    scope.setAttribute('data-theme', 'dark');
    await waitFor(() => expect(body.getByRole('dialog')).toHaveAttribute('data-yads-theme', 'dark'));
    scope.setAttribute('data-theme', 'light');
    await waitFor(() => expect(body.getByRole('dialog')).toHaveAttribute('data-yads-theme', 'light'));
    await userEvent.keyboard('{Escape}');
  },
};
export const Collision: Story = {
  render: () => <Popover defaultOpen><PopoverTrigger style={{ position: 'fixed', right: 8, top: 8 }}>Edge</PopoverTrigger><PopoverContent side="top" align="end" aria-label="Edge notes">This interactive surface flips away from the top edge and wraps within the viewport. abcdefghijklmnopqrstuvwxyzabcdefghijklmnopqrstuvwxyzabcdefghijklmnopqrstuvwxyz</PopoverContent></Popover>,
};
export const DefaultOpen: Story = { args: { defaultOpen: true } };
export const Playground: Story = { render: () => <PopoverPlayground /> };
export const Dark: Story = { args: { defaultOpen: true }, globals: { theme: 'dark' } };
