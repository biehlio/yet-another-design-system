import { useRef, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, within } from 'storybook/test';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';
import { AlertDestructiveExample, AlertFormExample, AlertLayoutsExample, AlertPlayground, NoticeIcon } from '@/components/alert-examples';

const meta = {
  title: 'Components/Alert',
  tags: ['autodocs'],
  component: Alert,
  args: { variant: 'default' },
  render: args => <div style={{ maxWidth: '32rem', width: '100%', minWidth: 0 }}><Alert {...args}><NoticeIcon /><AlertTitle>Changes saved</AlertTitle><AlertDescription>Your project settings are ready for review.</AlertDescription></Alert></div>,
  parameters: { docs: { description: { component: 'Persistent native inline feedback, not Alert Dialog. Default role=alert is assertive; override with status for polite feedback or region for a named non-live notice. Variant does not choose urgency. Initial-render announcements are not guaranteed. Title and description are native divs with no generated associations. No dismiss engine, focus movement, modal or icon dependency. Scoped nearest-boundary light/dark CSS requires @scope support.' } } },
} satisfies Meta<typeof Alert>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const notice = within(canvasElement).getByRole('alert');
    await expect(notice).not.toHaveAttribute('tabindex');
    await expect(notice.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    await expect(notice).toHaveTextContent('Changes saved');
    await userEvent.tab();
    await expect(notice).not.toHaveFocus();
  },
};
export const Destructive: Story = { render: () => <AlertDestructiveExample /> };
export const Layouts: Story = { render: () => <AlertLayoutsExample /> };
export const Status: Story = { args: { role: 'status', variant: 'destructive' },
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('status')).toHaveTextContent('Changes saved');
    await expect(within(canvasElement).queryByRole('alert')).not.toBeInTheDocument();
  },
};
export const LongContent: Story = {
  render: () => <div style={{ maxWidth: '32rem', minWidth: 0 }}><Alert role="region" aria-label="Long review notice"><NoticeIcon /><AlertTitle>Review notes for a project with an exceptionally long title: {'Chapter'.repeat(30)}</AlertTitle><AlertDescription><p>{'UnbrokenReference'.repeat(25)}</p><ul><li>Resolve all review notes before publishing.</li><li>Keep the complete message readable on narrow screens.</li></ul><a href="#review-details">Review details</a></AlertDescription></Alert><p id="review-details">No request is sent.</p></div>,
  play: async ({ canvasElement }) => {
    await userEvent.tab();
    await expect(within(canvasElement).getByRole('link', { name: 'Review details' })).toHaveFocus();
  },
};
export const PropsAndRef: Story = {
  render: function NativeNotice() {
    const ref = useRef<HTMLDivElement>(null);
    const [node, setNode] = useState('');
    return <div style={{ display: 'grid', gap: '1rem', minWidth: 0 }}>
      <button type="button" onClick={() => { ref.current?.focus(); setNode(ref.current?.tagName ?? ''); }}>Focus forwarded ref</button>
      <Alert ref={ref} tabIndex={-1} role="region" aria-label="Native notice" data-contract="root" title="Native attributes" onFocus={() => setNode('DIV')}>
        <AlertTitle data-contract="title">Native title</AlertTitle><AlertDescription data-contract="description">Native description</AlertDescription>
      </Alert><output>{node}</output>
    </div>;
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Focus forwarded ref' }));
    const notice = canvas.getByRole('region', { name: 'Native notice' });
    await expect(notice).toHaveFocus();
    await expect(notice).toHaveAttribute('title', 'Native attributes');
    await expect(canvas.getByText('DIV')).toBeInTheDocument();
    await expect(canvasElement.querySelector('[data-contract="title"]')).toHaveAttribute('data-contract', 'title');
  },
};
export const ScopedThemes: Story = {
  render: () => <div className="dark" style={{ display: 'grid', gap: '1rem', minWidth: 0 }}>
    <Alert role="region" aria-label="Scoped dark"><AlertTitle>Dark boundary</AlertTitle></Alert>
    <div data-theme="light" data-live-theme><Alert role="region" aria-label="Scoped light"><AlertDescription>Nested light boundary</AlertDescription></Alert>
      <div className="dark"><Alert role="region" aria-label="Deeper dark"><AlertTitle>Dark again</AlertTitle></Alert></div>
    </div>
  </div>,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const notice = canvas.getByRole('region', { name: 'Scoped light' });
    await expect(getComputedStyle(notice).backgroundColor).toBe('rgb(247, 247, 239)');
    const scope = canvasElement.querySelector('[data-live-theme]')!;
    scope.setAttribute('data-theme', 'dark');
    await expect(getComputedStyle(notice).backgroundColor).toBe('rgb(32, 34, 29)');
    scope.setAttribute('data-theme', 'light');
    await expect(getComputedStyle(notice).backgroundColor).toBe('rgb(247, 247, 239)');
  },
};
export const FormResult: Story = { render: () => <AlertFormExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.clear(canvas.getByRole('textbox', { name: 'Project name' }));
    await userEvent.type(canvas.getByRole('textbox', { name: 'Project name' }), 'Voyager{Enter}');
    await expect(canvas.getByRole('status', { name: 'Form result' })).toHaveTextContent('Saved locally: Voyager');
    await userEvent.click(canvas.getByRole('button', { name: 'Reset form' }));
    await expect(canvas.getByRole('textbox')).toHaveValue('Atlas');
    await expect(canvas.getByRole('status', { name: 'Form result' })).toHaveTextContent('No local result yet.');
  },
};
export const Playground: Story = { render: () => <AlertPlayground /> };
export const Dark: Story = { globals: { theme: 'dark' } };
