import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { SwitchFormExamples } from './switch-form-examples';

const meta = {
  title: 'Documentation/Switch forms',
  component: SwitchFormExamples,
  tags: ['autodocs'],
} satisfies Meta<typeof SwitchFormExamples>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Submission: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const example = within(
      canvas.getByRole('region', { name: 'Native form submission' }),
    );
    const preview = within(
      example.getByRole('region', { name: 'Live preview' }),
    );
    const submit = preview.getByRole('button', { name: 'Submit preferences' });
    const form = submit.closest('form')!;
    const entries: [string, FormDataEntryValue][][] = [];
    const record = () => entries.push(Array.from(new FormData(form).entries()));
    form.addEventListener('submit', record);
    try {
      await userEvent.click(submit);
      await expect(entries).toEqual([
        [
          ['updates', 'on'],
          ['digest', 'weekly'],
        ],
      ]);
      await expect(preview.getByRole('status')).toHaveTextContent(
        'Submitted FormData: [["updates","on"],["digest","weekly"]]',
      );
      await userEvent.click(
        preview.getByText('Product updates', { exact: true }),
      );
      await expect(
        preview.getByRole('switch', { name: 'Product updates' }),
      ).toHaveAttribute('aria-checked', 'false');
      await userEvent.click(
        preview.getByText('Weekly digest', { exact: true }),
      );
      await userEvent.keyboard(' ');
      await expect(
        preview.getByRole('switch', { name: 'Weekly digest' }),
      ).toHaveAttribute('aria-checked', 'true');
      await userEvent.keyboard('{Enter}');
      await userEvent.click(preview.getByText('Usage tips', { exact: true }));
      await expect(
        preview.getByRole('switch', { name: 'Usage tips' }),
      ).toHaveAttribute('aria-checked', 'true');
      await expect(
        preview.getByRole('switch', { name: 'Managed alerts' }),
      ).toBeDisabled();
      await userEvent.click(submit);
      await expect(entries).toEqual([
        [
          ['updates', 'on'],
          ['digest', 'weekly'],
        ],
        [['tips', 'on']],
      ]);
      await expect(preview.getByRole('status')).toHaveTextContent(
        'Submitted FormData: [["tips","on"]]',
      );
    } finally {
      form.removeEventListener('submit', record);
    }
  },
};

export const Required: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const example = within(
      canvas.getByRole('region', { name: 'Required validation' }),
    );
    const preview = within(
      example.getByRole('region', { name: 'Live preview' }),
    );
    const toggle = preview.getByRole('switch', {
      name: 'Enable safety alerts',
    });
    const submit = preview.getByRole('button', {
      name: 'Submit required setting',
    });
    const form = submit.closest('form')!;
    const entries: [string, FormDataEntryValue][][] = [];
    let invalids = 0;
    const record = () => entries.push(Array.from(new FormData(form).entries()));
    const invalid = (event: Event) => {
      invalids++;
      expect((event.target as HTMLInputElement).validity.valueMissing).toBe(
        true,
      );
    };
    form.addEventListener('submit', record);
    form.addEventListener('invalid', invalid, true);
    try {
      await userEvent.click(submit);
      await expect(entries).toEqual([]);
      await expect(invalids).toBe(1);
      await expect(preview.getByRole('alert')).toHaveTextContent(
        'Enable safety alerts before submitting',
      );
      await expect(toggle).toHaveFocus();
      await expect(toggle).toHaveAccessibleDescription(
        /Required while enabled.*Enable safety alerts before submitting/,
      );
      await userEvent.keyboard(' ');
      await waitFor(() => expect(preview.queryByRole('alert')).toBeNull());
      await expect(toggle).toHaveAttribute('aria-checked', 'true');
      await userEvent.click(submit);
      await expect(entries).toEqual([[['safety', 'on']]]);
      await expect(preview.getByRole('status')).toHaveTextContent(
        'Submitted FormData: [["safety","on"]]',
      );
      await userEvent.click(toggle);
      await userEvent.click(submit);
      await expect(entries).toHaveLength(1);
      await expect(invalids).toBe(2);
      await userEvent.click(
        preview.getByRole('checkbox', { name: 'Disable required setting' }),
      );
      await expect(toggle).toBeDisabled();
      await userEvent.tab();
      await expect(submit).toHaveFocus();
      await userEvent.click(submit);
      await expect(entries).toEqual([[['safety', 'on']], []]);
      await expect(invalids).toBe(2);
      await expect(preview.getByRole('status')).toHaveTextContent(
        'Submitted FormData: []',
      );
    } finally {
      form.removeEventListener('submit', record);
      form.removeEventListener('invalid', invalid, true);
    }
  },
};

export const SubmissionDark: Story = {
  ...Submission,
  globals: { theme: 'dark' },
};
export const RequiredDark: Story = { ...Required, globals: { theme: 'dark' } };
