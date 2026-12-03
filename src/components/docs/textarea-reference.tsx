import styles from './documentation-page.module.css';

const props = [
  ['rows', 'number', '3', 'Initial visible line count. Explicit rows is honored; there is no fixed CSS height or automatic growth.'],
  ['id / name', 'string', 'Not set', 'Associate an external Label with id; name includes the value in FormData.'],
  ['value / onChange', 'Native value / ChangeEventHandler<HTMLTextAreaElement>', 'Not set', 'Controlled usage: update value synchronously on change. Do not switch control modes.'],
  ['defaultValue', 'Native textarea value', 'Not set', 'Initial uncontrolled value, restored by browser form reset. Do not combine with value.'],
  ['disabled', 'boolean', 'false', 'Not editable, skipped by Tab and excluded from submission.'],
  ['readOnly', 'boolean', 'false', 'Selectable, focusable and submitted, but not editable. Uses a dashed border.'],
  ['required / minLength / maxLength', 'boolean / number / number', 'Not set', 'Native constraints. Textarea does not create errors, counters or aria-invalid.'],
  ['aria-invalid', 'Native ARIA value', 'Not set', 'true styles the error border and focus ring; connect explanatory text with aria-describedby.'],
  ['form', 'string', 'Not set', 'Associates with a form ID, including when the textarea is outside that form.'],
  ['cols / wrap', 'number / "soft" | "hard" | "off"', 'Browser defaults', 'Native wrapping and submission behavior. Width is 100% by default; use CSS to change it.'],
  ['className / style', 'string / CSSProperties', 'Not set', 'Adds classes or styles while retaining the scoped class. Resize is CSS, not a component prop.'],
  ['ref', 'React.Ref<HTMLTextAreaElement>', 'Not set', 'Forwarded to the native textarea for focus, selection and native validity methods.'],
] as const;

export function TextareaReference() {
  return <>
    <section id="textarea-accessibility" tabIndex={-1} aria-labelledby="textarea-accessibility-title" className={`${styles.reference} space-y-4`}>
      <h2 id="textarea-accessibility-title" className="text-xl font-semibold"><a href="#textarea-accessibility">Accessibility</a></h2>
      <ul>
        <li><strong>Give the field a visible name.</strong> Compose YADS Label with htmlFor matching a unique textarea id. Use useId when rendering repeated fields. A placeholder is not a label.</li>
        <li><strong>Explain requirements and errors.</strong> Mark required fields visibly and with required. Associate help/errors using aria-describedby and set aria-invalid when the application shows an error. Do not rely on color alone.</li>
        <li><strong>Keep native keyboard behavior.</strong> Enter inserts a newline. Tab moves to the next control, rather than inserting indentation. Preserve the visible focus ring. Disabled fields are skipped; read-only values stay selectable and included in submission.</li>
        <li><strong>Leave room to write.</strong> Three rows are the default, with vertical manual resizing. Long content scrolls internally. Consumers can supply more rows or override resize; do not require pointer resizing to make the field usable.</li>
        <li><strong>Keep ownership clear.</strong> Textarea generates no labels, help, counters or validation messages. Native required/length constraints and the application’s feedback policy are separate from explicit aria-invalid styling.</li>
      </ul>
      <p>Standalone light colors are the default. A dark ancestor selects the scoped dark palette without a provider or site variables.</p>
    </section>
    <section id="textarea-api" tabIndex={-1} aria-labelledby="textarea-api-title" className={`${styles.reference} space-y-4`}>
      <h2 id="textarea-api-title" className="text-xl font-semibold"><a href="#textarea-api">API reference</a></h2>
      <p>Import <code>{'{ Textarea, type TextareaProps }'}</code> from <code>@/components/ui/yads-textarea</code>. TextareaProps is <code>React.TextareaHTMLAttributes&lt;HTMLTextAreaElement&gt;</code>. The component renders one native textarea and forwards its ref.</p>
      <p className="text-xs">Focus the table and scroll horizontally on narrow screens.</p>
      <div className={styles.tableScroll} role="region" aria-label="Textarea props" tabIndex={0}>
        <table>
          <caption className="sr-only">Textarea props, types, defaults and behavior</caption>
          <thead><tr><th scope="col">Prop</th><th scope="col">Type</th><th scope="col">Default</th><th scope="col">Description</th></tr></thead>
          <tbody>{props.map(([name, type, defaultValue, description]) => <tr key={name}>
            <th scope="row"><code>{name}</code></th><td><code>{type}</code></td><td><code>{defaultValue}</code></td><td>{description}</td>
          </tr>)}</tbody>
        </table>
      </div>
      <h3 className="text-base font-semibold">Native attributes and events</h3>
      <p>placeholder, autoComplete, inputMode, aria-*, data-*, event handlers and other native textarea props pass through. Browser form reset restores uncontrolled defaultValue; a controlled owner must update its own state on reset. No rich-text, autosize, validation or character-counter API is added.</p>
      <h3 className="text-base font-semibold">Sizing and playground defaults</h3>
      <p>Rows defaults to three. Width is 100%, resize is vertical and overflow scrolls; CSS does not fix height. className or style can override resizing. Reset restores the editable controlled message “Tell us about your project.” followed by “Include any useful details.” on the next line. The state menu is a documentation control, not a Textarea prop.</p>
    </section>
  </>;
}
