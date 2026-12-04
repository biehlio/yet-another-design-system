import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, within } from 'storybook/test';
import { Table } from '@/components/ui/table';
import { InvoiceTableExample, TableCustomExample, TableNativeExample, TablePlayground, TableSpansExample } from '@/components/table-examples';

const meta = {
  title: 'Components/Table',
  tags: ['autodocs'],
  component: Table,
  render: () => <InvoiceTableExample />,
  parameters: { docs: { description: { component: 'Native table composition, not an ARIA grid or data engine. Table ref targets HTMLTableElement, never an implicit wrapper. TableContainer is a separately named, keyboard-scrollable div region. Author caption, scopes and native associations. All native props/events/actual refs pass through. No sorting, filtering, pagination, selection or TanStack dependency. Independent scoped CSS/font with nearest nested/live themes; dark themes require CSS @scope support.' } } },
} satisfies Meta<typeof Table>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Invoices: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const table = canvas.getByRole('table', { name: 'A list of your recent invoices.' });
    await expect(table.tagName).toBe('TABLE');
    await expect(canvas.getByRole('columnheader', { name: 'Invoice' })).toHaveAttribute('scope', 'col');
    await expect(canvas.getByRole('rowheader', { name: 'INV001' })).toHaveAttribute('scope', 'row');
    await expect(canvas.getByRole('rowheader', { name: 'Total' })).toHaveAttribute('colspan', '3');
    await userEvent.tab();
    await expect(canvas.getByRole('region', { name: 'Invoice table scroll area' })).toHaveFocus();
    await expect(getComputedStyle(canvas.getByRole('region')).outlineWidth).toBe('2px');
  },
};
export const GroupedHeaders: Story = { render: () => <TableSpansExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('columnheader', { name: 'Revenue' })).toHaveAttribute('colspan', '2');
    await expect(canvas.getByRole('rowheader', { name: 'North' })).toHaveAttribute('rowspan', '2');
    await expect(canvas.getByRole('rowheader', { name: 'North' })).toHaveAttribute('scope', 'rowgroup');
  },
};
export const NativePropsAndRef: Story = { render: () => <TableNativeExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Focus table ref' }));
    const table = canvas.getByRole('table');
    await expect(table).toHaveFocus();
    await expect(canvas.getByRole('status')).toHaveTextContent('TABLE');
    await expect(table).toHaveAttribute('title', 'Native project table');
    await userEvent.keyboard('{ArrowRight}');
    await expect(canvas.getByRole('status')).toHaveTextContent('TABLE:ArrowRight');
    await userEvent.tab();
    await expect(canvas.getByRole('link', { name: 'Review Atlas' })).toHaveFocus();
    await expect(getComputedStyle(canvas.getByRole('link')).outlineWidth).toBe('2px');
    await userEvent.keyboard('{Enter}');
    await expect(canvas.getByText('Atlas review destination.')).toHaveFocus();
  },
};
export const LongContent: Story = { render: () => <InvoiceTableExample dataset="long" /> };
export const Empty: Story = { render: () => <InvoiceTableExample dataset="empty" />,
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByRole('cell', { name: 'No invoices found.' })).toHaveAttribute('colspan', '4');
  },
};
export const Customization: Story = { render: () => <TableCustomExample /> };
export const Playground: Story = { render: () => <TablePlayground /> };
export const ScopedThemes: Story = {
  render: () => <div className="dark" style={{ display: 'grid', gap: '1rem', minWidth: 0 }}>
    <InvoiceTableExample caption="Scoped dark" />
    <div data-theme="light" data-live-theme style={{ minWidth: 0 }}><InvoiceTableExample caption="Nested light" />
      <div className="dark"><InvoiceTableExample caption="Deeper dark" /></div>
    </div>
  </div>,
  play: async ({ canvasElement }) => {
    const table = within(canvasElement).getByRole('table', { name: 'Nested light' });
    await expect(getComputedStyle(table).backgroundColor).toBe('rgb(247, 247, 239)');
    const boundary = canvasElement.querySelector('[data-live-theme]')!;
    boundary.setAttribute('data-theme', 'dark');
    await expect(getComputedStyle(table).backgroundColor).toBe('rgb(32, 34, 29)');
    boundary.setAttribute('data-theme', 'light');
    await expect(getComputedStyle(table).backgroundColor).toBe('rgb(247, 247, 239)');
  },
};
export const Dark: Story = { globals: { theme: 'dark' } };
