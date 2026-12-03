import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, within } from 'storybook/test';
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion';
import { AccordionFocusExample, AccordionMultipleExample, AccordionPlayground, AccordionRequiredExample } from '@/components/accordion-examples';

const meta = {
  title: 'Components/Accordion',
  component: Accordion,
  tags: ['autodocs'],
  args: { type: 'single', collapsible: true, defaultValue: 'product' },
  argTypes: { type: { control: false }, collapsible: { control: 'boolean' }, disabled: { control: 'boolean' }, value: { control: false }, defaultValue: { control: false }, onValueChange: { control: false } },
  render: args => <Accordion {...args} style={{ maxWidth: '36rem' }}>
    <AccordionItem value="product"><AccordionTrigger>What is included?</AccordionTrigger><AccordionContent>Frame, hardware and assembly guide.</AccordionContent></AccordionItem>
    <AccordionItem value="shipping"><AccordionTrigger>Shipping</AccordionTrigger><AccordionContent>Tracking arrives by email.</AccordionContent></AccordionItem>
    <AccordionItem value="returns"><AccordionTrigger>Returns</AccordionTrigger><AccordionContent>Contact the workshop within 30 days.</AccordionContent></AccordionItem>
  </Accordion>,
  parameters: { docs: { description: { component: 'Single or multiple Radix disclosures. Trigger owns an h3 (configurable headingLevel), refs target the underlying div/button, and all styles and fonts install without Tailwind or a provider.' } } },
} satisfies Meta<typeof Accordion>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Single: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const first = canvas.getByRole('button', { name: 'What is included?' });
    const shipping = canvas.getByRole('button', { name: 'Shipping' });
    await expect(first).toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(first);
    await expect(first).toHaveAttribute('aria-expanded', 'false');
    await userEvent.tab({ shift: true });
    await userEvent.tab();
    await expect(first).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    await expect(shipping).toHaveFocus();
    await userEvent.keyboard(' ');
    await expect(shipping).toHaveAttribute('aria-expanded', 'true');
    const panel = canvas.getByRole('region', { name: 'Shipping' });
    await expect(panel).toHaveAttribute('id', shipping.getAttribute('aria-controls'));
    await expect(panel).toHaveAttribute('aria-labelledby', shipping.id);
    await userEvent.keyboard('{End}');
    await expect(canvas.getByRole('button', { name: 'Returns' })).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    await expect(first).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(first).toHaveAttribute('aria-expanded', 'true');
    await expect(shipping).toHaveAttribute('aria-expanded', 'false');
  },
};
export const Multiple: Story = {
  render: () => <AccordionMultipleExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const first = canvas.getByRole('button', { name: 'What is included?' });
    const last = canvas.getByRole('button', { name: 'Can I return my order?' });
    await expect(first).toHaveAttribute('aria-expanded', 'true');
    await expect(last).toHaveAttribute('aria-expanded', 'true');
    await expect(canvas.getByRole('button', { name: 'When will my order ship?' })).toBeDisabled();
    await userEvent.tab();
    await expect(first).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    await expect(last).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    await expect(last).toHaveAttribute('aria-expanded', 'false');
    await expect(first).toHaveAttribute('aria-expanded', 'true');
    await userEvent.keyboard('{Home}');
    await expect(first).toHaveFocus();
    await userEvent.keyboard('{ArrowUp}');
    await expect(last).toHaveFocus();
  },
};
export const NonCollapsible: Story = {
  render: () => <AccordionRequiredExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const first = canvas.getByRole('button', { name: 'What is included?' });
    await expect(first).toHaveAttribute('aria-disabled', 'true');
    await userEvent.click(first);
    await expect(first).toHaveAttribute('aria-expanded', 'true');
    await userEvent.click(canvas.getByRole('button', { name: 'When will my order ship?' }));
    await expect(first).toHaveAttribute('aria-expanded', 'false');
  },
};
export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvasElement }) => {
    for (const trigger of within(canvasElement).getAllByRole('button')) await expect(trigger).toBeDisabled();
    await expect(within(canvasElement).getByRole('region', { name: 'What is included?' })).toBeVisible();
    await userEvent.tab();
    for (const trigger of within(canvasElement).getAllByRole('button')) await expect(trigger).not.toHaveFocus();
  },
};
export const ControlledAndRef: Story = {
  render: () => <AccordionFocusExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole('link')).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole('button', { name: 'Open and focus shipping' }));
    const trigger = canvas.getByRole('button', { name: 'Shipping details' });
    await expect(trigger).toHaveFocus();
    await expect(trigger).toHaveAttribute('aria-expanded', 'true');
    await userEvent.tab();
    await expect(canvas.getByRole('link')).toHaveFocus();
    await userEvent.tab({ shift: true });
    await userEvent.keyboard('{Enter}');
    await expect(canvas.getByRole('status')).toHaveTextContent('Open: none');
  },
};
export const HorizontalRtl: Story = {
  args: { orientation: 'horizontal', dir: 'rtl' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await userEvent.keyboard('{ArrowLeft}');
    await expect(canvas.getByRole('button', { name: 'Shipping' })).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    await expect(canvas.getByRole('button', { name: 'What is included?' })).toHaveFocus();
  },
};
export const Playground: Story = { render: () => <AccordionPlayground /> };
export const Dark: Story = { globals: { theme: 'dark' } };
