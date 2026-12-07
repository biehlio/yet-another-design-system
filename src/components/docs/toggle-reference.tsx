import styles from './documentation-page.module.css';

const props = [
  ['pressed / defaultPressed', 'boolean', 'false (uncontrolled)', 'Controlled current state or initial uncontrolled state. Pair pressed with onPressedChange; never mix ownership or pass both.'],
  ['onPressedChange', '(pressed: boolean) => void', 'Not set', 'Called on activation with the next state. Update controlled state synchronously; a controlled Toggle does not update itself.'],
  ['disabled', 'boolean', 'false', 'Native disabled button: cannot activate, skipped by Tab. Does not clear pressed state.'],
  ['children / aria-label', 'ReactNode / string', 'Not set', 'Use a stable visible name, or aria-label for an icon-only action. Do not change the name when pressed.'],
  ['asChild', 'boolean', 'false', 'Compose one child that forwards props and ref. Keep a native button for Enter/Space and disabled semantics. Ref types describe the default button, not polymorphic inference.'],
  ['type / name / value / form', 'Native button attributes', 'type="button"', 'Default is non-submitting. Toggle is not a form value control: pressed state creates no hidden input, validation or reset integration. Explicit submit type uses native button behavior, not pressed-state serialization.'],
  ['className / style / ref', 'string / CSSProperties / React.Ref<HTMLButtonElement>', 'Not set', 'Classes merge; inline styles, native attributes and events pass through to the actual button.'],
] as const;
export function ToggleReference() {
  return <>
    <section id="toggle-accessibility" tabIndex={-1} aria-labelledby="toggle-accessibility-title" className={`${styles.reference} space-y-4`}>
      <h2 id="toggle-accessibility-title" className="text-xl font-semibold"><a href="#toggle-accessibility">Accessibility</a></h2>
      <ul>
        <li><strong>Keep the action name stable.</strong> Radix sets <code>aria-pressed</code> to true or false. Use “Italic” in both states, not “Enable italic” then “Disable italic”. Hide decorative icons with aria-hidden and name icon-only controls with aria-label. A title alone is not a reliable label.</li>
        <li><strong>Preserve ordinary button navigation.</strong> Tab and Shift+Tab follow document order; Enter and Space activate the focused button. Disabled buttons are skipped and retain their state. There is no arrow-key group, roving focus or toolbar behavior. Do not nest links or buttons inside a Toggle.</li>
        <li><strong>Choose the right control.</strong> Toggle is a persistent pressed/unpressed action such as formatting. Button is momentary. Switch represents an on/off setting; Checkbox represents a checked form choice. Toggle does not submit a boolean, validate required state or restore defaultPressed on native form reset. Manage serialization and resets explicitly if needed.</li>
        <li><strong>Keep state and focus visible.</strong> Pressed actions gain an inset underline as well as a different background. A visible 2px keyboard outline is present in both themes. Explain disabled actions in nearby text, using aria-describedby when useful.</li>
      </ul>
      <p>Light is standalone by default. The nearest explicit <code>.dark</code> / <code>.light</code> or <code>data-theme=&quot;dark&quot;</code> / <code>data-theme=&quot;light&quot;</code> boundary sets colors, including nested and live changes. Explicit data-theme=&quot;light&quot; wins over a conflicting dark class. Scoped themes require CSS <code>@scope</code> support in current Chrome/Edge, Safari and Firefox; older browsers retain the light fallback. No provider, Tailwind, reset, global variables or site CSS is required.</p>
      <p>State changes are immediate with no animations or transitions, including under prefers-reduced-motion. Consumer overrides should preserve focus, contrast, disabled and reduced-motion behavior.</p>
    </section>
    <section id="toggle-api" tabIndex={-1} aria-labelledby="toggle-api-title" className={`${styles.reference} space-y-4`}>
      <h2 id="toggle-api-title" className="text-xl font-semibold"><a href="#toggle-api">API reference</a></h2>
      <p>Import <code>{'{ Toggle, type ToggleProps }'}</code> from <code>@/components/ui/yads-toggle</code>. ToggleProps preserves Radix Root props and native button attributes. One button is rendered by default; there are no custom variants, sizes or form-library dependencies.</p>
      <p className="text-xs">On narrow screens, focus the table and scroll horizontally to read all columns.</p>
      <div className={styles.tableScroll} role="region" aria-label="Toggle props" tabIndex={0}>
        <table><caption className="sr-only">Toggle props, types, defaults and behavior</caption>
          <thead><tr><th scope="col">Prop</th><th scope="col">Type</th><th scope="col">Default</th><th scope="col">Description</th></tr></thead>
          <tbody>{props.map(([name, type, fallback, description]) => <tr key={name}><th scope="row"><code>{name}</code></th><td><code>{type}</code></td><td><code>{fallback}</code></td><td>{description}</td></tr>)}</tbody>
        </table>
      </div>
      <h3 className="text-base font-semibold">Native attributes and state hooks</h3>
      <p>id, title, aria-*, data-*, onClick, onFocus, onBlur and keyboard events pass through. Preventing the click default cancels Radix activation; preserve its aria-pressed association. State exposes data-state=&quot;on&quot;/&quot;off&quot; and data-disabled when disabled. asChild merges child props and events through Radix Slot; the child must forward the supplied ref and props.</p>
      <h3 className="text-base font-semibold">Playground defaults</h3>
      <p>Reset restores an unpressed, enabled action with visible text. Availability and label controls are documentation choices, not extra Toggle props. The copied module includes controlled state and preview layout styles.</p>
    </section>
  </>;
}
