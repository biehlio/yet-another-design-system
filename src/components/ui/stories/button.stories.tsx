import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, fn, userEvent, waitFor, within } from 'storybook/test';
import { Button } from '@/components/ui/button';
import { ButtonPlayground } from '@/components/button-playground';
import { ButtonLoadingAction } from '@/components/button-loading-examples';

const meta = {
  title: 'Components/Button',
  tags: ['autodocs'],
  component: Button,
  args: { children: 'Primary button', variant: 'default', size: 'default', disabled: false, loading: false, onClick: fn() },
  argTypes: {
    variant: { control: 'select', options: ['default', 'secondary', 'outline', 'ghost', 'link', 'destructive'] },
    size: { control: 'select', options: ['default', 'sm', 'lg', 'icon'] },
    disabled: { control: 'boolean' },
    loading: { control: 'boolean', description: 'Defaults to false. Retains focus, accessible name and width while suppressing activation. Composed anchors retain link semantics but temporarily omit href while pending.' },
    children: { control: 'text' },
    asChild: { control: false },
    onClick: { control: false },
  },
  parameters: {
    docs: { description: { component: 'A single action with six variants and four sizes. Uses the same scoped CSS and font as the installed registry component. Use the Theme toolbar for light/dark; icon-only buttons need an accessible label.' } },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Primary: Story = {};
export const Secondary: Story = { args: { children: 'Secondary button', variant: 'secondary' } };
export const Ghost: Story = { args: { children: 'Ghost button', variant: 'ghost' } };
export const Destructive: Story = { args: { children: 'Destructive button', variant: 'destructive' } };
export const Link: Story = { args: { children: 'Link button', variant: 'link' } };
export const Outline: Story = { args: { children: 'Outline button', variant: 'outline' } };
export const Small: Story = { args: { children: 'Small button', size: 'sm' } };
export const Large: Story = { args: { children: 'Large button', size: 'lg' } };
export const Icon: Story = { args: { children: '+', size: 'icon', 'aria-label': 'Add item' } };

export const Disabled: Story = {
  args: { children: 'Disabled button', disabled: true, onClick: fn() },
  play: async ({ canvasElement, args }) => {
    const button = within(canvasElement).getByRole('button', { name: 'Disabled button' });
    await expect(button).toBeDisabled();
    await userEvent.tab();
    await expect(button).not.toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(args.onClick).not.toHaveBeenCalled();
  },
};

export const Loading: Story = {
  args: { children: 'Save changes', loading: true, onClick: fn(), onClickCapture: fn(), onKeyDown: fn(), onKeyUp: fn() },
  play: async ({ canvasElement, args }) => {
    const button = within(canvasElement).getByRole('button', { name: 'Save changes' });
    await expect(button).not.toBeDisabled();
    await expect(button).toHaveAttribute('aria-busy', 'true');
    await expect(button).toHaveAttribute('aria-disabled', 'true');
    button.focus();
    await userEvent.click(button);
    await userEvent.keyboard('{Enter} ');
    await expect(button).toHaveFocus();
    await expect(button).toHaveAccessibleName('Save changes');
    await expect(args.onClick).not.toHaveBeenCalled();
    await expect(args.onClickCapture).not.toHaveBeenCalled();
    await expect(args.onKeyDown).not.toHaveBeenCalled();
    await expect(args.onKeyUp).not.toHaveBeenCalled();
  },
};

export const DisabledLoading: Story = {
  ...Disabled,
  args: { ...Disabled.args, loading: true },
};

export const LoadingAction: Story = {
  render: () => <ButtonLoadingAction />,
  parameters: { controls: { disable: true } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const button = canvas.getByRole('button', { name: 'Save changes' });
    await canvasElement.ownerDocument.fonts.ready;
    const { width, height } = button.getBoundingClientRect();
    button.focus();
    await userEvent.keyboard('{Enter}');
    await expect(button).toHaveFocus();
    await expect(button).toHaveAttribute('aria-busy', 'true');
    await expect(button).toHaveAccessibleName('Save changes');
    await expect(button).not.toBeDisabled();
    await expect(Math.abs(button.getBoundingClientRect().width - width)).toBeLessThan(1);
    await expect(button.getBoundingClientRect().height).toBe(height);
    await expect(canvas.getByRole('status')).toHaveTextContent('Saving changes…');
    await userEvent.click(button);
    await userEvent.keyboard('{Enter} ');
    await waitFor(() => expect(canvas.getByRole('status')).toHaveTextContent('Changes saved. Completed saves: 1.'), { timeout: 5000 });
    await expect(button).not.toHaveAttribute('aria-busy');
    await expect(button).toHaveFocus();
    await expect(Math.abs(button.getBoundingClientRect().width - width)).toBeLessThan(1);
    await expect(button.getBoundingClientRect().height).toBe(height);
  },
};

export const KeyboardFocus: Story = {
  args: { children: 'Keyboard action', onClick: fn() },
  play: async ({ canvasElement, args }) => {
    const button = within(canvasElement).getByRole('button', { name: 'Keyboard action' });
    await userEvent.tab();
    await expect(button).toHaveFocus();
    await expect(getComputedStyle(button).outlineWidth).toBe('2px');
    await userEvent.keyboard('{Enter}');
    await expect(args.onClick).toHaveBeenCalled();
  },
};

export const VariantsAndSizes: Story = {
  render: args => <div className="space-y-6">{(['default', 'secondary', 'outline', 'ghost', 'link', 'destructive'] as const).map(variant => <div key={variant} className="flex flex-wrap items-center gap-4">
    <span className="w-28 text-sm">{variant}</span>
    {(['sm', 'default', 'lg', 'icon'] as const).map(size => <Button {...args} key={size} variant={variant} size={size} aria-label={size === 'icon' ? `Add item (${variant})` : undefined}>{size === 'icon' ? '+' : 'Add item'}</Button>)}
  </div>)}</div>,
  parameters: { controls: { disable: true } },
};

export const Dark: Story = { ...VariantsAndSizes, globals: { theme: 'dark' } };

export const Playground: Story = {
  render: () => <div className="w-full max-w-3xl"><ButtonPlayground /></div>,
  parameters: { controls: { disable: true } },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const preview = within(canvas.getByRole('region', { name: 'Live preview' }));
    await userEvent.clear(canvas.getByRole('textbox', { name: 'Label' }));
    await userEvent.type(canvas.getByRole('textbox', { name: 'Label' }), 'Save draft');
    await userEvent.click(canvas.getByRole('button', { name: /(?=.*\bIcon placement\b)(?=.*\bNone\b)/ }));
    await userEvent.click(within(canvasElement.ownerDocument.body).getByRole('menuitemradio', { name: 'Icon only' }));
    await expect(preview.getByRole('button', { name: 'Save draft' })).toHaveAccessibleName('Save draft');
    await expect(preview.getByRole('button').textContent).toBe('');
    await userEvent.click(canvas.getByRole('checkbox', { name: 'Loading' }));
    await expect(preview.getByRole('button')).toHaveAttribute('aria-busy', 'true');
    await expect(preview.getByRole('button')).toHaveAccessibleName('Save draft');
    await userEvent.click(canvas.getByRole('checkbox', { name: 'Disabled' }));
    await expect(preview.getByRole('button')).toBeDisabled();
    await userEvent.click(canvas.getByRole('button', { name: 'Expand sample' }));
    await expect(canvas.getByRole('region', { name: 'React sample' })).toHaveTextContent('aria-label={"Save draft"}');
    await expect(canvas.getByRole('region', { name: 'React sample' })).toHaveTextContent('loading');
    await userEvent.click(canvas.getByRole('button', { name: 'Reset playground' }));
    await expect(preview.getByRole('button', { name: 'Add item' })).toBeEnabled();
    await expect(preview.getByRole('button')).not.toHaveAttribute('aria-busy');
    await expect(canvas.getByRole('checkbox', { name: 'Loading' })).not.toBeChecked();
    await expect(canvas.getByRole('button', { name: /(?=.*\bIcon placement\b)(?=.*\bNone\b)/ })).toHaveAttribute('data-value', 'none');
  },
};
