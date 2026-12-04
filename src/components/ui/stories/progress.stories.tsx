import { useId, useRef, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, within } from 'storybook/test';
import { Progress } from '@/components/ui/progress';
import { ProgressIndeterminateExample, ProgressPlayground, ProgressValuesExample } from '@/components/progress-examples';

const meta = {
  title: 'Components/Progress',
  tags: ['autodocs'],
  component: Progress,
  args: { value: 40, max: 100 },
  render: function NamedProgress(args) {
    const id = useId();
    return <div style={{ display: 'grid', gap: '.75rem', width: '100%', maxWidth: '24rem' }}>
      <span id={id}>Review completion</span><Progress {...args} aria-labelledby={id} />
      <p>{args.value == null ? 'Amount unknown' : `${args.value} of ${args.max} reviewed`}</p>
    </div>;
  },
  parameters: { docs: { description: { component: 'Noninteractive Radix Progress. Name the task with external text. value null means unknown work; value 0 is known empty progress. No task, form input or live-region announcement is created. Scoped styles respect reduced motion and need no consumer Tailwind or theme provider.' } } },
} satisfies Meta<typeof Progress>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Determinate: Story = {
  play: async ({ canvasElement }) => {
    const bar = within(canvasElement).getByRole('progressbar', { name: 'Review completion' });
    await expect(bar).toHaveAttribute('aria-valuenow', '40');
    await expect(bar).toHaveAttribute('aria-valuetext', '40%');
    await userEvent.tab();
    await expect(bar).not.toHaveFocus();
  },
};
export const Zero: Story = { args: { value: 0 } };
export const Complete: Story = { args: { value: 100 } };
export const Indeterminate: Story = { render: () => <ProgressIndeterminateExample />,
  play: async ({ canvasElement }) => {
    const bar = within(canvasElement).getByRole('progressbar', { name: 'Index preparation' });
    await expect(bar).not.toHaveAttribute('aria-valuenow');
    await expect(bar).not.toHaveAttribute('aria-valuetext');
    await expect(bar).toHaveAttribute('data-state', 'indeterminate');
  },
};
export const CustomMaximum: Story = { render: () => <ProgressValuesExample />,
  play: async ({ canvasElement }) => {
    const bar = within(canvasElement).getByRole('progressbar', { name: '3 of 8 chapters reviewed' });
    await expect(bar).toHaveAttribute('aria-valuemax', '8');
    await expect(bar).toHaveAttribute('aria-valuenow', '3');
    await expect(bar).toHaveAttribute('aria-valuetext', '3 of 8 chapters');
  },
};
export const PropsAndRef: Story = {
  render: function RefExample() {
    const ref = useRef<HTMLDivElement>(null);
    const [value, setValue] = useState<number | null>(0);
    const [node, setNode] = useState('');
    return <div style={{ display: 'grid', gap: '.75rem', width: '100%', maxWidth: '24rem' }}>
      <button type="button" onClick={() => { setNode(ref.current?.tagName ?? ''); setValue(8); }}>Complete example</button>
      <Progress ref={ref} value={value} max={8} aria-label="Chapter review" data-contract="root" title="Read-only display" />
      <p>{node}</p>
    </div>;
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    const bar = canvas.getByRole('progressbar', { name: 'Chapter review' });
    await expect(bar).toHaveAttribute('data-state', 'complete');
    await expect(bar).toHaveAttribute('aria-valuenow', '8');
    await expect(bar).toHaveAttribute('data-contract', 'root');
    await expect(canvas.getByText('DIV')).toBeInTheDocument();
    await userEvent.tab();
    await expect(bar).not.toHaveFocus();
  },
};
export const Playground: Story = { render: () => <ProgressPlayground /> };
export const Dark: Story = { globals: { theme: 'dark' } };
