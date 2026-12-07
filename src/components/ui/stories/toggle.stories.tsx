import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, within } from 'storybook/test';
import { useRef, useState } from 'react';
import { Toggle } from '@/components/ui/toggle';
import { ToggleCustomizationExample, TogglePlayground, ToggleUncontrolledExample } from '@/components/toggle-examples';

function ControlledExample() {
  const [pressed, setPressed] = useState(false);
  const [clicks, setClicks] = useState(0);
  const ref = useRef<HTMLButtonElement>(null);
  return <form onSubmit={event => { event.preventDefault(); throw new Error('Toggle submitted'); }}>
    <button type="button" onClick={() => ref.current?.focus()}>Focus pressed action</button>
    <Toggle asChild pressed={pressed} onPressedChange={setPressed} ref={ref} id="story-toggle" title="Forwarded title" name="format" value="italic" onClick={() => setClicks(value => value + 1)}>
      <button type="button" onClick={() => setClicks(value => value + 1)}>Italic</button>
    </Toggle>
    <p role="status">{pressed ? 'on' : 'off'} / {clicks}</p>
    <button type="button" onClick={() => setPressed(false)}>Clear formatting</button>
  </form>;
}
const meta = {
  title: 'Components/Toggle',
  component: Toggle,
  tags: ['autodocs'],
  args: { children: 'Italic' },
  argTypes: { pressed: { control: false }, defaultPressed: { control: 'boolean' }, disabled: { control: 'boolean' }, onPressedChange: { control: false }, asChild: { control: false } },
  parameters: { docs: { description: { component: 'Radix pressed/unpressed action with a stable accessible name, native button props and ref/asChild. Not a form checkbox, setting switch, toolbar or momentary Button. Scoped square monospaced CSS/font installs without Tailwind, reset or provider; nearest explicit light/dark themes need CSS @scope. No motion.' } } },
} satisfies Meta<typeof Toggle>;
export default meta;
type Story = StoryObj<typeof meta>;
export const Uncontrolled: Story = {
  play: async ({ canvasElement }) => {
    const toggle = within(canvasElement).getByRole('button', { name: 'Italic' });
    await expect(toggle).toHaveAttribute('type', 'button');
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await userEvent.tab();
    await expect(toggle).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await userEvent.keyboard(' ');
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await expect(toggle).toHaveFocus();
  },
};
export const InitiallyPressed: Story = { args: { defaultPressed: true } };
export const Disabled: Story = {
  args: { defaultPressed: true, disabled: true },
  play: async ({ canvasElement }) => {
    const toggle = within(canvasElement).getByRole('button');
    await expect(toggle).toBeDisabled();
    await userEvent.click(toggle);
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await userEvent.tab();
    await expect(toggle).not.toHaveFocus();
  },
};
export const ControlledNativeComposition: Story = {
  render: () => <ControlledExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const toggle = canvas.getByRole('button', { name: 'Italic' });
    await userEvent.click(canvas.getByRole('button', { name: 'Focus pressed action' }));
    await expect(toggle).toHaveFocus();
    await expect(toggle).toHaveAttribute('title', 'Forwarded title');
    await expect(toggle).toHaveAttribute('name', 'format');
    await userEvent.keyboard('{Enter}');
    await expect(canvas.getByRole('status')).toHaveTextContent('on / 2');
    await userEvent.keyboard(' ');
    await expect(canvas.getByRole('status')).toHaveTextContent('off / 4');
    await userEvent.click(toggle);
    await userEvent.click(canvas.getByRole('button', { name: 'Clear formatting' }));
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
  },
};
export const IconOnly: Story = { args: { 'aria-label': 'Italic', children: <span aria-hidden="true">I</span> } };
export const LongContent: Story = { render: () => <ToggleUncontrolledExample /> };
export const Customization: Story = { render: () => <ToggleCustomizationExample /> };
export const Playground: Story = { render: () => <TogglePlayground /> };
export const Dark: Story = { args: { defaultPressed: true }, globals: { theme: 'dark' } };
