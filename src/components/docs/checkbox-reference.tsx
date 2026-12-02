import styles from './documentation-page.module.css';

const props = [
  ['checked', "boolean | 'indeterminate'", 'Not set', 'Controlled state. Pair with onCheckedChange; derive mixed state from child selections.'],
  ['defaultChecked', "boolean | 'indeterminate'", 'false', 'Initial uncontrolled state, restored by native form reset. Do not switch between controlled and uncontrolled.'],
  ['onCheckedChange', "(checked: boolean | 'indeterminate') => void", 'Not set', 'Called on user state changes. Activating an indeterminate control produces true.'],
  ['disabled', 'boolean', 'false', 'Prevents activation, skips Tab and excludes the value from form submission.'],
  ['required', 'boolean', 'false', 'Requires a checked value during native form validation. Mixed is not checked.'],
  ['name / value', 'string / string', 'Not set / "on"', 'The enabled, checked form value. Unchecked and indeterminate controls do not submit.'],
  ['form', 'string', 'Not set', 'Associates the internal input with a form by id for submission. External-form reset is not guaranteed; see the limitation below.'],
  ['id / aria-*', 'Native attributes', 'Not set', 'Use id with a native label htmlFor; aria-describedby associates supporting text.'],
  ['className / style', 'string / React.CSSProperties', 'Not set', 'Additional styling on the root. State is exposed through data-state.'],
  ['ref', 'React.Ref<HTMLButtonElement>', 'Not set', 'Forwarded to the Radix button root, not its internal form input. Supports focus().'],
] as const;

export function CheckboxReference() {
  return <>
    <section id="checkbox-accessibility" tabIndex={-1} aria-labelledby="checkbox-accessibility-title" className={`${styles.reference} space-y-4`}>
      <h2 id="checkbox-accessibility-title" className="text-xl font-semibold"><a href="#checkbox-accessibility">Accessibility</a></h2>
      <ul>
        <li><strong>Label every choice.</strong> Use a native label wrapping the checkbox or a label with htmlFor matching its unique id. Use aria-label or aria-labelledby when a visible label is not possible. Associate descriptions and errors with aria-describedby.</li>
        <li><strong>Keep keyboard access.</strong> Tab focuses enabled controls; Space toggles them. Enter does not toggle a Checkbox. The visible focus ring is preserved in both themes. Disabled controls cannot activate and are skipped by Tab; explain why an option is unavailable in nearby text.</li>
        <li><strong>Expose mixed state.</strong> Radix reports role=checkbox and aria-checked as true, false or mixed. The dash is decorative. Use indeterminate for a partially selected group, not as a third independent preference. Group related choices with a fieldset and legend.</li>
        <li><strong>Use the right primitive.</strong> Checkboxes represent independent choices, often saved with a form; switches represent an immediate on/off setting. Required uses the browser’s validation. Provide visible error guidance and do not rely on color alone.</li>
      </ul>
    </section>
    <section id="checkbox-api" tabIndex={-1} aria-labelledby="checkbox-api-title" className={`${styles.reference} space-y-4`}>
      <h2 id="checkbox-api-title" className="text-xl font-semibold"><a href="#checkbox-api">API reference</a></h2>
      <p>Import <code>{'{ Checkbox, type CheckboxProps }'}</code> from <code>@/components/ui/yads-checkbox</code>. Props use Radix Checkbox Root except asChild, children and dangerouslySetInnerHTML, which are intentionally unsupported: Checkbox owns its semantic button root and decorative indicator. The ref targets that button. Place labels and descriptions alongside or around Checkbox, not inside it.</p>
      <div className={styles.tableScroll} role="region" aria-label="Checkbox props" tabIndex={0}>
        <table>
          <caption className="sr-only">Checkbox props, types, defaults and behavior</caption>
          <thead><tr><th scope="col">Prop</th><th scope="col">Type</th><th scope="col">Default</th><th scope="col">Description</th></tr></thead>
          <tbody>{props.map(([name, type, defaultValue, description]) => <tr key={name}><th scope="row"><code>{name}</code></th><td><code>{type}</code></td><td><code>{defaultValue}</code></td><td>{description}</td></tr>)}</tbody>
        </table>
      </div>
      <h3 className="text-base font-semibold">Native attributes and forms</h3>
      <p>Root button attributes, data-*, aria-*, style and event handlers are forwarded. Radix owns type=&quot;button&quot;, role, checked semantics and Space behavior; use onCheckedChange rather than input onChange. In a form, Radix renders an internal input for validation, form events and name/value submission. The root itself is not a native input; the ref points to a button. Children are reserved for the decorative indicator; place labels and descriptions outside Checkbox.</p>
      <p>When nested inside a form, uncontrolled native reset restores the initial defaultChecked. For controlled state, handle the form’s onReset and restore application state yourself. Mixed is neither checked nor submitted. Disabled checked values are excluded from FormData.</p>
      <p><strong>External form limitation:</strong> in the tested Radix Checkbox 1.4.1, an explicit form id associates the internal input for submission, but native reset does not restore an uncontrolled root outside that form. Prefer nesting Checkbox inside the form, as in the example; otherwise control checked and restore it from the form’s onReset. This wrapper does not patch that upstream behavior.</p>
      <h3 className="text-base font-semibold">Styling and playground defaults</h3>
      <p>The root exposes data-state=&quot;checked&quot;, &quot;unchecked&quot; or &quot;indeterminate&quot;, and data-disabled when disabled. The scoped stylesheet includes light colors and a dark palette under a .dark ancestor, independent of host theme variables. Reset playground restores unchecked and enabled. Customization is ordinary CSS, not a variant or size prop.</p>
    </section>
  </>;
}
