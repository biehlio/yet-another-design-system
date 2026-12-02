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

function resetPlay(controlled: boolean) {
  return async ({ canvasElement }: { canvasElement: HTMLElement }) => {
    const canvas = within(canvasElement);
    const example = within(
      canvas.getByRole('region', {
        name: controlled ? 'Controlled reset' : 'Uncontrolled reset',
      }),
    );
    const preview = within(
      example.getByRole('region', { name: 'Live preview' }),
    );
    const on = preview.getByRole('switch', { name: 'Initially on' });
    const off = preview.getByRole('switch', { name: 'Initially off' });
    const reset = preview.getByRole('button', { name: 'Reset settings' });
    const submit = preview.getByRole('button', { name: 'Submit settings' });
    const form = submit.closest('form')!;
    const state = async (initial: boolean) => {
      await waitFor(() =>
        expect(on).toHaveAttribute('aria-checked', String(initial)),
      );
      await expect(off).toHaveAttribute('aria-checked', String(!initial));
      if (controlled)
        await expect(
          preview.getByRole('status', { name: 'Parent state' }),
        ).toHaveTextContent(
          initial
            ? 'Parent state: on=true, off=false'
            : 'Parent state: on=false, off=true',
        );
      await expect(Array.from(new FormData(form).entries())).toEqual(
        initial ? [['initialOn', 'on']] : [['initialOff', 'weekly']],
      );
      await userEvent.click(submit);
      await expect(
        preview.getByRole('status', { name: 'Form result' }),
      ).toHaveTextContent(
        initial
          ? 'Submitted FormData: [["initialOn","on"]]'
          : 'Submitted FormData: [["initialOff","weekly"]]',
      );
    };
    await state(true);
    await userEvent.click(reset);
    await state(true);
    for (let i = 0; i < 2; i++) {
      await userEvent.click(preview.getByText('Initially on', { exact: true }));
      await userEvent.click(off);
      await state(false);
      await userEvent.click(reset);
      await state(true);
      await userEvent.click(reset);
      await state(true);
    }
  };
}

export const UncontrolledReset: Story = { play: resetPlay(false) };
export const ControlledReset: Story = { play: resetPlay(true) };
export const ExternalForm: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const example = within(
      canvas.getByRole('region', { name: 'External form association' }),
    );
    const preview = within(
      example.getByRole('region', { name: 'Live preview' }),
    );
    const toggle = preview.getByRole('switch', {
      name: 'External safety alerts',
    });
    const submit = preview.getByRole('button', {
      name: 'Submit external setting',
    });
    const reset = preview.getByRole('button', {
      name: 'Reset external setting',
    });
    const form = submit.closest('form')!;
    const entries: [string, FormDataEntryValue][][] = [];
    const record = () => entries.push(Array.from(new FormData(form).entries()));
    form.addEventListener('submit', record);
    try {
      await expect(toggle.closest('form')).toBeNull();
      for (let i = 0; i < 2; i++) {
        await userEvent.click(submit);
        await expect(entries).toHaveLength(i);
        await expect(preview.getByRole('alert')).toHaveTextContent(
          'Enable external safety alerts',
        );
        await expect(toggle).toHaveFocus();
        await userEvent.keyboard(' ');
        await expect(toggle).toHaveAttribute('aria-checked', 'true');
        await userEvent.click(submit);
        await expect(entries).toHaveLength(i + 1);
        await expect(entries[i]).toEqual([['externalSafety', 'enabled']]);
        await expect(
          preview.getByRole('status', { name: 'Form result' }),
        ).toHaveTextContent(
          'Submitted FormData: [["externalSafety","enabled"]]',
        );
        await userEvent.click(reset);
        await waitFor(() =>
          expect(toggle).toHaveAttribute('aria-checked', 'false'),
        );
        await expect(Array.from(new FormData(form).entries())).toEqual([]);
        await expect(preview.queryByRole('alert')).toBeNull();
        await userEvent.click(reset);
        await expect(toggle).toHaveAttribute('aria-checked', 'false');
        await expect(Array.from(new FormData(form).entries())).toEqual([]);
      }
    } finally {
      form.removeEventListener('submit', record);
    }
  },
};
export const UncontrolledResetDark: Story = {
  ...UncontrolledReset,
  globals: { theme: 'dark' },
};
export const ControlledResetDark: Story = {
  ...ControlledReset,
  globals: { theme: 'dark' },
};
export const ExternalFormDark: Story = {
  ...ExternalForm,
  globals: { theme: 'dark' },
};
