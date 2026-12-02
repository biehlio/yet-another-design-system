import { useState } from 'react';
import { Slot } from '@radix-ui/react-slot';
import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, within } from 'storybook/test';
import { Button } from '@/components/ui/button';

function LinkContract() {
  const [activations, setActivations] = useState(0);
  const [loading, setLoading] = useState(false);
  const activate = () => setActivations((count) => count + 1);
  return <div style={{ display: 'grid', gap: 16 }}>
    <Button asChild onClick={activate}><a href="#link-target" onClick={activate}>Enabled link</a></Button>
    <Slot onClick={activate}>
      <Button asChild disabled onClick={activate} onClickCapture={activate} onKeyDown={activate}>
        <a href="#blocked-target" aria-disabled="false" tabIndex={0} onClick={activate} onClickCapture={activate} onKeyDownCapture={activate} onKeyUp={activate}>
          <span onClick={activate}>Disabled link</span>
        </a>
      </Button>
    </Slot>
    <Button asChild disabled loading onClick={activate}>
      <a href="#blocked-pending-target" tabIndex={0} onClick={activate}>Disabled pending link</a>
    </Button>
    <Button asChild loading={loading} onClick={activate}>
      <a href="#pending-target" aria-busy="false" aria-disabled="false" onClick={activate} onClickCapture={activate} onKeyDown={activate}>Pending link</a>
    </Button>
    <Button onClick={() => setLoading((value) => !value)}>Toggle pending</Button>
    <Button disabled onClick={activate}>Native disabled</Button>
    <Button onClick={activate}>Native enabled</Button>
    <output aria-label="Activations">{activations}</output>
    <p id="link-target">Link destination</p>
  </div>;
}

const meta = {
  title: 'Components/Button links',
  component: LinkContract,
  parameters: { controls: { disable: true } },
} satisfies Meta<typeof LinkContract>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Contract: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const disabled = canvas.getByRole('link', { name: 'Disabled link' });
    await expect(disabled).toHaveAttribute('aria-disabled', 'true');
    await expect(disabled).not.toHaveAttribute('disabled');
    await expect(disabled).not.toHaveAttribute('href');
    await expect(disabled).toHaveAttribute('tabindex', '-1');
    await userEvent.click(disabled);
    disabled.focus();
    await userEvent.keyboard('{Enter} ');
    const disabledPending = canvas.getByRole('link', { name: 'Disabled pending link' });
    await expect(disabledPending).toHaveAttribute('aria-busy', 'true');
    await expect(disabledPending).toHaveAttribute('tabindex', '-1');
    await expect(disabledPending).not.toHaveAttribute('disabled');
    await userEvent.click(disabledPending);
    disabledPending.focus();
    await userEvent.keyboard('{Enter} ');
    await expect(canvas.getByLabelText('Activations')).toHaveTextContent('0');
    const enabled = canvas.getByRole('link', { name: 'Enabled link' });
    await userEvent.click(enabled);
    await expect(canvas.getByLabelText('Activations')).toHaveTextContent('2');
    await userEvent.click(canvas.getByRole('button', { name: 'Toggle pending' }));
    const pending = canvas.getByRole('link', { name: /^Pending link$/ });
    pending.focus();
    await expect(pending).toHaveAttribute('aria-busy', 'true');
    await expect(pending).toHaveAttribute('aria-disabled', 'true');
    await expect(pending).not.toHaveAttribute('disabled');
    await expect(pending).toHaveAttribute('tabindex', '0');
    await userEvent.click(pending);
    await userEvent.keyboard('{Enter} ');
    await expect(pending).toHaveFocus();
    await expect(pending).toHaveAccessibleName('Pending link');
    await expect(canvas.getByLabelText('Activations')).toHaveTextContent('2');
  },
};

export const Dark: Story = { ...Contract, globals: { theme: 'dark' } };
