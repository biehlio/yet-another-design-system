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

import {
  SwitchUncontrolledResetExample,
  switchUncontrolledResetSource,
} from './switch-uncontrolled-reset-example';
import {
  SwitchControlledResetExample,
  switchControlledResetSource,
} from './switch-controlled-reset-example';

import {
  SwitchExternalFormExample,
  switchExternalFormSource,
} from './switch-external-form-example';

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
          <code>@radix-ui/react-switch</code> 1.4.1. The reset and external form
          recipes below describe their tested support and limitations.
        </p>
        <ExampleFrame
          source={switchRequiredSource}
          preview={<SwitchRequiredExample />}
        />
      </section>

      <section
        id="switch-reset-uncontrolled"
        tabIndex={-1}
        aria-labelledby={`${id}-reset-uncontrolled-title`}
        className="min-w-0 space-y-4"
      >
        <h2
          id={`${id}-reset-uncontrolled-title`}
          className="text-xl font-semibold"
        >
          <a
            href="#switch-reset-uncontrolled"
            className="underline-offset-4 hover:underline"
          >
            Uncontrolled reset
          </a>
        </h2>
        <p className="text-sm leading-relaxed">
          A native reset button restores the mounted switch’s initial{' '}
          <code>defaultChecked</code> state. Try changing both settings,
          resetting repeatedly, then submitting to inspect actual{' '}
          <code>FormData</code>. Unchecked still means omitted, not false.
          Changing <code>defaultChecked</code> later is not ongoing control.
        </p>
        <p className="text-sm leading-relaxed">
          These reset recipes declare a minimum of{' '}
          <code>@radix-ui/react-switch</code> 1.3.3; registry installation uses{' '}
          <code>^1.3.3</code>. These recipes pass browser checks on 1.3.3 and
          1.4.1, not every intervening or future version. They demonstrate
          normal, uncanceled resets only. In tested 1.4.1, canceling a reset can
          still change Switch and parent state: do not rely on{' '}
          <code>preventDefault()</code> to preserve them.
        </p>
        <ExampleFrame
          source={switchUncontrolledResetSource}
          preview={<SwitchUncontrolledResetExample />}
        />
      </section>
      <section
        id="switch-reset-controlled"
        tabIndex={-1}
        aria-labelledby={`${id}-reset-controlled-title`}
        className="min-w-0 space-y-4"
      >
        <h2
          id={`${id}-reset-controlled-title`}
          className="text-xl font-semibold"
        >
          <a
            href="#switch-reset-controlled"
            className="underline-offset-4 hover:underline"
          >
            Controlled reset
          </a>
        </h2>
        <p className="text-sm leading-relaxed">
          Radix requests the mounted initial checked state on native reset. The
          parent must accept those requests through <code>onCheckedChange</code>
          , just as it accepts a toggle. Here <code>checked</code> and the
          visible parent output share that state. A fixed <code>checked</code>{' '}
          prop that ignores changes cannot synchronize reset. The form’s{' '}
          <code>onReset</code> only clears the old submission message; it does
          not set checked state.
        </p>
        <ExampleFrame
          source={switchControlledResetSource}
          preview={<SwitchControlledResetExample />}
        />
      </section>

      <section
        id="switch-external-form"
        tabIndex={-1}
        aria-labelledby={`${id}-external-title`}
        className="min-w-0 space-y-4"
      >
        <h2 id={`${id}-external-title`} className="text-xl font-semibold">
          <a
            href="#switch-external-form"
            className="underline-offset-4 hover:underline"
          >
            External form association
          </a>
        </h2>
        <p className="text-sm leading-relaxed">
          The switch is outside its form. Its <code>form</code> prop uses a
          generated ID to associate the native checkbox with exactly that
          mounted form for submission, required validation and reset. Copying
          this example twice creates independent owners.
        </p>
        <p className="text-sm leading-relaxed">
          Invalid events follow DOM ancestry, not form ownership. The shared
          container’s <code>onInvalid</code> handles the external checkbox’s
          error and focuses the visible switch; putting this handler only on the
          form misses it. This recipe assumes a stable form owner mounted with
          the switch. Missing owners, changing associations and canceled resets
          are not supported recipes here.
        </p>
        <ExampleFrame
          source={switchExternalFormSource}
          preview={<SwitchExternalFormExample />}
        />
      </section>
    </>
  );
}
