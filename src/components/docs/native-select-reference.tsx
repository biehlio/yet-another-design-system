import styles from './documentation-page.module.css';

const props = [
  ['children', 'ReactNode', 'Not set', 'Compose native option and optgroup elements. Provide option values and group labels; no custom popup or wrappers are required.'],
  ['id / name', 'string', 'Not set', 'Associate a visible label with id/htmlFor. name includes enabled selected values in FormData. No IDs or labels are generated.'],
  ['value / onChange', 'Native value / ChangeEventHandler<HTMLSelectElement>', 'Not set', 'Controlled: update value synchronously on change. Use an array for multiple; read selectedOptions for all selected values. Do not switch controlled/uncontrolled.'],
  ['defaultValue', 'string | number | readonly string[]', 'Not set', 'Initial uncontrolled selection. Native reset restores it; do not combine with value or set selected on options. Without a value the browser selects the first available option in a single-select.'],
  ['disabled', 'boolean', 'false', 'Native: unavailable, skipped by Tab and excluded from submission. Options and optgroups may also be disabled independently.'],
  ['required', 'boolean', 'false', 'Native constraint validation; no messages or aria-invalid are generated. For a single-select placeholder use an empty first option directly inside the select.'],
  ['size', 'number', 'Not set (browser default)', 'Native visible row count, not a visual variant. Values greater than 1 show a listbox without the decorative chevron.'],
  ['multiple', 'boolean', 'false', 'Allows several selections using platform-specific interactions. No chevron. Use FormData.getAll(name) for repeated values.'],
  ['form', 'string', 'Not set', 'Associates the select with a form by its id, including when outside that form. Submission and reset remain native.'],
  ['aria-invalid / aria-describedby', 'Native ARIA values', 'Not set', 'true styles an invalid select. Connect external helper/error IDs; aria-invalid itself does not block submission.'],
  ['className / style', 'string / CSSProperties', 'Not set', 'Applied to the select, retaining its scoped class. No wrapper receives consumer props.'],
  ['ref', 'React.Ref<HTMLSelectElement>', 'Not set', 'Forwarded to the actual select for focus, selectedOptions and native validity methods.'],
] as const;

export function NativeSelectReference() {
  return <>
    <section id="native-select-accessibility" tabIndex={-1} aria-labelledby="native-select-accessibility-title" className={`${styles.reference} space-y-4`}>
      <h2 id="native-select-accessibility-title" className="text-xl font-semibold"><a href="#native-select-accessibility">Accessibility</a></h2>
      <ul>
        <li><strong>Give every select a visible name.</strong> Use a native <code>label</code> with <code>htmlFor</code> matching a unique select <code>id</code>. React <code>useId</code> supports repeated instances. Option text or a placeholder option is not a label.</li>
        <li><strong>Connect requirements and feedback.</strong> Mark required fields visibly and with <code>required</code>. Use <code>aria-describedby</code> to connect helper/error text and <code>aria-invalid=&quot;true&quot;</code> when showing an error. Include actionable text, not color alone. The application owns validation timing and feedback.</li>
        <li><strong>Keep native keyboard behavior.</strong> Tab reaches enabled selects; arrows and type-ahead navigate options according to the browser and OS. Popup opening and multiple-selection gestures vary by platform. Disabled selects leave the tab order and FormData; disabled options/groups cannot be chosen. Explain unavailability nearby.</li>
        <li><strong>Keep the browser in charge.</strong> Do not replace native roles, intercept navigation keys or add interactive content inside options. The SVG background chevron is decorative, absent from the accessibility tree and cannot intercept clicks. It is omitted for listboxes; forced-colors uses the browser arrow.</li>
      </ul>
      <p>Light is standalone by default. A containing <code>className=&quot;dark&quot;</code> enables scoped dark colors without global CSS or a theme provider. The option popup remains browser-owned; YADS does not promise pixel-identical OS styling.</p>
    </section>
    <section id="native-select-api" tabIndex={-1} aria-labelledby="native-select-api-title" className={`${styles.reference} space-y-4`}>
      <h2 id="native-select-api-title" className="text-xl font-semibold"><a href="#native-select-api">API reference</a></h2>
      <p>Import <code>{'{ NativeSelect, type NativeSelectProps }'}</code> from <code>@/components/ui/yads-native-select</code>. <code>NativeSelectProps</code> is <code>React.SelectHTMLAttributes&lt;HTMLSelectElement&gt;</code>. It renders one native select with no custom variants, value management or form-library dependency. Use native <code>option</code> and <code>optgroup</code> children.</p>
      <p className="text-xs">On narrow screens, focus the table and scroll horizontally to read all columns.</p>
      <div className={styles.tableScroll} role="region" aria-label="NativeSelect props" tabIndex={0}>
        <table>
          <caption className="sr-only">NativeSelect props, types, defaults and behavior</caption>
          <thead><tr><th scope="col">Prop</th><th scope="col">Type</th><th scope="col">Default</th><th scope="col">Description</th></tr></thead>
          <tbody>{props.map(([name, type, defaultValue, description]) => <tr key={name}><th scope="row"><code>{name}</code></th><td><code>{type}</code></td><td><code>{defaultValue}</code></td><td>{description}</td></tr>)}</tbody>
        </table>
      </div>
      <h3 className="text-base font-semibold">Native attributes and events</h3>
      <p>Native <code>autoComplete</code>, <code>onChange</code>, <code>onFocus</code>, <code>onBlur</code>, <code>onInvalid</code>, <code>aria-*</code>, <code>data-*</code> and other select attributes pass through unchanged. No value, ID, name, required state or label is supplied automatically. For a value that cannot be changed, present text or explain a disabled control, accounting for its exclusion from submission.</p>
      <h3 className="text-base font-semibold">Playground defaults</h3>
      <p>Reset restores enabled, controlled status “To do” (value <code>todo</code>). The state menu is a documentation control, not a component prop. The invalid preview demonstrates presentation rather than a validation algorithm.</p>
    </section>
  </>;
}
