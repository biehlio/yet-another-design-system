import styles from './documentation-page.module.css';

const parts = [
  ['Field', 'div / HTMLDivElement', 'FieldProps: HTMLAttributes<HTMLDivElement> + orientation', 'orientation: vertical (default), horizontal, responsive. Layout only; no implicit role or associations. data-invalid="true" colors its direct label, not the control.'],
  ['FieldGroup', 'div / HTMLDivElement', 'FieldGroupProps: HTMLAttributes<HTMLDivElement>', 'Vertical spacing and named inline-size container. Put responsive Fields inside a FieldGroup. Not a semantic group.'],
  ['FieldContent', 'div / HTMLDivElement', 'FieldContentProps: HTMLAttributes<HTMLDivElement>', 'Flexible column for a control, description and error. Use with responsive rows.'],
  ['FieldSet', 'fieldset / HTMLFieldSetElement', 'FieldSetProps: FieldsetHTMLAttributes<HTMLFieldSetElement>', 'Native grouping; disabled, name and form pass through. Put FieldLegend first. disabled excludes descendant controls from submission (except the native first-legend exception).'],
  ['FieldLegend', 'legend / HTMLLegendElement', 'FieldLegendProps: HTMLAttributes<HTMLLegendElement>', 'Native accessible name for the containing fieldset. Not a replacement for individual labels.'],
  ['FieldLabel', 'label / HTMLLabelElement', 'FieldLabelProps: LabelHTMLAttributes<HTMLLabelElement>', 'Explicit htmlFor must match the actual control id. No IDs or required markers are generated.'],
  ['FieldDescription', 'p / HTMLParagraphElement', 'FieldDescriptionProps: HTMLAttributes<HTMLParagraphElement>', 'Supporting text. Give it an id and reference it from the control or fieldset aria-describedby.'],
  ['FieldError', 'p / HTMLParagraphElement', 'FieldErrorProps: HTMLAttributes<HTMLParagraphElement>', 'Error text, hidden when empty. No validation, automatic announcement, error array parsing or focus movement. Supply children, id and optional aria-live.'],
  ['FieldSeparator', 'hr / HTMLHRElement', 'FieldSeparatorProps: HTMLAttributes<HTMLHRElement>', 'Native horizontal separator between groups. No children; use aria-hidden if purely decorative.'],
] as const;

export function FieldReference() {
  return <>
    <section id="field-accessibility" tabIndex={-1} aria-labelledby="field-accessibility-title" className={`${styles.reference} space-y-4`}>
      <h2 id="field-accessibility-title" className="text-xl font-semibold"><a href="#field-accessibility">Accessibility</a></h2>
      <ul>
        <li><strong>Associate the actual control.</strong> Use unique IDs (React useId for repeated instances), FieldLabel htmlFor, and control aria-describedby referencing existing help and error IDs. These wrappers never clone children or inject ARIA. A placeholder is not a label.</li>
        <li><strong>Name related groups.</strong> FieldSet with its first child FieldLegend supplies native fieldset semantics. FieldGroup and Field are layout divs, not automatic groups. Each control still needs a label. Connect group-level help with aria-describedby on FieldSet.</li>
        <li><strong>Explain errors in text.</strong> Your application decides validation and announcement timing. Set aria-invalid on the control, conditionally render FieldError, and include its ID in aria-describedby while present. Optional data-invalid on Field is visual only. Neither property blocks submission; native required/type constraints do.</li>
        <li><strong>Preserve native interactions.</strong> Tab order follows DOM order, never visual reordering. Labels activate controls; Space toggles a checkbox; Enter submits a valid form. Disabled fieldsets disable descendants and omit their values. Read-only input remains focusable and submitted. Field adds no keyboard handlers or focus ring; controls keep their own.</li>
        <li><strong>Keep layouts readable.</strong> Vertical is the default. Horizontal stays a row, suitable for checkbox and label. Responsive stacks until the nearest FieldGroup is at least 32rem wide; pair a direct FieldLabel with FieldContent. Without container-query support it remains vertical.</li>
      </ul>
    </section>
    <section id="field-api" tabIndex={-1} aria-labelledby="field-api-title" className={`${styles.reference} space-y-4`}>
      <h2 id="field-api-title" className="text-xl font-semibold"><a href="#field-api">API reference</a></h2>
      <p>Import parts and their named prop types from <code>@/components/ui/yads-field</code>. All parts forward their ref to the native element below; native attributes, ARIA, data attributes and events pass through. className is appended to scoped styles; style passes through unchanged. No IDs, values, labels or validation state are managed. No asChild or form-framework API is provided.</p>
      <p className="text-xs">On narrow screens, focus the table and scroll horizontally to read all columns.</p>
      <div className={styles.tableScroll} role="region" aria-label="Field parts and props" tabIndex={0}>
        <table>
          <caption className="sr-only">Field parts, native elements and props</caption>
          <thead><tr><th scope="col">Part</th><th scope="col">Element / ref</th><th scope="col">Props</th><th scope="col">Behavior</th></tr></thead>
          <tbody>{parts.map(([name, element, props, behavior]) => <tr key={name}><th scope="row"><code>{name}</code></th><td><code>{element}</code></td><td><code>{props}</code></td><td>{behavior}</td></tr>)}</tbody>
        </table>
      </div>
      <h3 className="text-base font-semibold">Composition and defaults</h3>
      <p>Field renders a vertical div by default. Other parts add no attribute defaults; native defaults apply. Use FieldContent for help/error placement beside a label in horizontal or responsive layouts. FieldDescription and FieldError render paragraphs, so use phrasing content rather than nested paragraphs. FieldLegend belongs directly inside FieldSet. FieldSeparator is a void element.</p>
      <p>Reset playground restores vertical layout, “hello@example.com” and no error. The error toggle is a documentation control, not a Field prop. Input remains separately installable and independently usable. Field does not style arbitrary descendant controls or require a theme provider.</p>
    </section>
  </>;
}
