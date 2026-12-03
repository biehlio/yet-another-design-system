import styles from './documentation-page.module.css';

const props = [
  ['Select', 'value / defaultValue / onValueChange', 'string / string / (value: string) => void', 'Not set', 'Controlled value with onValueChange(value), or initial uncontrolled value. Empty string clears to placeholder; Item values must be unique nonempty strings.'],
  ['Select', 'open / defaultOpen / onOpenChange', 'boolean / boolean / (open: boolean) => void', 'false', 'Control the popup separately from selection, or use defaultOpen.'],
  ['Select', 'name / form / autoComplete', 'string', 'Not set', 'Hidden native select participates in a containing form or the form identified by form. name enables FormData. Put form on Select, not just Trigger.'],
  ['Select', 'disabled / required / dir', 'boolean / boolean / ltr | rtl', 'false / false / inherited', 'Disabled skips Tab and submission; required uses native constraints in forms. Set direction on Root for RTL positioning.'],
  ['SelectTrigger', 'id / aria-* / disabled', 'Native button attributes', 'Not set', 'Visible button with role combobox. Label via htmlFor and id. aria-invalid styles error; aria-describedby connects help. Root disabled disables the whole field.'],
  ['SelectValue', 'placeholder / children', 'ReactNode', 'Not set', 'Placeholder when value is empty; otherwise selected ItemText is shown. Optional children replace display, not the field label. Radix ignores Value className/style; style Trigger instead.'],
  ['SelectContent', 'position / side / align / sideOffset', 'item-aligned | popper / Radix placement', 'popper / bottom / start / 4', 'Body portal with viewport and automatic scroll buttons. Radix collision avoidance; collisionPadding defaults to 10. item-aligned uses Radix alignment, not popper placement.'],
  ['SelectContent', 'onCloseAutoFocus / onEscapeKeyDown / onPointerDownOutside', 'Radix event handlers', 'Not set', 'Preserve focus return unless intentionally managing an alternative. Content ref is the listbox div.'],
  ['SelectItem', 'value / disabled / textValue', 'string / boolean / string', 'Required / false / text content', 'Option with automatic text and selection indicator. textValue provides typeahead text for non-text children. Disabled options cannot be selected.'],
  ['SelectGroup / SelectLabel', 'children', 'ReactNode', 'Not set', 'Put Label inside Group to name the option group; it does not label the field trigger.'],
  ['SelectSeparator', 'className / style', 'string / CSSProperties', 'Not set', 'Visual separator between groups, excluded from keyboard options.'],
  ['Styled parts', 'className / style / ref', 'Native attributes / React.Ref', 'Not set', 'Trigger ref: HTMLButtonElement; Value: HTMLSpanElement; Content, Item, Group, Label, Separator and scroll buttons: HTMLDivElement. Root has no DOM node or ref. No ref targets the hidden native select.'],
] as const;

export function SelectReference() {
  return <>
    <section id="select-accessibility" tabIndex={-1} aria-labelledby="select-accessibility-title" className={`${styles.reference} space-y-4`}>
      <h2 id="select-accessibility-title" className="text-xl font-semibold"><a href="#select-accessibility">Accessibility</a></h2>
      <ul>
        <li><strong>Label the trigger.</strong> Use a visible native label with htmlFor matching the unique SelectTrigger id. Placeholder and group labels are not field labels.</li>
        <li><strong>Connect help and errors.</strong> Use aria-describedby and aria-invalid on Trigger; include explanatory text. Indicate required in the visible label and set required on Select. There is no automatic validation UI.</li>
        <li><strong>Keyboard.</strong> Tab reaches the trigger. Space, Enter, ArrowDown or ArrowUp opens. Within the list, arrows move, Home/End reach first/last enabled options, and typing jumps by text. Enter or Space selects. Escape dismisses without changing the value; selection and Escape return focus to the trigger. Tab is prevented while the popup is open: dismiss first to continue through the form.</li>
        <li><strong>Choose native when appropriate.</strong> This is a single-select listbox, not a searchable combobox or multiselect. Native Select preserves platform pickers and supports multiple selection.</li>
      </ul>
      <p>Light is standalone by default. The nearest explicit ancestor <code>.dark</code>, <code>.light</code> or <code>data-theme=&quot;dark|light&quot;</code> at the trigger is mirrored into the body portal, including live theme changes. If both exist on one ancestor, data-theme takes precedence. No provider or global variables are required.</p>
    </section>
    <section id="select-api" tabIndex={-1} aria-labelledby="select-api-title" className={`${styles.reference} space-y-4`}>
      <h2 id="select-api-title" className="text-xl font-semibold"><a href="#select-api">API reference</a></h2>
      <p>Import <code>Select</code>, <code>SelectTrigger</code>, <code>SelectValue</code>, <code>SelectContent</code>, <code>SelectGroup</code>, <code>SelectLabel</code>, <code>SelectItem</code> and <code>SelectSeparator</code> from <code>@/components/ui/yads-select</code>. <code>SelectProps</code> is the Radix Root props type. <code>SelectScrollUpButton</code> and <code>SelectScrollDownButton</code> are exported; Content already includes them. Other props follow <a href="https://www.radix-ui.com/primitives/docs/components/select" className="underline">Radix Select 2.4.1</a>.</p>
      <p>Trigger, Content and Item compose internal children and do not support asChild. Scroll buttons have fixed decorative children and also exclude asChild. Use className or style to customize these elements rather than replacing their underlying nodes.</p>
      <p className="text-xs">On narrow screens, focus the table and scroll horizontally to read all columns.</p>
      <div className={styles.tableScroll} role="region" aria-label="Select props" tabIndex={0}>
        <table><caption className="sr-only">Select parts, props, types, defaults and behavior</caption>
          <thead><tr><th scope="col">Part</th><th scope="col">Prop</th><th scope="col">Type</th><th scope="col">Default</th><th scope="col">Description</th></tr></thead>
          <tbody>{props.map(([part, prop, type, defaultValue, description]) => <tr key={`${part}-${prop}`}><th scope="row"><code>{part}</code></th><td><code>{prop}</code></td><td><code>{type}</code></td><td><code>{defaultValue}</code></td><td>{description}</td></tr>)}</tbody>
        </table>
      </div>
      <h3 className="text-base font-semibold">Form and reset boundaries</h3>
      <p>Radix 2.4.1 associates a visually hidden native select with a form, including external form IDs. A named enabled field contributes one string value to FormData; disabled fields are omitted. required on an empty value blocks native submission, but browser validation focuses the hidden select, not the visible trigger. Applications needing predictable visible error focus should validate explicitly and focus the trigger ref. aria-invalid alone does not enforce a constraint.</p>
      <p>Native reset requests the value from the initial mount. Uncontrolled fields restore automatically. Controlled fields must accept the onValueChange request or set their desired value in the form’s onReset. Reset does not mean “clear”; use value=&quot;&quot; to clear. Radix reset handling does not honor a canceled reset event; do not rely on preventDefault to preserve the selection. There is no readOnly, multiple, search, input onChange or native select ref API.</p>
      <h3 className="text-base font-semibold">Playground defaults</h3>
      <p>Reset restores an enabled, empty controlled field showing “Choose produce”. The Select state control is documentation UI, not a variant prop. Typeahead matches options; it does not filter them.</p>
    </section>
  </>;
}
