import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, within } from 'storybook/test';
import { Pagination } from '@/components/ui/pagination';
import { LocalPaginationExample, PaginationAnchorsExample, PaginationCustomExample, PaginationPlayground } from '@/components/pagination-examples';

const meta = {
  title: 'Components/Pagination',
  tags: ['autodocs'],
  component: Pagination,
  render: () => <LocalPaginationExample />,
  parameters: { docs: { description: { component: 'Native named navigation/list/page anchors with actual refs. isActive sets aria-current=page; consumers own destinations/content/state. disabled removes href, skips Tab and prevents clicks; aria-disabled alone does not. Previous/Next share the link contract; ellipsis is decorative and noninteractive. No router, page-range engine, data fetching or Button dependency. Independent scoped font/CSS; nearest nested/live themes require CSS @scope support.' } } },
} satisfies Meta<typeof Pagination>;
export default meta;
type Story = StoryObj<typeof meta>;

export const LocalContent: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('navigation', { name: 'Review notes pages' }).tagName).toBe('NAV');
    await expect(canvas.getByRole('link', { name: 'Page 2' })).toHaveAttribute('aria-current', 'page');
    await userEvent.click(canvas.getByRole('link', { name: 'Page 1' }));
    await expect(canvas.getByText('Warm paper palette')).toBeVisible();
    const previous = canvasElement.querySelector('a[aria-label="Go to previous page"]')!;
    await expect(previous).not.toHaveAttribute('href');
    await expect(previous).toHaveAttribute('aria-disabled', 'true');
    await expect(previous).toHaveAttribute('tabindex', '-1');
    await userEvent.click(previous);
    await expect(canvas.getByRole('heading', { name: 'Review notes — page 1 of 3' })).toBeVisible();
    await userEvent.click(canvas.getByRole('link', { name: 'Page 2' }));
  },
};
export const FirstPage: Story = { render: () => <LocalPaginationExample initialPage={1} /> };
export const LastPage: Story = { render: () => <LocalPaginationExample initialPage={3} /> };
export const NativeAnchorsAndRef: Story = { render: () => <PaginationAnchorsExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: 'Focus link ref' }));
    const link = canvas.getByRole('link', { name: '1' });
    await expect(link).toHaveFocus();
    await expect(canvas.getByRole('status')).toHaveTextContent('A');
    await expect(link).toHaveAttribute('title', 'Native archive link');
    await userEvent.tab();
    await userEvent.tab();
    await expect(canvas.getByRole('link', { name: '5' })).toHaveFocus();
    await userEvent.tab({ shift: true });
    await userEvent.tab({ shift: true });
    await expect(getComputedStyle(link).outlineWidth).toBe('2px');
    await userEvent.keyboard('{Enter}');
    await expect(canvas.getByRole('heading', { name: 'Archive 1: Foundations' })).toHaveFocus();
    await expect(canvas.getByRole('status')).toHaveTextContent('Opened archive 1');
  },
};
export const LongLabelsAndCustomization: Story = { render: () => <PaginationCustomExample /> };
export const Playground: Story = { render: () => <PaginationPlayground /> };
export const ScopedThemes: Story = {
  render: () => <div className="dark" style={{ display: 'grid', gap: '1rem', minWidth: 0 }}>
    <LocalPaginationExample label="Outer dark" />
    <div data-theme="light" data-live-theme style={{ minWidth: 0 }}><LocalPaginationExample label="Nested light" />
      <div className="dark"><LocalPaginationExample label="Deeper dark" /></div>
    </div>
  </div>,
  play: async ({ canvasElement }) => {
    const nav = within(canvasElement).getByRole('navigation', { name: 'Nested light' });
    await expect(getComputedStyle(nav).backgroundColor).toBe('rgb(247, 247, 239)');
    const boundary = canvasElement.querySelector('[data-live-theme]')!;
    boundary.setAttribute('data-theme', 'dark');
    await expect(getComputedStyle(nav).backgroundColor).toBe('rgb(32, 34, 29)');
    boundary.setAttribute('data-theme', 'light');
    await expect(getComputedStyle(nav).backgroundColor).toBe('rgb(247, 247, 239)');
  },
};
export const Dark: Story = { globals: { theme: 'dark' } };
