import { useId, useRef } from 'react';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { useArgs } from 'storybook/preview-api';
import { expect, userEvent, within, waitFor } from 'storybook/test';
import { Slider, type SliderProps } from '@/components/ui/slider';
import { SliderFormExample, SliderRangeExample, SliderPlayground } from '@/components/slider-examples';

const meta = {
  title: 'Components/Slider',
  tags: ['autodocs'],
  component: Slider,
  args: { value: [40], min: 0, max: 100, step: 5, disabled: false, orientation: 'horizontal' },
  argTypes: { onValueChange: { control: false }, onValueCommit: { control: false } },
  render: function NamedSlider(args) {
    const id = useId();
    const [current, updateArgs] = useArgs<SliderProps>();
    const range = (current.value?.length ?? 0) > 1;
    return <div style={{ display: 'grid', gap: '.75rem', width: '100%', maxWidth: '24rem' }}>
      <span id={id}>{range ? 'Volume range' : 'Volume'}</span>
      <Slider {...args} value={current.value} onValueChange={value => updateArgs({ value })}
        aria-labelledby={id} thumbLabels={range ? ['Minimum volume', 'Maximum volume'] : undefined} />
      <output>{current.value?.map(value => value + '%').join(' – ')}</output>
    </div>;
  },
  parameters: { docs: { description: { component: 'Thin Radix slider with one thumb per value, scoped square light/dark styles, root ref and explicit per-thumb names. Named disabled sliders still serialize in tested Radix 1.6.1; this is not native text-input validity or disabled submission behavior.' } } },
} satisfies Meta<typeof Slider>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Single: Story = {
  play: async ({ canvasElement }) => {
    const thumb = within(canvasElement).getByRole('slider', { name: 'Volume' });
    await userEvent.tab();
    await expect(thumb).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    await waitFor(() => expect(thumb).toHaveAttribute('aria-valuenow', '45'));
  },
};
export const Range: Story = {
  args: { value: [25, 75], minStepsBetweenThumbs: 2, preserveThumbOrder: true },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const low = canvas.getByRole('slider', { name: 'Minimum volume' });
    const high = canvas.getByRole('slider', { name: 'Maximum volume' });
    await userEvent.tab();
    await expect(low).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    await waitFor(() => expect(low).toHaveAttribute('aria-valuenow', '30'));
    await userEvent.tab();
    await expect(high).toHaveFocus();
  },
};
export const Disabled: Story = {
  args: { disabled: true },
  play: async ({ canvasElement }) => {
    const thumb = within(canvasElement).getByRole('slider', { name: 'Volume' });
    await userEvent.tab();
    await expect(thumb).not.toHaveFocus();
    await userEvent.click(thumb);
    await userEvent.keyboard('{ArrowRight}');
    await expect(thumb).toHaveAttribute('aria-valuenow', '40');
  },
};
export const Vertical: Story = { args: { orientation: 'vertical' } };
export const KeyboardAndRef: Story = {
  parameters: { controls: { disable: true } },
  render: function RefExample() {
    const ref = useRef<HTMLSpanElement>(null);
    return <div style={{ display: 'grid', gap: '1rem', maxWidth: '24rem' }}>
      <button onClick={() => ref.current?.querySelector<HTMLElement>('[role="slider"]')?.focus()}>Focus volume</button>
      <Slider ref={ref} defaultValue={[30]} aria-label="Volume" />
    </div>;
  },
  play: async ({ canvasElement }) => {
    await userEvent.tab(); await userEvent.keyboard('{Enter}');
    const thumb = within(canvasElement).getByRole('slider', { name: 'Volume' });
    await expect(thumb).toHaveFocus();
    await userEvent.keyboard('{Home}{PageUp}');
    await expect(thumb).toHaveAttribute('aria-valuenow', '10');
    await expect(getComputedStyle(thumb).outlineWidth).toBe('2px');
  },
};
export const NativeForm: Story = {
  parameters: { controls: { disable: true } }, render: () => <SliderFormExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const thumb = canvas.getByRole('slider', { name: 'Preferred volume' });
    await userEvent.tab(); await userEvent.keyboard('{ArrowRight}');
    await expect(thumb).toHaveAttribute('aria-valuenow', '35');
    await userEvent.click(canvas.getByRole('button', { name: 'Save preferences' }));
    await expect(canvasElement.querySelector('p[role="status"]')).toHaveTextContent('Submitted locally: [["volume","35"],["fixedVolume","50"]]');
    await userEvent.click(canvas.getByRole('button', { name: 'Reset form' }));
    await expect(thumb).toHaveAttribute('aria-valuenow', '30');
  },
};
export const HelpAndError: Story = {
  parameters: { controls: { disable: true } }, render: () => <SliderRangeExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const thumb = canvas.getByRole('slider', { name: 'Minimum price' });
    await expect(thumb).toHaveAttribute('aria-invalid', 'true');
    await userEvent.tab(); await userEvent.keyboard('{ArrowRight}');
    await expect(thumb).not.toHaveAttribute('aria-invalid');
    await expect(canvas.queryByText('Could not save this range. Adjust it before retrying.')).not.toBeInTheDocument();
  },
};
export const Playground: Story = { parameters: { controls: { disable: true } }, render: () => <SliderPlayground /> };
export const Dark: Story = { globals: { theme: 'dark' } };
