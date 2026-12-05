import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, within } from 'storybook/test';
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from '@/components/ui/collapsible';
import { CollapsibleFocusExample, CollapsiblePlayground, CollapsibleRetentionExample } from '@/components/collapsible-examples';
import { Button } from '@/components/ui/button';
import { useRef, useState } from 'react';

function ControlledExample() {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  return <div style={{ maxWidth: '36rem' }}>
    <button type="button" onClick={() => trigger.current?.focus()}>Focus composed trigger</button>
    <Collapsible open={open} onOpenChange={setOpen} data-story-root>
      <CollapsibleTrigger asChild ref={trigger} title="Forwarded title"><Button type="button" aria-label="Toggle repositories">Toggle repositories</Button></CollapsibleTrigger>
      <CollapsibleContent><a href="mailto:orders@example.com">Contact the workshop</a></CollapsibleContent>
    </Collapsible>
    <p role="status">{open ? 'expanded' : 'collapsed'}</p>
  </div>;
}
const meta = {
  title: 'Components/Collapsible',
  component: Collapsible,
  tags: ['autodocs'],
  args: { defaultOpen: false },
  argTypes: { open: { control: false }, defaultOpen: { control: 'boolean' }, disabled: { control: 'boolean' }, onOpenChange: { control: false }, asChild: { control: false } },
  render: args => <Collapsible {...args} data-story-root style={{ maxWidth: '36rem' }}>
    <CollapsibleTrigger>Delivery details</CollapsibleTrigger>
    <CollapsibleContent><p>Orders leave the workshop within three business days.</p><a href="mailto:orders@example.com">Contact the workshop</a></CollapsibleContent>
  </Collapsible>,
  parameters: { docs: { description: { component: 'One independent Radix disclosure, with native refs/props/asChild composition. No grouped keyboard navigation. Scoped square, monospaced styles and font install without Tailwind, reset or provider. Closed force-mounted content remains hidden.' } } },
} satisfies Meta<typeof Collapsible>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Uncontrolled: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole('button', { name: 'Delivery details' });
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await expect(canvas.queryByRole('link')).not.toBeInTheDocument();
    await userEvent.tab();
    await expect(trigger).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await expect(trigger).toHaveFocus();
    await expect(canvas.getByRole('link')).toBeVisible();
    await expect(canvasElement.querySelector(`[id="${trigger.getAttribute('aria-controls')}"]`)).toHaveAttribute('data-state', 'open');
    await userEvent.keyboard(' ');
    await expect(trigger).toHaveAttribute('aria-expanded', 'false');
    await expect(canvas.queryByRole('link')).not.toBeInTheDocument();
  },
};
export const InitiallyOpen: Story = { args: { defaultOpen: true } };
export const Disabled: Story = {
  args: { defaultOpen: true, disabled: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole('button');
    await expect(trigger).toBeDisabled();
    await userEvent.click(trigger);
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await userEvent.tab();
    await expect(canvas.getByRole('link')).toHaveFocus();
  },
};
export const ControlledButtonAndRef: Story = {
  render: () => <ControlledExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const trigger = canvas.getByRole('button', { name: 'Toggle repositories' });
    await userEvent.click(canvas.getByRole('button', { name: 'Focus composed trigger' }));
    await expect(trigger).toHaveFocus();
    await expect(trigger).toHaveAttribute('title', 'Forwarded title');
    await userEvent.keyboard('{Enter}');
    await expect(canvas.getByRole('status')).toHaveTextContent('expanded');
    await userEvent.tab();
    await expect(canvas.getByRole('link')).toHaveFocus();
    await userEvent.tab({ shift: true });
    await userEvent.keyboard(' ');
    await expect(canvas.getByRole('status')).toHaveTextContent('collapsed');
  },
};
export const Mounting: Story = {
  render: () => <div data-story-root><CollapsibleRetentionExample /></div>,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const kind of ['Unmounted', 'Retained']) {
      const input = canvas.getByRole('textbox', { name: `${kind} note` });
      const trigger = canvas.getByRole('button', { name: `${kind} draft` });
      await userEvent.clear(input);
      await userEvent.type(input, 'Edited draft');
      await userEvent.click(trigger);
      await expect(canvas.queryByRole('textbox', { name: `${kind} note` })).not.toBeInTheDocument();
      await userEvent.tab();
      await expect(canvas.getByRole('button', { name: kind === 'Retained' ? 'After drafts' : 'Retained draft' })).toHaveFocus();
      await userEvent.click(trigger);
      await expect(canvas.getByRole('textbox', { name: `${kind} note` })).toHaveValue(kind === 'Retained' ? 'Edited draft' : 'Assembly notes');
    }
  },
};
export const ExplicitFocus: Story = {
  render: () => <div data-story-root><CollapsibleFocusExample /></div>,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Open and focus details' }));
    await expect(canvas.getByRole('button', { name: 'Assembly details' })).toHaveFocus();
    await userEvent.tab();
    await expect(canvas.getByRole('link')).toHaveFocus();
  },
};
export const LongContent: Story = { render: () => <Collapsible defaultOpen data-story-root style={{ maxWidth: '36rem' }}><CollapsibleTrigger>Read assembly and delivery details for a made-to-order workshop kit</CollapsibleTrigger><CollapsibleContent><p>{'Long repository names and delivery notes remain readable. '.repeat(12)}</p><p>{'repository-with-an-unbroken-name-'.repeat(12)}</p></CollapsibleContent></Collapsible> };
export const Playground: Story = { render: () => <div data-story-root><CollapsiblePlayground /></div> };
export const Dark: Story = { args: { defaultOpen: true }, globals: { theme: 'dark' } };
