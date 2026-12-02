import styles from './documentation-page.module.css';

const props = [
  ['checked', 'boolean', 'Not set (uncontrolled)', 'Current state when controlled. Pair with onCheckedChange and let the parent accept changes.'],
  ['defaultChecked', 'boolean', 'false', 'Initial uncontrolled state, not ongoing control of a mounted switch.'],
  ['onCheckedChange', '(checked: boolean) => void', 'Not set', 'Receives the next state on activation and the mounted initial state on normal native reset. Controlled parents must accept the request.'],
  ['disabled', 'boolean', 'false', 'Prevents activation and sequential focus. Excluded from native validation and FormData.'],
  ['required', 'boolean', 'false', 'Associated native checkbox must be checked for valid submission while enabled. aria-required alone does not validate.'],
  ['name', 'string', 'Not set', 'FormData key. Unnamed switches contribute no entry.'],
  ['value', 'string', '"on"', 'Submitted value when named, checked and enabled. Unchecked switches are omitted, not submitted as false.'],
  ['form', 'string', 'Not set (ancestor form)', 'ID of the owning form, including an external form. Use a generated, stable ID and a mounted owner.'],
  ['id', 'string', 'Not set', 'Connect an external label with htmlFor. Generate instance-unique IDs, for example with useId.'],
  ['aria-label / aria-labelledby', 'string', 'Not set', 'Accessible name when a visible associated label is unavailable. The component supplies no fallback name.'],
  ['aria-describedby', 'string', 'Not set', 'Space-separated IDs of supporting description and error text; does not replace the name.'],
  ['className', 'string', 'Not set', 'Adds classes to the root. Existing data-state and data-disabled selectors support ordinary CSS recipes.'],
  ['ref', 'React.Ref<HTMLButtonElement>', 'Not set', 'Forwarded to the Radix Root button, for example to focus the visible control after invalid submission.'],
] as const;

export function SwitchReference() {
  return <>
    <section id="switch-accessibility" tabIndex={-1} aria-labelledby="switch-accessibility-title" className={`${styles.reference} space-y-4`}>
      <h2 id="switch-accessibility-title" className="text-xl font-semibold"><a href="#switch-accessibility">Accessibility</a></h2>
      <ul>
        <li><strong>Name the setting, not its state.</strong> Prefer a visible <code>label</code> linked by <code>htmlFor</code> and <code>id</code>. Keep the name stable when toggled. For visually unlabeled usage, supply <code>aria-label</code> or <code>aria-labelledby</code>. Switch has no automatic accessible name.</li>
        <li><strong>Associate supporting text.</strong> Use <code>aria-describedby</code> for descriptions and errors with unique IDs. Label placement and descriptions are composition, not Switch props. Related settings can use a <code>fieldset</code> and <code>legend</code>; each switch still needs its own name.</li>
        <li><strong>Keep keyboard behavior and focus.</strong> The root is a button with <code>role=&quot;switch&quot;</code> and <code>aria-checked</code>. Tab reaches enabled switches; Space and Enter toggle them. Disabled switches cannot activate and are skipped by Tab. Keep the existing focus ring, and explain unavailable settings in nearby text.</li>
        <li><strong>Use native validation with visible guidance.</strong> Radix supplies an associated checkbox for form participation. <code>required</code> blocks invalid submission, but browser default focus can land on that hidden checkbox. The <a href="#switch-required">required recipe</a> handles <code>onInvalid</code>, shows an error and focuses the visible root via its ref without bypassing validation. <code>aria-invalid</code> communicates the error; it does not validate.</li>
        <li><strong>Respect external ownership.</strong> Invalid events follow DOM ancestry, not the associated form. The <a href="#switch-external-form">external form recipe</a> handles them on a common container. Keep form owners mounted and IDs stable. Local results use status regions; no backend or persistence is included.</li>
      </ul>
    </section>
    <section id="switch-api" tabIndex={-1} aria-labelledby="switch-api-title" className={`${styles.reference} space-y-4`}>
      <h2 id="switch-api-title" className="text-xl font-semibold"><a href="#switch-api">API reference</a></h2>
      <p>Import <code>{'{ Switch }'}</code> from <code>@/components/ui/yads-switch</code>. The wrapper accepts <code>React.ComponentPropsWithoutRef&lt;typeof SwitchPrimitives.Root&gt;</code> and forwards its ref to <code>HTMLButtonElement</code>. There is no separately exported SwitchProps type. The root renders Radix’s button with its own Thumb.</p>
      <p>The wrapper owns <code>children</code>; arbitrary children and <code>asChild</code> composition are not supported recipes, even though inherited Radix types expose them. There are no sizes, variants, thumb slots/icons, render props or group APIs. Label position, descriptions and groups are ordinary React/HTML composition.</p>
      <p className="text-xs">Defaults below are component defaults, not a new configuration API. On narrow screens, focus the table and scroll horizontally to read every column.</p>
      <div className={styles.tableScroll} role="region" aria-label="Switch props" tabIndex={0}>
        <table style={{ minWidth: '56rem', tableLayout: 'fixed', overflowWrap: 'anywhere' }}>
          <colgroup>
            <col style={{ width: '20%' }} />
            <col style={{ width: '26%' }} />
            <col style={{ width: '16%' }} />
            <col style={{ width: '38%' }} />
          </colgroup>
          <caption className="sr-only">Switch props, types, defaults and behavior</caption>
          <thead><tr><th scope="col">Prop</th><th scope="col">Type</th><th scope="col">Default</th><th scope="col">Description</th></tr></thead>
          <tbody>{props.map(([name, type, defaultValue, description]) => <tr key={name}>
            <th scope="row"><code>{name}</code></th><td><code>{type}</code></td><td><code>{defaultValue}</code></td><td>{description}</td>
          </tr>)}</tbody>
        </table>
      </div>
      <h3 className="text-base font-semibold">Root attributes and styling</h3>
      <p>Native button attributes such as <code>title</code>, <code>style</code>, <code>aria-*</code>, <code>data-*</code> and event handlers are forwarded. Radix supplies <code>type=&quot;button&quot;</code>: toggling is not a submit action. Use separate submit/reset buttons. Preserve switch semantics rather than overriding role, aria-checked or type. The root exposes <code>data-state=&quot;checked&quot;</code> or <code>&quot;unchecked&quot;</code> and <code>data-disabled</code> when disabled. See <a href="#switch-customization">Customization</a> for className, state selectors and existing color variables without changing geometry or thumb travel.</p>
      <h3 className="text-base font-semibold">Forms, reset and tested limits</h3>
      <p>Only enabled, checked, named controls contribute to <code>FormData</code>. The default value is <code>on</code>; custom values replace it. There is no automatic false entry or hidden fallback. See <a href="#switch-submission">Native form submission</a> and <a href="#switch-required">Required validation</a>.</p>
      <p>Normal native reset restores the mounted initial state. In <a href="#switch-reset-controlled">controlled usage</a>, the parent must accept <code>onCheckedChange</code> requests; a fixed checked prop that ignores them cannot synchronize the UI, parent and submitted data. <a href="#switch-reset-uncontrolled">Uncontrolled reset</a> restores initial defaultChecked. Changing defaultChecked later is not ongoing control.</p>
      <p>Registry dependency: <code>@radix-ui/react-switch@^1.3.3</code>. The reset/external form recipes are browser-tested on the minimum 1.3.3 and installed 1.4.1, not every intervening or future release. Only normal, uncanceled resets with stable, mounted form owners are demonstrated. An upstream 1.4.1 limitation means canceling reset with <code>preventDefault()</code> can still change Switch and parent state. Do not rely on cancellation to preserve them. Missing/dynamically replaced owners and changing form associations are not supported recipes here.</p>
      <h3 className="text-base font-semibold">Playground defaults</h3>
      <p>Reset restores unchecked, enabled, “Push notifications”, “Receive updates about your account.” and the label after the switch. The playground is controlled; copied source initializes its own state to the current checked value. Label, description and label position are recipe controls, not public props. Blank or whitespace-only labels use the playground-only accessible fallback “Push notifications”; blank descriptions are omitted. The component itself supplies neither label nor description.</p>
    </section>
  </>;
}
