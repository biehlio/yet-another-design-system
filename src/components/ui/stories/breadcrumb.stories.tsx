import { useRef, useState } from 'react';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, within } from 'storybook/test';
import { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, BreadcrumbSeparator, BreadcrumbEllipsis } from '@/components/ui/breadcrumb';
import { BreadcrumbPath, BreadcrumbWrapping, BreadcrumbOmission, BreadcrumbCustom, BreadcrumbPlayground } from '@/components/breadcrumb-examples';

const meta = {
  title: 'Components/Breadcrumb',
  tags: ['autodocs'],
  component: Breadcrumb,
  render: () => <BreadcrumbPath />,
  parameters: { docs: { description: { component: 'Native labeled nav, ordered list, real anchors and a noninteractive current page. Actual element refs and native props; no asChild, router, automatic hierarchy or Dropdown dependency. Separators and ellipsis are decorative. Scoped CSS and automatic JetBrains Mono need no Tailwind/reset/provider. Nearest explicit class/data-theme boundaries use CSS @scope.' } } },
} satisfies Meta<typeof Breadcrumb>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const nav = canvas.getByRole('navigation', { name: 'Documentation path' });
    await expect(nav.tagName).toBe('NAV');
    await expect(within(nav).getByRole('list').tagName).toBe('OL');
    await expect(within(nav).getAllByRole('listitem')).toHaveLength(3);
    await expect(canvas.getByText('Breadcrumb')).toHaveAttribute('aria-current', 'page');
    await expect(canvas.getByText('Breadcrumb')).not.toHaveAttribute('tabindex');
    const home = canvas.getByRole('link', { name: 'Home' });
    const components = canvas.getByRole('link', { name: 'Components' });
    await userEvent.tab();
    await expect(home).toHaveFocus();
    await expect(getComputedStyle(home).outlineWidth).toBe('2px');
    await userEvent.tab();
    await expect(components).toHaveFocus();
    await userEvent.tab({ shift: true });
    await expect(home).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(canvas.getByText('Home: the documentation library.')).toHaveFocus();
  },
};
export const Slash: Story = { render: () => <BreadcrumbPath separator="/" /> };
export const LongPath: Story = { render: () => <BreadcrumbWrapping /> };
export const VisualEllipsis: Story = { render: () => <BreadcrumbOmission />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const marker = canvas.getByText('…');
    await expect(marker.tagName).toBe('SPAN');
    await expect(marker).toHaveAttribute('aria-hidden', 'true');
    await expect(marker).not.toHaveAttribute('tabindex');
    await expect(canvas.queryByRole('button')).toBeNull();
  },
};
export const Customization: Story = { render: () => <BreadcrumbCustom /> };
export const PropsAndRef: Story = {
  render: function PropsAndRefExample() {
    const nav = useRef<HTMLElement>(null);
    const list = useRef<HTMLOListElement>(null);
    const item = useRef<HTMLLIElement>(null);
    const link = useRef<HTMLAnchorElement>(null);
    const page = useRef<HTMLSpanElement>(null);
    const separator = useRef<HTMLLIElement>(null);
    const ellipsis = useRef<HTMLSpanElement>(null);
    const [result, setResult] = useState('');
    return <div style={{ display: 'grid', gap: '1rem' }}>
      <button type="button" onClick={() => { setResult([nav, list, item, link, page, separator, ellipsis].map(ref => ref.current?.tagName).join(',')); link.current?.focus(); }}>Inspect refs and focus link</button>
      <Breadcrumb ref={nav} aria-labelledby="story-path-title" id="story-native-path" data-contract="nav" title="Native navigation">
        <BreadcrumbList ref={list} start={2}>
          <BreadcrumbItem ref={item} value={2}><BreadcrumbLink ref={link} href="#story-path-destination" target="_self" rel="author" title="Native anchor" onClick={event => setResult(event.currentTarget.tagName)}>Library</BreadcrumbLink></BreadcrumbItem>
          <BreadcrumbSeparator ref={separator}>/</BreadcrumbSeparator>
          <BreadcrumbItem aria-hidden="true"><BreadcrumbEllipsis ref={ellipsis} /></BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem><BreadcrumbPage ref={page}>Current</BreadcrumbPage></BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>
      <p id="story-path-title">Named native path</p>
      <p id="story-path-destination" tabIndex={-1}>Library destination.</p>
      <output>{result}</output>
    </div>;
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await expect(canvas.getByRole('button')).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(canvas.getByRole('status')).toHaveTextContent('NAV,OL,LI,A,SPAN,LI,SPAN');
    const link = canvas.getByRole('link', { name: 'Library' });
    await expect(link).toHaveFocus();
    await expect(link).toHaveAttribute('title', 'Native anchor');
    await expect(canvas.getByRole('navigation', { name: 'Named native path' })).toHaveAttribute('data-contract', 'nav');
    await userEvent.keyboard('{Enter}');
    await expect(canvas.getByRole('status')).toHaveTextContent('A');
    await expect(canvas.getByText('Library destination.')).toHaveFocus();
  },
};
export const Playground: Story = { render: () => <BreadcrumbPlayground /> };
export const Dark: Story = { globals: { theme: 'dark' } };
