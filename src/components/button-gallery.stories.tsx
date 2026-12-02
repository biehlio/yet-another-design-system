import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, within } from 'storybook/test';
import { ButtonGallery } from '@/components/button-gallery';

const meta = {
  title: 'Components/Button gallery',
  component: ButtonGallery,
  parameters: { controls: { disable: true } },
  render: () => (
    <div className="min-w-0 max-w-3xl">
      <ButtonGallery />
    </div>
  ),
} satisfies Meta<typeof ButtonGallery>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Gallery: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const variants = within(canvas.getByRole('region', { name: 'Variants' }));
    await expect(
      within(
        variants.getByRole('region', { name: 'Live preview' }),
      ).getAllByRole('button'),
    ).toHaveLength(6);
    const icon = within(canvas.getByRole('region', { name: 'Icon only' }));
    await expect(
      icon.getByRole('button', { name: 'Add item' }),
    ).toHaveAccessibleName('Add item');
    const disabled = within(canvas.getByRole('region', { name: 'Disabled' }));
    await expect(
      disabled.getByRole('button', { name: 'Unavailable' }),
    ).toBeDisabled();
    const customization = within(
      canvas.getByRole('region', { name: 'className customization' }),
    );
    const button = customization.getByRole('button', { name: 'Custom action' });
    await expect(getComputedStyle(button).borderTopStyle).toBe('dashed');
    await expect(button.getBoundingClientRect().height).toBe(48);
    await userEvent.click(
      customization.getByRole('button', { name: 'Expand source' }),
    );
    await expect(
      customization.getByRole('region', { name: 'React source' }),
    ).toHaveTextContent('className="yads-custom-action"');
    await expect(
      variants.getByRole('button', { name: 'Expand source' }),
    ).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(
      customization.getByRole('button', { name: 'Collapse source' }),
    );
  },
};

export const Dark: Story = { ...Gallery, globals: { theme: 'dark' } };
