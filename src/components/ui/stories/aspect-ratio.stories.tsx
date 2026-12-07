import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, within } from 'storybook/test';
import { AspectRatio } from '@/components/ui/aspect-ratio';
import { AspectRatioContentExample, AspectRatioCustomizationExample, AspectRatioMediaExample, AspectRatioPlayground, aspectRatioChart, chartAlt } from '@/components/aspect-ratio-examples';
import { useState } from 'react';

function ResizingExample() {
  const [ratio, setRatio] = useState(16 / 9);
  const [compact, setCompact] = useState(false);
  return <div style={{ width: '100%', maxWidth: '480px' }}>
    <button type="button" onClick={() => setRatio(value => value === 1 ? 16 / 9 : 1)}>Change ratio</button>
    <button type="button" onClick={() => setCompact(value => !value)}>Resize parent</button>
    <div style={{ width: compact ? '60%' : '100%' }}><AspectRatio ratio={ratio} data-story-ratio={ratio}><span>Resizable frame</span></AspectRatio></div>
  </div>;
}
const meta = {
  title: 'Components/Aspect Ratio',
  component: AspectRatio,
  tags: ['autodocs'],
  args: { children: <>
    {/* eslint-disable-next-line @next/next/no-img-element */}
    <img src={aspectRatioChart} alt={chartAlt} style={{ display: 'block', width: '100%', height: '100%', objectFit: 'contain' }} />
  </> },
  render: args => <div style={{ width: '100%', maxWidth: '480px', minWidth: 0 }}><AspectRatio {...args} data-story-ratio={args.ratio ?? 1} /></div>,
  argTypes: { ratio: { control: 'number', description: 'Width / height; positive finite numbers only. Default 1.' }, asChild: { control: false }, children: { control: false } },
  parameters: { docs: { description: { component: 'Unstyled Radix Aspect Ratio 1.2.1. Parent width determines height. Ref/native props target the absolutely positioned inner div; an outer sizing div remains, including with asChild. No media fit/cropping, font, theme, Tailwind, reset or provider is installed. Supply accessible media content and a positive finite ratio.' } } },
} satisfies Meta<typeof AspectRatio>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Default: Story = {};
export const Square: Story = { args: { ratio: 1 } };
export const Wide: Story = { args: { ratio: 16 / 9 } };
export const Portrait: Story = { args: { ratio: 3 / 4 } };
export const Custom: Story = { args: { ratio: 7 / 5 } };
export const Dynamic: Story = { render: () => <ResizingExample />, play: async ({ canvasElement }) => {
  const canvas = within(canvasElement);
  const frame = canvasElement.querySelector<HTMLElement>('[data-story-ratio]')!;
  const initialWidth = frame.getBoundingClientRect().width;
  await userEvent.click(canvas.getByRole('button', { name: 'Change ratio' }));
  await expect(frame).toHaveAttribute('data-story-ratio', '1');
  await expect(Math.abs(frame.getBoundingClientRect().height - initialWidth)).toBeLessThan(1);
  await userEvent.click(canvas.getByRole('button', { name: 'Resize parent' }));
  await expect(frame.getBoundingClientRect().width).toBeLessThan(initialWidth);
} };
export const DecorativeMedia: Story = { render: () => <AspectRatioMediaExample /> };
export const InteractiveContent: Story = { render: () => <AspectRatioContentExample />, play: async ({ canvasElement }) => {
  const canvas = within(canvasElement);
  await userEvent.tab();
  const button = canvas.getByRole('button', { name: 'Save chart' });
  await expect(button).toHaveFocus();
  await userEvent.keyboard('{Enter}');
  await expect(button).toHaveAttribute('aria-pressed', 'true');
  await expect(canvas.getByRole('status')).toHaveTextContent('Saved locally.');
  await userEvent.keyboard(' ');
  await expect(button).toHaveAttribute('aria-pressed', 'false');
} };
export const Composition: Story = { render: () => <AspectRatioCustomizationExample />, play: async ({ canvasElement }) => {
  const canvas = within(canvasElement);
  await userEvent.click(canvas.getByRole('button', { name: 'Focus frame ref' }));
  await expect(canvas.getByRole('group', { name: 'Calibration frame' })).toHaveFocus();
  await expect(canvas.getByRole('group', { name: 'Calibration frame' })).toHaveAttribute('title', 'Forwarded frame title');
  await expect(canvas.getByRole('status')).toHaveTextContent('Ref target: DIV');
} };
export const Playground: Story = { render: () => <AspectRatioPlayground /> };
export const Dark: Story = { globals: { theme: 'dark' } };
