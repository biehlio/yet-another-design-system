import { useRef, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, within } from 'storybook/test';
import { Separator } from '@/components/ui/separator';
import { SeparatorComposition, SeparatorPlayground, SeparatorPreview } from '@/components/separator-examples';

const meta = {
  title: 'Components/Separator',
  tags: ['autodocs'],
  component: Separator,
  parameters: { docs: { description: { component: 'Noninteractive Radix line. Horizontal and decorative by default (role="none"); decorative=false opts into role="separator". Vertical semantic lines expose aria-orientation. Vertical sizing needs a definite parent or line height. No font, Tailwind, reset or provider dependency; not a splitter/resizer.' } } },
} satisfies Meta<typeof Separator>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Vertical: Story = { render: () => <SeparatorPreview orientation="vertical" /> };
export const Semantic: Story = {
  render: () => <div style={{ display: 'grid', gap: 16 }}><SeparatorPreview decorative={false} /><SeparatorPreview orientation="vertical" decorative={false} /></div>,
  play: async ({ canvasElement }) => {
    const lines = within(canvasElement).getAllByRole('separator');
    await expect(lines).toHaveLength(2);
    await expect(lines[0]).not.toHaveAttribute('aria-orientation');
    await expect(lines[1]).toHaveAttribute('aria-orientation', 'vertical');
  },
};
export const Composition: Story = { render: () => <SeparatorComposition /> };
export const PropsAndRef: Story = {
  render: function RefExample() {
    const ref = useRef<HTMLDivElement>(null);
    const [value, setValue] = useState('');
    return <div style={{ display: 'grid', gap: 16 }}>
      <button type="button" onClick={() => setValue(`${ref.current?.tagName}:${ref.current?.offsetHeight}`)}>Inspect ref</button>
      <Separator ref={ref} id="native-line" data-contract="root" title="Section boundary" onClick={() => setValue('clicked')} />
      <button type="button">After line</button>
      <output>{value}</output>
    </div>;
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'Inspect ref' })).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(canvas.getByRole('status')).toHaveTextContent('DIV:1');
    await userEvent.tab();
    await expect(canvas.getByRole('button', { name: 'After line' })).toHaveFocus();
    await expect(canvasElement.querySelector('[data-contract="root"]')).toHaveAttribute('role', 'none');
  },
};
export const NestedThemes: Story = {
  render: () => <div className="dark" style={{ display: 'grid', gap: 16 }}>
    <Separator data-theme-probe="outer-dark" />
    <div className="light"><Separator data-theme-probe="inner-light" />
      <div data-theme="dark"><Separator data-theme-probe="inner-dark" /></div>
    </div>
  </div>,
};
export const Playground: Story = { render: () => <SeparatorPlayground /> };
export const Dark: Story = { globals: { theme: 'dark' } };
