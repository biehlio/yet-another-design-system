import styles from './documentation-page.module.css';

const props = [
  ['type', 'HTMLInputTypeAttribute', 'Browser default: text', 'Native input type. Examples use email; this primitive adds no type-specific widgets.'],
  ['id / name', 'string', 'Not set', 'Use id with label htmlFor; name includes the value in native form submission. No IDs or labels are generated.'],
  ['value / onChange', 'Native value / ChangeEventHandler<HTMLInputElement>', 'Not set', 'Controlled usage: supply value and update it synchronously in onChange. Do not switch between controlled and uncontrolled.'],
  ['defaultValue', 'Native input value', 'Not set', 'Initial value for uncontrolled usage; browser reset restores it. Do not combine with value.'],
  ['disabled', 'boolean', 'false', 'Native: not editable, skipped by Tab and excluded from FormData.'],
  ['readOnly', 'boolean', 'false', 'Native: not editable, still focusable, selectable and submitted. Dashed border distinguishes it.'],
  ['required', 'boolean', 'false', 'Uses browser constraint validation. Input does not generate messages or aria-invalid.'],
  ['aria-invalid', 'Native ARIA value', 'Not set', 'true adds error styling; connect explanatory text with aria-describedby. Does not block submission by itself.'],
  ['className / style', 'string / CSSProperties', 'Not set', 'Adds a class or inline styles to the input, without replacing the scoped class.'],
  ['ref', 'React.Ref<HTMLInputElement>', 'Not set', 'Forwarded to the actual input for focus, selection and native validity methods.'],
] as const;

export function InputReference() {
  return <>
    <section id="input-accessibility" tabIndex={-1} aria-labelledby="input-accessibility-title" className={`${styles.reference} space-y-4`}>
      <h2 id="input-accessibility-title" className="text-xl font-semibold"><a href="#input-accessibility">Accessibility</a></h2>
      <ul>
        <li><strong>Give every field a name.</strong> Prefer a visible native <code>label</code> with <code>htmlFor</code> matching a unique input <code>id</code>. Use React <code>useId</code> when a field is rendered repeatedly. A placeholder is not a label.</li>
        <li><strong>Explain requirements and errors.</strong> Mark required fields visibly and with <code>required</code>. Connect helper and error IDs using <code>aria-describedby</code>; set <code>aria-invalid=&quot;true&quot;</code> when you show an error. Include text rather than relying on color. The browser validates native constraints; Input does not manage feedback, focus or validation timing.</li>
        <li><strong>Preserve keyboard access.</strong> Tab focuses editable and read-only fields; the visible focus ring remains in both themes. Disabled fields are skipped and omitted from submission. Use readOnly when a value must remain selectable and submitted. Explain unavailable fields nearby.</li>
        <li><strong>Use native form semantics.</strong> Set <code>name</code>, a suitable <code>type</code> and <code>autoComplete</code>. Enter submits a valid form with a submit button; native constraints can prevent submission. For server failures, retain the entered value and connect an actionable error.</li>
      </ul>
      <p>Light is standalone by default. A containing <code>className=&quot;dark&quot;</code> opts into scoped dark colors without a theme provider or global variables.</p>
    </section>
    <section id="input-api" tabIndex={-1} aria-labelledby="input-api-title" className={`${styles.reference} space-y-4`}>
      <h2 id="input-api-title" className="text-xl font-semibold"><a href="#input-api">API reference</a></h2>
      <p>Import <code>{'{ Input, type InputProps }'}</code> from <code>@/components/ui/yads-input</code>. <code>InputProps</code> is <code>React.InputHTMLAttributes&lt;HTMLInputElement&gt;</code>; there are no custom variants or form-library dependencies. It renders one native input and forwards its ref.</p>
      <p className="text-xs">On narrow screens, focus the table and scroll horizontally to read all columns.</p>
      <div className={styles.tableScroll} role="region" aria-label="Input props" tabIndex={0}>
        <table>
          <caption className="sr-only">Input props, types, defaults and behavior</caption>
          <thead><tr><th scope="col">Prop</th><th scope="col">Type</th><th scope="col">Default</th><th scope="col">Description</th></tr></thead>
          <tbody>{props.map(([name, type, defaultValue, description]) => <tr key={name}>
            <th scope="row"><code>{name}</code></th><td><code>{type}</code></td><td><code>{defaultValue}</code></td><td>{description}</td>
          </tr>)}</tbody>
        </table>
      </div>
      <h3 className="text-base font-semibold">Native attributes and events</h3>
      <p>Native attributes including <code>placeholder</code>, <code>autoComplete</code>, <code>inputMode</code>, <code>pattern</code>, <code>minLength</code>, <code>maxLength</code>, <code>form</code>, <code>aria-*</code>, <code>data-*</code> and event handlers are forwarded unchanged. No type, value, ID, validation, or label is supplied automatically. Styles are designed for text-like inputs, not as a substitute for dedicated controls such as checkboxes, radios or file pickers.</p>
      <h3 className="text-base font-semibold">Playground defaults</h3>
      <p>Reset restores an editable controlled email field containing “hello@example.com”. The state menu is a documentation control, not an Input prop. The explicit invalid preview only demonstrates error presentation, not a validation algorithm.</p>
    </section>
  </>;
}
