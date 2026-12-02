import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { Button } from '@/components/ui/button';
import { ButtonPlayground } from '@/components/button-playground';

const meta = {
  title: 'Components/Button',
  tags: ['autodocs'],
  component: Button,
  args: { children: 'Primary button', variant: 'default', size: 'default', disabled: false, onClick: fn() },
  argTypes: {
    variant: { control: 'select', options: ['default', 'secondary', 'outline', 'ghost', 'link', 'destructive'] },
    size: { control: 'select', options: ['default', 'sm', 'lg', 'icon'] },
    disabled: { control: 'boolean' },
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
    await userEvent.selectOptions(canvas.getByRole('combobox', { name: 'Icon placement' }), 'only');
    await expect(preview.getByRole('button', { name: 'Save draft' })).toHaveAccessibleName('Save draft');
    await expect(preview.getByRole('button').textContent).toBe('');
    await userEvent.click(canvas.getByRole('checkbox', { name: 'Disabled' }));
    await expect(preview.getByRole('button')).toBeDisabled();
    await userEvent.click(canvas.getByRole('button', { name: 'Expand source' }));
    await expect(canvas.getByRole('region', { name: 'React source' })).toHaveTextContent('aria-label={"Save draft"}');
    await userEvent.click(canvas.getByRole('button', { name: 'Reset playground' }));
    await expect(preview.getByRole('button', { name: 'Add item' })).toBeEnabled();
    await expect(canvas.getByRole('combobox', { name: 'Icon placement' })).toHaveValue('none');
  },
};
