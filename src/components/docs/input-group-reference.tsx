import styles from './documentation-page.module.css';

const parts = [
  ['InputGroup', 'HTMLDivElement / HTMLAttributes<HTMLDivElement>', 'role="group"', 'Visual wrapper. No value, disabled, readOnly, validation or focus management. Put native state on the control and disable related actions explicitly.'],
  ['InputGroupAddon', 'HTMLDivElement / HTMLAttributes<HTMLDivElement> & { align?: … }', 'align="inline-start"', 'align: inline-start | inline-end | block-start | block-end. Use block addons for textarea and long content. Layout only: no click-to-focus or generated ARIA.'],
  ['InputGroupText', 'HTMLSpanElement / HTMLAttributes<HTMLSpanElement>', 'None', 'Prefix, suffix or supporting text. Not a label. Use aria-hidden for redundant adornments; connect meaningful instructions with aria-describedby.'],
  ['InputGroupButton', 'HTMLButtonElement / ButtonHTMLAttributes<HTMLButtonElement>', 'type="button"', 'Native button. Name every action; use aria-label for icon-only buttons. Explicit type="submit" or type="reset" opts into form behavior. No size/variant/asChild props.'],
  ['InputGroupInput', 'HTMLInputElement / InputHTMLAttributes<HTMLInputElement>', 'Browser type: text', 'Composes Input without changing its native API. Designed for text-like inputs, not checkboxes/radios/files.'],
  ['InputGroupTextarea', 'HTMLTextAreaElement / TextareaHTMLAttributes<HTMLTextAreaElement>', 'rows={3}', 'Composes Textarea; native multiline editing and vertical resize. Enter inserts a newline.'],
] as const;
const props = [
  ['id / name / form', 'Native strings', 'Not set', 'Label association, FormData key and optional external form association. Addons are never submitted.'],
  ['value / onChange', 'Native value / native change handler', 'Not set', 'Controlled: update value synchronously. Do not switch between controlled and uncontrolled.'],
  ['defaultValue', 'Native value', 'Not set', 'Uncontrolled initial value restored by browser reset. Controlled state needs application reset handling.'],
  ['disabled', 'boolean', 'false', 'On the control: blocks edits, skips Tab and excludes value from FormData. Disable mutating action buttons separately. A disabled fieldset can disable all native descendants.'],
  ['readOnly', 'boolean', 'false', 'On the control: dashed group border, focusable/selectable and submitted. Disable mutating actions explicitly.'],
  ['required / minLength / pattern', 'Native constraints', 'Not set', 'Browser validation; pattern is input-only. No automatic feedback, aria-invalid or error messages.'],
  ['aria-invalid', 'Native ARIA value', 'Not set', 'true on the control colors the composite border/focus. Connect explanatory error text using aria-describedby; does not itself prevent submission.'],
  ['className / style / ref', 'Native class/style/ref for each part', 'Not set', 'Scoped classes are retained. All refs point to the actual named DOM element. Native events, aria-* and data-* pass through.'],
] as const;

export function InputGroupReference() {
  return <>
    <section id="input-group-accessibility" tabIndex={-1} aria-labelledby="input-group-accessibility-title" className={`${styles.reference} space-y-4`}>
      <h2 id="input-group-accessibility-title" className="text-xl font-semibold"><a href="#input-group-accessibility">Accessibility</a></h2>
      <ul>
        <li><strong>Label the native control.</strong> Use a visible label with htmlFor and a unique control id (useId for repeated examples). The wrapper, prefix and placeholder do not replace a label. Use one control per group.</li>
        <li><strong>Explain adornments and errors.</strong> Hide decorative icons with aria-hidden=&quot;true&quot; and focusable=&quot;false&quot;. Repeat meaningful prefix/suffix information in connected help text. Connect help and error IDs with aria-describedby and set aria-invalid=&quot;true&quot; on the control when appropriate. Native constraints remain native; this component does not validate or generate feedback.</li>
        <li><strong>Name every action.</strong> Use button text or aria-label. Tab and Shift+Tab follow DOM order; author addons and controls in reading order to match their visual placement. Enter/Space activate buttons, Enter can submit a valid input form, and Enter in a textarea inserts a newline. Addons themselves are not focusable and do not intercept pointer or keyboard events.</li>
        <li><strong>Manage availability explicitly.</strong> Put disabled/readOnly on the native control, not the div wrapper. A disabled field is skipped and omitted from FormData; a read-only field remains focusable/selectable/submitted. Disable actions that would change an unavailable value. A fieldset disabled attribute disables controls and buttons together.</li>
        <li><strong>Keep visible focus.</strong> Keyboard focus on the control outlines the whole group; buttons retain their own ring. The group is not an additional Tab stop. Light is standalone; a containing .dark class selects dark colors without a provider.</li>
      </ul>
    </section>
    <section id="input-group-api" tabIndex={-1} aria-labelledby="input-group-api-title" className={`${styles.reference} space-y-4`}>
      <h2 id="input-group-api-title" className="text-xl font-semibold"><a href="#input-group-api">API reference</a></h2>
      <p>Import the six named parts from <code>@/components/ui/yads-input-group</code>. Each exports its corresponding <code>…Props</code> type. All parts forward native props, events and refs unchanged; there is no context, value management, generated ID or form-library dependency.</p>
      <p className="text-xs">On narrow screens, focus each table and scroll horizontally to read all columns.</p>
      <div className={styles.tableScroll} role="region" aria-label="Input Group parts" tabIndex={0}>
        <table><caption className="sr-only">Input Group parts, types, defaults and behavior</caption>
          <thead><tr><th scope="col">Part</th><th scope="col">Element / props</th><th scope="col">Default</th><th scope="col">Behavior</th></tr></thead>
          <tbody>{parts.map(([name, type, defaultValue, description]) => <tr key={name}><th scope="row"><code>{name}</code></th><td><code>{type}</code></td><td><code>{defaultValue}</code></td><td>{description}</td></tr>)}</tbody>
        </table>
      </div>
      <h3 className="text-base font-semibold">Native control props</h3>
      <div className={styles.tableScroll} role="region" aria-label="Input Group native props" tabIndex={0}>
        <table><caption className="sr-only">Native control props and behavior</caption>
          <thead><tr><th scope="col">Prop</th><th scope="col">Type</th><th scope="col">Default</th><th scope="col">Behavior</th></tr></thead>
          <tbody>{props.map(([name, type, defaultValue, description]) => <tr key={name}><th scope="row"><code>{name}</code></th><td><code>{type}</code></td><td><code>{defaultValue}</code></td><td>{description}</td></tr>)}</tbody>
        </table>
      </div>
      <p>Other native attributes including type, rows, autoComplete, inputMode, maxLength and placeholder pass through. Modern browsers supporting CSS :has() are required for composite state styling. Long inline addons can crowd text at small widths; use block-start/block-end for long content and multiline fields. The playground resets to editable “components”; its state selector is documentation UI, not a component prop.</p>
    </section>
  </>;
}
