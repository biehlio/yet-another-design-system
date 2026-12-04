import { useRef, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { AvatarLifecycleExample, AvatarPlayground, avatarPortrait, avatarBroken } from '@/components/avatar-examples';

const meta = {
  title: 'Components/Avatar',
  tags: ['autodocs'],
  component: Avatar,
  parameters: { docs: { description: { component: 'Square Radix image/fallback composition. One image per root, native props/refs, loading status and fallback mount delay. Meaningful alt and named fallback are authored by the consumer; hide decorative identity beside visible names. Scoped light/dark typography requires no Tailwind or provider.' } } },
  render: args => <Avatar {...args}><AvatarImage src={avatarPortrait} alt="Alex Morgan" /><AvatarFallback role="img" aria-label="Alex Morgan">AM</AvatarFallback></Avatar>,
} satisfies Meta<typeof Avatar>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Fallback: Story = { render: () => <Avatar><AvatarFallback role="img" aria-label="Erin Reed">ER</AvatarFallback></Avatar> };
export const Error: Story = { render: () => <AvatarLifecycleExample initialSrc={avatarBroken} /> };
export const Lifecycle: Story = {
  render: () => <AvatarLifecycleExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await waitFor(() => expect(canvas.getByRole('img', { name: 'Alex Morgan' })).toHaveAttribute('alt', 'Alex Morgan'));
    await userEvent.click(canvas.getByRole('button', { name: 'Use broken image' }));
    await waitFor(() => expect(canvas.getByText('Image status: error')).toBeInTheDocument());
    await waitFor(() => expect(canvas.getByRole('img', { name: 'Alex Morgan' })).toHaveTextContent('AM'));
    await userEvent.click(canvas.getByRole('button', { name: 'Use portrait' }));
    await waitFor(() => expect(canvas.getByText('Image status: loaded')).toBeInTheDocument());
    await waitFor(() => expect(canvas.getByRole('img', { name: 'Alex Morgan' })).toHaveAttribute('alt', 'Alex Morgan'));
  },
};
export const DelayedFallback: Story = { render: () => <AvatarLifecycleExample initialSrc="" delay={600} /> };
export const Decorative: Story = { render: () => <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
  <Avatar aria-hidden="true"><AvatarImage src={avatarPortrait} alt="" /><AvatarFallback>AM</AvatarFallback></Avatar><span>Alex Morgan</span>
</div> };
export const SizingAndCrop: Story = { args: { style: { width: 72, height: 72 } } };
export const PropsAndRef: Story = {
  render: function RefExample() {
    const root = useRef<HTMLSpanElement>(null);
    const image = useRef<HTMLImageElement>(null);
    const fallback = useRef<HTMLSpanElement>(null);
    const [src, setSrc] = useState(avatarPortrait);
    const [result, setResult] = useState('');
    return <div style={{ display: 'grid', gap: 16 }}>
      <Avatar ref={root} id="native-avatar" title="Contributor" data-contract="root" onClick={() => setResult('clicked')}>
        <AvatarImage src={src} alt="Alex Morgan" ref={image} />
        <AvatarFallback ref={fallback} role="img" aria-label="Alex Morgan">AM</AvatarFallback>
      </Avatar>
      <button type="button" onClick={() => setResult(`${root.current?.tagName}:${image.current?.tagName ?? '-'}:${fallback.current?.tagName ?? '-'}`)}>Inspect refs</button>
      <button type="button" onClick={() => setSrc('')}>Remove source</button>
      <output>{result}</output>
    </div>;
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await waitFor(() => expect(canvas.getByRole('img', { name: 'Alex Morgan' })).toHaveAttribute('alt', 'Alex Morgan'));
    await userEvent.click(canvas.getByRole('button', { name: 'Inspect refs' }));
    await expect(canvas.getByRole('status')).toHaveTextContent('SPAN:IMG:-');
    await userEvent.click(canvas.getByRole('button', { name: 'Remove source' }));
    await waitFor(() => expect(canvas.getByRole('img', { name: 'Alex Morgan' })).toHaveTextContent('AM'));
    await userEvent.click(canvas.getByRole('button', { name: 'Inspect refs' }));
    await expect(canvas.getByRole('status')).toHaveTextContent('SPAN:-:SPAN');
  },
};
export const NestedThemes: Story = { render: () => <div className="dark" style={{ display: 'grid', gap: 16 }}>
  <Avatar data-theme-probe="outer-dark"><AvatarFallback>AM</AvatarFallback></Avatar>
  <div className="light"><Avatar data-theme-probe="inner-light"><AvatarFallback>AM</AvatarFallback></Avatar>
    <div data-theme="dark"><Avatar data-theme-probe="inner-dark"><AvatarFallback>AM</AvatarFallback></Avatar></div>
  </div>
</div> };
export const Playground: Story = { render: () => <AvatarPlayground /> };
export const Dark: Story = { globals: { theme: 'dark' }, render: () => <Avatar><AvatarFallback role="img" aria-label="Alex Morgan">AM</AvatarFallback></Avatar> };
