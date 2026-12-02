'use client';

import { useId } from 'react';
import { ExampleFrame } from '@/components/docs/example-frame';
import {
  SwitchSubmissionExample,
  switchSubmissionSource,
} from './switch-submission-example';
import {
  SwitchRequiredExample,
  switchRequiredSource,
} from './switch-required-example';

export function SwitchFormExamples() {
  const id = useId();
  return (
    <>
      <section
        id="switch-submission"
        tabIndex={-1}
        aria-labelledby={`${id}-submission-title`}
        className="min-w-0 space-y-4"
      >
        <h2 id={`${id}-submission-title`} className="text-xl font-semibold">
          <a
            href="#switch-submission"
            className="underline-offset-4 hover:underline"
          >
            Native form submission
          </a>
        </h2>
        <p className="text-sm leading-relaxed">
          Submit to read real <code>FormData</code> locally, with no backend.
          Only enabled, checked switches with a <code>name</code> contribute an
          entry. The default <code>value</code> is <code>on</code>; a custom
          value replaces it. Unchecked, disabled and unnamed switches contribute
          nothing: there is no automatic false value or hidden fallback. Each
          setting has its own name.
        </p>
        <ExampleFrame
          source={switchSubmissionSource}
          preview={<SwitchSubmissionExample />}
        />
      </section>
      <section
        id="switch-required"
        tabIndex={-1}
        aria-labelledby={`${id}-required-title`}
        className="min-w-0 space-y-4"
      >
        <h2 id={`${id}-required-title`} className="text-xl font-semibold">
          <a
            href="#switch-required"
            className="underline-offset-4 hover:underline"
          >
            Required validation
          </a>
        </h2>
        <p className="text-sm leading-relaxed">
          <code>required</code> uses Radix’s associated checkbox for native
          browser validation, not just <code>aria-required</code>. Try
          submitting unchecked, then enable the setting and submit again.
          Disabling the setting excludes it from both validation and FormData.
        </p>
        <p className="text-sm leading-relaxed">
          The form’s <code>onInvalid</code> recipe replaces the invisible
          checkbox’s default tooltip/focus with a local error and focus on the
          visible, described switch. Preventing the invalid event’s default does
          not bypass validation or create a submit event.{' '}
          <code>aria-invalid</code> communicates the error; it does not
          validate. No new Switch validation prop is needed.
        </p>
        <p className="text-sm leading-relaxed">
          These recipes are browser-tested with{' '}
          <code>@radix-ui/react-switch</code> 1.4.1. Other versions allowed by
          the declared dependency range have not been verified here. Reset and
          external form association are not demonstrated here.
        </p>
        <ExampleFrame
          source={switchRequiredSource}
          preview={<SwitchRequiredExample />}
        />
      </section>
    </>
  );
}
