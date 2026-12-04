import { useRef, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, within } from 'storybook/test';
import { Skeleton } from '@/components/ui/skeleton';
import { SkeletonLoadingExample, SkeletonPlaceholder, SkeletonPlayground } from '@/components/skeleton-examples';

const meta = {
  title: 'Components/Skeleton',
  tags: ['autodocs'],
  component: Skeleton,
  args: { style: { width: 250, maxWidth: '100%', height: 16 } },
  parameters: { docs: { description: { component: 'Empty decorative native div; consumer-defined sizing and composed loading placeholders. Hidden from accessibility APIs and inert. The containing region owns loading state, aria-busy and any separate status. No font, Tailwind or provider dependency; reduced motion stops the opacity pulse.' } } },
} satisfies Meta<typeof Skeleton>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Composition: Story = { render: () => <div style={{ width: '100%', maxWidth: 384 }}><SkeletonPlaceholder /></div> };
export const LoadingToContent: Story = {
  render: () => <SkeletonLoadingExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const region = canvas.getByRole('region', { name: 'Contributor profile' });
    await expect(region).toHaveAttribute('aria-busy', 'true');
    await expect(region.querySelectorAll('[aria-hidden="true"]')).toHaveLength(3);
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Show profile' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(region).toHaveAttribute('aria-busy', 'false');
    await expect(canvas.getByText('Alex Morgan')).toBeInTheDocument();
    await expect(canvas.getByRole('status')).toHaveTextContent('Profile preview ready.');
    await expect(region.querySelectorAll('[aria-hidden="true"]')).toHaveLength(0);
    await userEvent.click(canvas.getByRole('button', { name: 'Show placeholders' }));
    await expect(region).toHaveAttribute('aria-busy', 'true');
  },
};
export const Ready: Story = { render: () => <SkeletonLoadingExample initialLoading={false} /> };
export const PropsAndRef: Story = {
  render: function RefExample() {
    const ref = useRef<HTMLDivElement>(null);
    const [node, setNode] = useState('');
    return <div style={{ display: 'grid', gap: 16 }}>
      <Skeleton ref={ref} style={{ width: 120, height: 24 }} data-contract="root" title="Decorative shape" />
      <button type="button" onClick={() => setNode(`${ref.current?.tagName}:${ref.current?.offsetWidth}`)}>Inspect ref</button>
      <output>{node}</output>
    </div>;
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Inspect ref' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(canvas.getByRole('status')).toHaveTextContent('DIV:120');
    await expect(canvasElement.querySelector('[data-contract="root"]')).toHaveAttribute('inert');
  },
};
export const NestedThemes: Story = {
  render: () => <div className="dark" style={{ display: 'grid', gap: 16 }}>
    <Skeleton data-theme-probe="outer-dark" style={{ width: 120, height: 16 }} />
    <div className="light"><Skeleton data-theme-probe="inner-light" style={{ width: 120, height: 16 }} />
      <div data-theme="dark"><Skeleton data-theme-probe="inner-dark" style={{ width: 120, height: 16 }} /></div>
    </div>
  </div>,
};
export const Playground: Story = { render: () => <SkeletonPlayground /> };
export const Dark: Story = { globals: { theme: 'dark' } };
