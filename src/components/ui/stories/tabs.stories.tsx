import { useRef, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, within } from 'storybook/test';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { AccountTabsExample, RetainedTabsExample, TabsPlayground } from '@/components/tabs-examples';

const meta = {
  title: 'Components/Tabs',
  tags: ['autodocs'],
  component: Tabs,
  args: { orientation: 'horizontal', activationMode: 'automatic', defaultValue: 'overview' },
  argTypes: {
    orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] },
    activationMode: { control: 'inline-radio', options: ['automatic', 'manual'] },
    defaultValue: { control: false }, value: { control: false }, onValueChange: { control: false },
  },
  render: args => <Tabs {...args}>
    <TabsList aria-label="Workspace views">
      <TabsTrigger value="overview">Overview</TabsTrigger>
      <TabsTrigger value="activity">Activity</TabsTrigger>
      <TabsTrigger value="access" disabled>Access</TabsTrigger>
    </TabsList>
    <TabsContent value="overview">Your next release starts here.</TabsContent>
    <TabsContent value="activity">Two changes are ready for review.</TabsContent>
    <TabsContent value="access">Manage access.</TabsContent>
  </Tabs>,
  parameters: { docs: { description: { component: 'Radix tabs with scoped CSS. Selection can be controlled or uncontrolled; orientation and activation remain Radix behaviors. Inactive children unmount by default. forceMount preserves them while YADS CSS hides inactive panels. No Tailwind, reset or theme provider is required.' } } },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const overview = canvas.getByRole('tab', { name: 'Overview' });
    const activity = canvas.getByRole('tab', { name: 'Activity' });
    await userEvent.tab();
    await expect(overview).toHaveFocus();
    await expect(getComputedStyle(overview).outlineWidth).toBe('2px');
    const next = args.orientation === 'vertical' ? '{ArrowDown}' : '{ArrowRight}';
    await userEvent.keyboard(next);
    await expect(activity).toHaveFocus();
    if (args.activationMode === 'manual') {
      await expect(overview).toHaveAttribute('aria-selected', 'true');
      await userEvent.keyboard('{Enter}');
    }
    await expect(activity).toHaveAttribute('aria-selected', 'true');
    await userEvent.keyboard(next);
    await expect(overview).toHaveFocus();
    await expect(canvas.getByRole('tab', { name: 'Access' })).toBeDisabled();
    await userEvent.keyboard(' ');
    await expect(overview).toHaveAttribute('aria-selected', 'true');
    await userEvent.tab();
    await expect(canvas.getByRole('tabpanel')).toHaveFocus();
  },
} satisfies Meta<typeof Tabs>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Automatic: Story = {};
export const Manual: Story = { args: { activationMode: 'manual' } };
export const Vertical: Story = { args: { orientation: 'vertical' } };
export const VerticalManual: Story = { args: { orientation: 'vertical', activationMode: 'manual' } };
export const Dark: Story = { globals: { theme: 'dark' } };
export const Controlled: Story = {
  render: function ControlledTabs() {
    const [value, setValue] = useState('overview');
    return <div style={{ display: 'grid', gap: '1rem' }}>
      <button type="button" onClick={() => setValue('overview')}>Select overview</button>
      <Tabs value={value} onValueChange={setValue}>
        <TabsList aria-label="Controlled views"><TabsTrigger value="overview">Overview</TabsTrigger><TabsTrigger value="activity">Activity</TabsTrigger></TabsList>
        <TabsContent value="overview">Overview panel</TabsContent><TabsContent value="activity">Activity panel</TabsContent>
      </Tabs>
      <p role="status">Selected: {value}</p>
    </div>;
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('tab', { name: 'Activity' }));
    await expect(canvas.getByRole('status')).toHaveTextContent('Selected: activity');
    await userEvent.click(canvas.getByRole('button', { name: 'Select overview' }));
    await expect(canvas.getByRole('tab', { name: 'Overview' })).toHaveAttribute('aria-selected', 'true');
  },
};
export const KeyboardAndRef: Story = {
  render: function RefTabs() {
    const ref = useRef<HTMLButtonElement>(null);
    return <div>
      <button type="button" onClick={() => ref.current?.focus()}>Focus activity</button>
      <Tabs defaultValue="overview" activationMode="manual">
        <TabsList aria-label="Ref views"><TabsTrigger value="overview">Overview</TabsTrigger><TabsTrigger value="activity" ref={ref}>Activity</TabsTrigger></TabsList>
        <TabsContent value="overview">Overview panel</TabsContent><TabsContent value="activity">Activity panel</TabsContent>
      </Tabs>
    </div>;
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab(); await userEvent.keyboard('{Enter}');
    await expect(canvas.getByRole('tab', { name: 'Activity' })).toHaveFocus();
    await expect(canvas.getByRole('tab', { name: 'Overview' })).toHaveAttribute('aria-selected', 'true');
    await userEvent.keyboard(' ');
    await expect(canvas.getByRole('tab', { name: 'Activity' })).toHaveAttribute('aria-selected', 'true');
  },
};
export const PanelRetention: Story = {
  render: () => <RetainedTabsExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('textbox', { name: 'Retained note' });
    await userEvent.clear(input); await userEvent.type(input, 'Retained edit');
    await userEvent.click(canvas.getByRole('tab', { name: 'Review' }));
    await expect(input).not.toBeVisible();
    await userEvent.click(canvas.getByRole('tab', { name: 'Draft' }));
    await expect(input).toHaveValue('Retained edit');
  },
};
export const AccountSettings: Story = {
  render: () => <AccountTabsExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const name = canvas.getByRole('textbox', { name: 'Display name' });
    await userEvent.clear(name); await userEvent.type(name, 'Changed');
    await userEvent.click(canvas.getByRole('button', { name: 'Save account' }));
    await expect(canvas.getByRole('status')).toHaveTextContent('Saved locally: Changed');
    await userEvent.click(canvas.getByRole('tab', { name: 'Password' }));
    await expect(name).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole('tab', { name: /^Account$/ }));
    await expect(canvas.getByRole('textbox', { name: 'Display name' })).toHaveValue('Alex');
  },
};
export const Playground: Story = {
  render: () => <TabsPlayground />,
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('tab', { name: 'Overview' })).toHaveAttribute('aria-selected', 'true');
  },
};
