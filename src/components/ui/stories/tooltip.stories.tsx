import { useRef, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { ControlledTooltipExample, ProviderTooltipExample, TooltipPlayground } from '@/components/tooltip-examples';

const meta = {
  title: 'Components/Tooltip',
  component: Tooltip,
  tags: ['autodocs'],
  args: { delayDuration: 700 },
  argTypes: { delayDuration: { control: 'number' }, open: { control: false }, defaultOpen: { control: false }, children: { control: false } },
  render: args => <Tooltip {...args}><TooltipTrigger asChild><Button type="button" variant="outline">Save draft</Button></TooltipTrigger><TooltipContent>Keeps a local copy on this device.</TooltipContent></Tooltip>,
  parameters: { docs: { description: { component: 'Supplemental noninteractive descriptions only. Trigger needs its own accessible name. Touch hover and disabled focus are unavailable; keep essential instructions visible. Local provider is automatic, optional TooltipProvider shares timing. Content follows the nearest live scoped theme through a body portal.' } } },
} satisfies Meta<typeof Tooltip>;
export default meta;
type Story = StoryObj<typeof meta>;

export const HoverAndEscape: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    const trigger = canvas.getByRole('button', { name: 'Save draft' });
    await userEvent.hover(trigger);
    await waitFor(() => expect(body.getByRole('tooltip')).toHaveTextContent('Keeps a local copy on this device.'), { timeout: 2000 });
    await expect(trigger).toHaveAccessibleName('Save draft');
    await expect(trigger).toHaveAccessibleDescription('Keeps a local copy on this device.');
    await userEvent.keyboard('{Escape}');
    await waitFor(() => expect(body.queryByRole('tooltip')).not.toBeInTheDocument());
    await userEvent.unhover(trigger);
  },
};
export const KeyboardAndRef: Story = {
  render: function RefExample() {
    const ref = useRef<HTMLButtonElement>(null);
    const [focused, setFocused] = useState(false);
    return <div style={{ display: 'grid', gap: '1rem', justifyItems: 'start' }}>
      <Button type="button" onClick={() => ref.current?.focus()}>Focus trigger ref</Button>
      <Tooltip><TooltipTrigger asChild ref={ref} onFocus={() => setFocused(true)}><Button type="button" variant="outline">Save draft</Button></TooltipTrigger><TooltipContent>Keeps a local copy on this device.</TooltipContent></Tooltip>
      <p role="status">{focused ? 'focused' : 'waiting'}</p>
    </div>;
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    const trigger = canvas.getByRole('button', { name: 'Save draft' });
    await expect(trigger).toHaveFocus();
    await expect(canvas.getByRole('status')).toHaveTextContent('focused');
    await waitFor(() => expect(body.getByRole('tooltip')).toBeInTheDocument());
    await userEvent.keyboard('{Escape}');
    await expect(trigger).toHaveFocus();
    await waitFor(() => expect(body.queryByRole('tooltip')).not.toBeInTheDocument());
  },
};
export const Controlled: Story = {
  render: () => <ControlledTooltipExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.click(canvas.getByRole('checkbox', { name: 'Show description' }));
    await waitFor(() => expect(body.getByRole('tooltip')).toBeInTheDocument());
    await expect(canvas.getByRole('status')).toHaveTextContent('Description open');
    await userEvent.keyboard('{Escape}');
    await expect(canvas.getByRole('status')).toHaveTextContent('Description closed');
    await expect(canvas.getByRole('checkbox')).not.toBeChecked();
  },
};
export const SharedTiming: Story = { render: () => <ProviderTooltipExample /> };
export const ScopedThemes: Story = {
  render: () => <div className="dark" data-scoped style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
    <Tooltip><TooltipTrigger>Scoped dark</TooltipTrigger><TooltipContent>Follows the nearest live scope.</TooltipContent></Tooltip>
    <div className="light"><Tooltip><TooltipTrigger>Light island</TooltipTrigger><TooltipContent>Stays light inside a dark scope.</TooltipContent></Tooltip></div>
  </div>,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const body = within(canvasElement.ownerDocument.body);
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Scoped dark' })).toHaveFocus();
    await waitFor(() => expect(body.getByRole('tooltip')).toHaveAttribute('data-yads-theme', 'dark'));
    const scope = canvasElement.querySelector('[data-scoped]')!;
    scope.className = 'light';
    await waitFor(() => expect(body.getByRole('tooltip')).toHaveAttribute('data-yads-theme', 'light'));
    scope.className = 'dark';
    await waitFor(() => expect(body.getByRole('tooltip')).toHaveAttribute('data-yads-theme', 'dark'));
    await userEvent.tab();
    await waitFor(() => expect(body.getByRole('tooltip')).toHaveAttribute('data-yads-theme', 'light'));
    await userEvent.keyboard('{Escape}');
  },
};
export const Collision: Story = {
  render: () => <Tooltip defaultOpen><TooltipTrigger style={{ position: 'fixed', right: 8, top: 8 }}>Edge</TooltipTrigger><TooltipContent side="top" align="end">This supplemental description flips away from the top edge and wraps within the viewport.</TooltipContent></Tooltip>,
};
export const DefaultOpen: Story = { args: { defaultOpen: true } };
export const Playground: Story = { render: () => <TooltipPlayground /> };
export const Dark: Story = { args: { defaultOpen: true }, globals: { theme: 'dark' } };
