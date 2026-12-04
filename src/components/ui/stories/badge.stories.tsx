import { useRef, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, within } from 'storybook/test';
import { Badge } from '@/components/ui/badge';
import { BadgeContentExample, BadgeLinkExample, BadgePlayground, BadgeVariantsExample } from '@/components/badge-examples';

const meta = {
  title: 'Components/Badge',
  tags: ['autodocs'],
  component: Badge,
  args: { children: 'Published' },
  parameters: { docs: { description: { component: 'A compact textual status/category/count. Noninteractive span by default: no implicit role, live region or keyboard behavior. asChild accepts exactly one direct native anchor; the ref and Badge events are typed HTMLElement, not inferred polymorphically. Scoped CSS and automatic font need no Tailwind, reset or provider. Nearest explicit .light/.dark themes require CSS @scope support.' } } },
} satisfies Meta<typeof Badge>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const badge = within(canvasElement).getByText('Published');
    await expect(badge.tagName).toBe('SPAN');
    await expect(badge).not.toHaveAttribute('role');
    await expect(badge).not.toHaveAttribute('aria-live');
    await expect(badge).not.toHaveAttribute('tabindex');
    await userEvent.tab();
    await expect(badge).not.toHaveFocus();
  },
};
export const Secondary: Story = { args: { variant: 'secondary', children: 'Draft' } };
export const Destructive: Story = { args: { variant: 'destructive', children: 'Failed' } };
export const Outline: Story = { args: { variant: 'outline', children: 'Archived' } };
export const Variants: Story = { render: () => <BadgeVariantsExample /> };
export const IconsCountsAndWrapping: Story = { render: () => <BadgeContentExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText('Verified').querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    await expect(canvas.getByText('Unread messages:')).toHaveTextContent('8');
    await expect(canvas.getByText('Open issues:')).toHaveTextContent('99');
    await expect(canvas.getByText('Results:')).toHaveTextContent('20+');
    await expect(canvas.getByText('Awaiting security review from the platform team').getBoundingClientRect().height).toBeGreaterThan(24);
  },
};
export const Link: Story = { render: () => <BadgeLinkExample />,
  play: async ({ canvasElement }) => {
    const link = within(canvasElement).getByRole('link', { name: 'Release notes' });
    await userEvent.tab();
    await expect(link).toHaveFocus();
    await expect(getComputedStyle(link).outlineWidth).toBe('2px');
    await expect(link).toHaveAttribute('href', '#badge-category');
    await userEvent.keyboard('{Enter}');
    await expect(within(canvasElement).getByText('Release notes category destination in this example.')).toHaveFocus();
  },
};
export const PropsAndRef: Story = {
  render: function PropsAndRefExample() {
    const ref = useRef<HTMLElement>(null);
    const [result, setResult] = useState('');
    return <div style={{ display: 'grid', gap: '1rem' }}>
      <Badge ref={ref} id="native-badge" title="Native attributes" data-contract="root" onClick={() => setResult('clicked')}>Published</Badge>
      <button type="button" onClick={() => setResult(`${ref.current?.tagName}:${ref.current?.dataset.contract}`)}>Inspect ref</button>
      <output>{result}</output>
    </div>;
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Inspect ref' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(canvas.getByRole('status')).toHaveTextContent('SPAN:root');
    await userEvent.click(canvas.getByText('Published'));
    await expect(canvas.getByRole('status')).toHaveTextContent('clicked');
    await expect(canvas.getByText('Published')).toHaveAttribute('title', 'Native attributes');
  },
};
export const Playground: Story = { render: () => <BadgePlayground /> };
export const Dark: Story = { globals: { theme: 'dark' } };
