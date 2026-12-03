import styles from './documentation-page.module.css';

const props = [
  ['Root: value / onValueChange', 'string | null / (value: string) => void', 'Uncontrolled', 'Controlled selection. Accept updates synchronously, including reset updates. Do not switch controlledness.'],
  ['Root: defaultValue', 'string', 'No selection', 'Initial uncontrolled selection. Native reset restores the initial value in tested Radix 1.5.1. Do not combine with value.'],
  ['Root: name / form', 'string', 'Not set', 'Use a distinct name per form group for native radio grouping, validation and submission. form associates internal inputs with a form ID, including outside the form.'],
  ['Root: required / disabled', 'boolean', 'false / false', 'Required uses native constraint validation in a form. Disabled disables all items and omits them from submission.'],
  ['Root: orientation', '"horizontal" | "vertical"', 'Not set', 'Unset: grid layout and both arrow axes. Vertical uses Up/Down; horizontal uses Left/Right with wrapping flex layout. Visual wrapping does not add two-dimensional keyboard navigation.'],
  ['Root: dir / loop', '"ltr" | "rtl" / boolean', 'Inherited direction / true', 'Direction affects horizontal arrows. Loop wraps at the ends; false stops at the first/last enabled item.'],
  ['Item: value', 'string', 'Required', 'Unique value within the group. Exactly one matching item can be checked; do not duplicate values.'],
  ['Item: disabled', 'boolean', 'false', 'Skips the item during keyboard navigation and excludes its native input from submission.'],
  ['Root / Item: id, aria-*', 'Native attributes', 'Not set', 'Name the group via aria-labelledby or aria-label and each item with label htmlFor + id. Connect help/errors with aria-describedby. aria-invalid=true styles errors but does not validate.'],
  ['Root / Item: className / style', 'string / CSSProperties', 'Not set', 'Merged scoped class and forwarded inline styles. No size or variant API.'],
  ['Root / Item: asChild', 'boolean', 'false', 'Compose onto one compatible child element via Radix. Keep Item as a focusable button; preserve radio semantics. The local decorative indicator is retained.'],
  ['Root / Item: ref', 'Ref<HTMLDivElement> / Ref<HTMLButtonElement>', 'Not set', 'Underlying element refs. Item focus() focuses the radio button, not its internal input.'],
] as const;

export function RadioGroupReference() {
  return <>
    <section id="radio-group-accessibility" tabIndex={-1} aria-labelledby="radio-group-accessibility-title" className={`${styles.reference} space-y-4`}>
      <h2 id="radio-group-accessibility-title" className="text-xl font-semibold"><a href="#radio-group-accessibility">Accessibility</a></h2>
      <ul>
        <li><strong>Name both levels.</strong> Use a visible group heading and aria-labelledby on RadioGroup. Give every RadioGroupItem a unique id and an external label with matching htmlFor. useId keeps repeated examples distinct. Do not place unrelated interactive content in labels.</li>
        <li><strong>Keep one choice.</strong> Radio groups select one option, not independent booleans. The circular dot remains recognizable next to square YADS controls. Disabled choices stay visible but cannot be selected; explain their unavailability in text.</li>
        <li><strong>Preserve keyboard navigation.</strong> Tab enters on the checked item (or an enabled item when empty) and leaves the group in one step. Shift-Tab reverses entry/exit. Arrows move focus and select, skipping disabled items; Space selects the focused item. Enter on a radio does not submit the form; use its submit button.</li>
        <li><strong>Explain feedback.</strong> Mark requirements visibly and with required. Set aria-invalid only when your application shows an error, and link helper/error IDs with aria-describedby. Error text, not color alone, explains what to change. There is no readOnly radio API or built-in validation message.</li>
        <li><strong>Use native form support deliberately.</strong> Radix creates internal native inputs for name, required, disabled and form. Use a distinct name per form group so browser validation groups the inputs correctly. The ref targets a button; onValueChange is the selection callback, not an input onChange. Reset is provided by the tested upstream version, not a YADS patch. Do not cancel reset and assume browser/input state stays synchronized.</li>
      </ul>
      <p>Standalone light styles require no site CSS, reset, Tailwind or theme provider. A containing .dark class activates scoped dark colors. External label/help typography belongs to the consumer; the installed YADS Label is a useful companion.</p>
    </section>
    <section id="radio-group-api" tabIndex={-1} aria-labelledby="radio-group-api-title" className={`${styles.reference} space-y-4`}>
      <h2 id="radio-group-api-title" className="text-xl font-semibold"><a href="#radio-group-api">API reference</a></h2>
      <p>Import <code>{'{ RadioGroup, RadioGroupItem, type RadioGroupProps, type RadioGroupItemProps }'}</code> from <code>@/components/ui/yads-radio-group</code>. Props are the underlying @radix-ui/react-radio-group Root and Item props with forwarded refs. No field wrapper, validation algorithm or card-choice API is added.</p>
      <p className="text-xs">On narrow screens, focus the table and scroll horizontally to read all columns.</p>
      <div className={styles.tableScroll} role="region" aria-label="Radio Group props" tabIndex={0}>
        <table><caption className="sr-only">Radio Group props, types, defaults and behavior</caption>
          <thead><tr><th scope="col">Prop</th><th scope="col">Type</th><th scope="col">Default</th><th scope="col">Description</th></tr></thead>
          <tbody>{props.map(([name, type, defaultValue, description]) => <tr key={name}><th scope="row"><code>{name}</code></th><td><code>{type}</code></td><td><code>{defaultValue}</code></td><td>{description}</td></tr>)}</tbody>
        </table>
      </div>
      <h3 className="text-base font-semibold">Forwarded attributes and elements</h3>
      <p>Root renders a div with role=radiogroup; Item renders a button with role=radio and a decorative local CSS indicator. Native element events, data-* and aria-* pass through. Radix manages checked state, roving tab order and internal inputs. Avoid overriding role, type or tabIndex. Place labels/help outside the item; no IDs or names are generated automatically.</p>
      <h3 className="text-base font-semibold">Playground defaults</h3>
      <p>Reset restores Standard, vertical orientation and enabled state. Priority remains individually disabled. The state selector is a documentation control, not a custom component prop. The invalid preview demonstrates application-supplied feedback; it does not block submission by itself.</p>
    </section>
  </>;
}
