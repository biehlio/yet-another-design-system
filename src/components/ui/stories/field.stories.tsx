import { useId, useRef } from 'react';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, within } from 'storybook/test';
import { Field, FieldSet, FieldLegend, FieldLabel, FieldDescription } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { FieldFormExample, FieldHelperExample, FieldPlayground } from '@/components/field-examples';

const meta = {
  title: 'Components/Field',
  tags: ['autodocs'],
  component: Field,
  args: { orientation: 'vertical' },
  argTypes: { orientation: { control: 'select', options: ['vertical', 'horizontal', 'responsive'] } },
  render: function LabeledField(args) {
    const id = useId();
    return <Field {...args}>
      <FieldLabel htmlFor={id}>Email</FieldLabel>
      <Input id={id} type="email" aria-describedby={`${id}-help`} />
      <FieldDescription id={`${id}-help`}>We send only account updates.</FieldDescription>
    </Field>;
  },
  parameters: { docs: { description: { component: 'Native compositional labels, descriptions, errors and fieldsets. Associations are explicit on the actual control. No form framework, child cloning, implicit validation or theme provider. Responsive fields adapt to their containing FieldGroup.' } } },
} satisfies Meta<typeof Field>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Email: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('textbox', { name: 'Email' });
    await userEvent.click(canvas.getByText('Email', { selector: 'label' }));
    await expect(input).toHaveFocus();
    await expect(input).toHaveAccessibleDescription('We send only account updates.');
  },
};
export const HelperAndError: Story = {
  render: () => <FieldHelperExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByRole('textbox', { name: 'Reply email (required)' });
    await expect(input).toHaveAccessibleDescription('We only use this to reply to your message. Enter a valid email address.');
    await expect(input).toHaveAttribute('aria-invalid', 'true');
    await userEvent.clear(input);
    await userEvent.type(input, 'new@example.com');
    await expect(input).not.toHaveAttribute('aria-invalid');
    await expect(input).toHaveAccessibleDescription('We only use this to reply to your message.');
  },
};
export const NativeForm: Story = {
  render: () => <FieldFormExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole('group', { name: 'Profile' })).toHaveAccessibleDescription('Your public name and a short introduction.');
    await expect(canvas.getByRole('group', { name: 'Notifications' })).toBeInTheDocument();
    const checkbox = canvas.getByRole('checkbox', { name: 'Product updates' });
    await expect(checkbox).toHaveAccessibleDescription('Occasional release notes. Uncheck to opt out.');
    await userEvent.click(canvas.getByText('Product updates', { selector: 'label' }));
    await expect(checkbox).not.toBeChecked();
    checkbox.focus();
    await userEvent.keyboard(' ');
    await expect(checkbox).toBeChecked();
    const input = canvas.getByRole('textbox', { name: 'Display name (required)' });
    await userEvent.clear(input);
    await userEvent.type(input, 'Taylor{Enter}');
    await expect(canvas.getByRole('status')).toHaveTextContent('Saved locally: Taylor; updates on; Hello there');
    await userEvent.click(canvas.getByRole('button', { name: 'Reset form' }));
    await expect(input).toHaveValue('Alex');
    await expect(canvas.getByRole('status')).toHaveTextContent('');
  },
};
export const DisabledFieldset: Story = {
  render: function DisabledExample() {
    const id = useId();
    const ref = useRef<HTMLFieldSetElement>(null);
    return <FieldSet ref={ref} disabled data-ref="fieldset">
      <FieldLegend>Unavailable profile</FieldLegend>
      <Field><FieldLabel htmlFor={id}>Display name</FieldLabel><Input id={id} name="name" defaultValue="Alex" /></Field>
    </FieldSet>;
  },
  play: async ({ canvasElement }) => {
    const input = within(canvasElement).getByRole('textbox', { name: 'Display name' });
    await expect(input).toBeDisabled();
    await userEvent.tab();
    await expect(input).not.toHaveFocus();
  },
};
export const KeyboardAndRef: Story = {
  render: function RefExample() {
    const id = useId();
    const ref = useRef<HTMLLabelElement>(null);
    return <Field>
      <button type="button" onClick={() => ref.current?.click()}>Activate label ref</button>
      <FieldLabel ref={ref} htmlFor={id}>Ref email</FieldLabel><Input id={id} />
    </Field>;
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.tab();
    await userEvent.keyboard('{Enter}');
    const input = canvas.getByRole('textbox', { name: 'Ref email' });
    await expect(input).toHaveFocus();
    await expect(getComputedStyle(input).outlineWidth).toBe('2px');
  },
};
export const Playground: Story = { render: () => <FieldPlayground /> };
export const Dark: Story = { globals: { theme: 'dark' } };
