import styles from './documentation-page.module.css';

const rootProps = [
  ['type', '"single" | "multiple"', 'Required', 'Discriminates value/defaultValue/onValueChange types. Keep the mode stable for the lifetime of a group.'],
  ['value / defaultValue', 'string (single) / string[] (multiple)', '"" / []', 'Controlled current selection or initial uncontrolled selection. Use unique non-empty item values. Empty selection is allowed in both modes. Do not mix ownership or pass both.'],
  ['onValueChange', '(value: string) => void / (value: string[]) => void', 'Not set', 'Activation requests the next value. Update controlled state synchronously. Activating a selected single item emits ""; clearing the last multiple item emits [].'],
  ['disabled', 'boolean', 'false', 'Disables all items without clearing their selected state.'],
  ['orientation', '"horizontal" | "vertical"', 'Not set', 'Restricts arrow navigation to that axis. Without it both axes work. With roving focus enabled, vertical also stacks the layout. Home/End work on either axis. Supply aria-orientation for a vertical toolbar; Radix orientation configures focus, not that ARIA attribute.'],
  ['dir', '"ltr" | "rtl"', 'ltr (or Radix DirectionProvider)', 'Reverses horizontal arrow navigation in RTL. Pass dir explicitly when needed; an HTML ancestor dir alone does not configure Radix focus logic.'],
  ['rovingFocus / loop', 'boolean / boolean', 'true / true', 'One tab stop with arrow navigation; loop wraps at the ends. With rovingFocus=false every enabled button follows ordinary Tab order; arrows/Home/End no longer move focus.'],
  ['aria-label / aria-labelledby', 'string', 'Not set', 'Give the radiogroup or toolbar a stable accessible name.'],
  ['asChild', 'boolean', 'false', 'Compose one element forwarding all props and ref; preserve the group role and name. Default ref is HTMLDivElement; no polymorphic ref inference.'],
  ['className / style / ref', 'string / CSSProperties / React.Ref<HTMLDivElement>', 'Not set', 'Classes merge. Native div attributes and events pass through to Root.'],
] as const;
const itemProps = [
  ['value', 'string', 'Required', 'Unique non-empty selection identity within its Root. Consumed by Radix, not a serialized native button value.'],
  ['disabled', 'boolean', 'false', 'Disables this item. Root disabled takes precedence; skipped by roving focus without clearing selection.'],
  ['children / aria-label', 'ReactNode / string', 'Not set', 'Keep a stable visible name, or label icon-only actions and hide decorative icons.'],
  ['asChild', 'boolean', 'false', 'Compose one native button forwarding props/ref; keep type="button" explicit. Default ref is HTMLButtonElement, not polymorphic inference.'],
  ['type / name / form', 'Native button attributes', 'type="button"', 'Native attributes pass through, but no hidden inputs or automatic selection submission. Explicit submit behavior is native button behavior, not group serialization.'],
  ['className / style / ref', 'string / CSSProperties / React.Ref<HTMLButtonElement>', 'Not set', 'Classes merge. Native button attributes and events pass through. Selection is owned by Root, not Item pressed/defaultPressed.'],
] as const;
function PropsTable({ name, rows }: { name: string; rows: ReadonlyArray<readonly [string, string, string, string]> }) {
  return <div className={styles.tableScroll} role="region" aria-label={`Toggle Group ${name} props`} tabIndex={0}>
    <table><caption>{name} props</caption><thead><tr><th scope="col">Prop</th><th scope="col">Type</th><th scope="col">Default</th><th scope="col">Description</th></tr></thead>
      <tbody>{rows.map(([name, type, fallback, description]) => <tr key={name}><th scope="row"><code>{name}</code></th><td><code>{type}</code></td><td><code>{fallback}</code></td><td>{description}</td></tr>)}</tbody>
    </table>
  </div>;
}
export function ToggleGroupReference() {
  return <>
    <section id="toggle-group-accessibility" tabIndex={-1} aria-labelledby="toggle-group-accessibility-title" className={`${styles.reference} space-y-4`}>
      <h2 id="toggle-group-accessibility-title" className="text-xl font-semibold"><a href="#toggle-group-accessibility">Accessibility</a></h2>
      <ul>
        <li><strong>Document the installed Radix semantics.</strong> Radix Toggle Group 1.2.2 renders single Root as <code>radiogroup</code> with <code>radio</code> items and aria-checked, not aria-pressed. Multiple Root renders <code>toolbar</code> with ordinary button items and aria-pressed. This is a group of actions, not an editor or full toolbar framework. Do not override roles or state attributes casually.</li>
        <li><strong>Name the group and each action.</strong> Use aria-label or aria-labelledby on Root. Keep item names stable in both states, including icon-only items. A title alone is not a reliable label. Never nest links or buttons inside an Item.</li>
        <li><strong>Move focus separately from selection.</strong> Tab enters at the selected or first enabled item; Shift+Tab exits backwards. Arrow keys move focus and skip disabled items; Enter and Space toggle selection. Home/End focus the first/last enabled item. Orientation restricts arrows; horizontal arrows reverse in RTL. Loop wraps by default. Arrows do not select, unlike conventional Radio Group behavior. Wrapped rows still use DOM order, not spatial navigation.</li>
        <li><strong>Allow clearing deliberately.</strong> A single item can be deselected to an empty string, and a multiple group can become an empty array. This is not a required form radio choice. Use Radio Group for conventional one-of-many form selection, Checkbox for independent form choices, and standalone Toggle for an ungrouped pressed action.</li>
        <li><strong>No automatic form integration.</strong> Default buttons do not submit. Root has no native name/value contract, hidden input, required validation or form-reset integration. Item value is a selection key. Manage serialization, validation and resets explicitly if needed; do not rely on FormData to contain selected values.</li>
        <li><strong>Keep state and focus visible.</strong> Selected actions have an inset underline as well as a background change. The theme-aware 2px keyboard outline stays outside the focused item or Root; consumer containers must not clip it. Explain disabled actions nearby, optionally with aria-describedby.</li>
      </ul>
      <p><strong>Radix 1.2.2 pointer reentry limit.</strong> If you click an already-focused item, Shift+Tab out of the group, then Tab back, focus can pause on Root with a visible group outline instead of an item outline. Arrow keys do not recover from Root; press Tab once more to reach the item, then use arrows and Enter/Space normally. Forward Tab out followed by Shift+Tab back reaches the item directly. This upstream behavior also occurs without YADS styling; it is not the usual initial keyboard-entry behavior.</p>
      <p>Light is standalone by default. The nearest explicit <code>.dark</code> / <code>.light</code> or <code>data-theme=&quot;dark&quot;</code> / <code>data-theme=&quot;light&quot;</code> boundary sets colors, including nested and live changes. Explicit data-theme=&quot;light&quot; wins over a conflicting dark class. Scoped themes need CSS <code>@scope</code> in current Chrome/Edge, Safari and Firefox; older browsers retain the light fallback. No provider, Tailwind, reset, global variables or site CSS is required.</p>
      <p>No animations or transitions are added, including under prefers-reduced-motion. Consumer overrides should preserve focus, contrast, disabled and reduced-motion behavior.</p>
    </section>
    <section id="toggle-group-api" tabIndex={-1} aria-labelledby="toggle-group-api-title" className={`${styles.reference} space-y-4`}>
      <h2 id="toggle-group-api-title" className="text-xl font-semibold"><a href="#toggle-group-api">API reference</a></h2>
      <p>Import <code>{'{ ToggleGroup, ToggleGroupItem, type ToggleGroupProps, type ToggleGroupItemProps }'}</code> from <code>@/components/ui/yads-toggle-group</code>. Types preserve the Radix discriminated union and native props. Root renders a div and Item a button by default. There are no custom size/variant props or dependencies on standalone YADS Toggle.</p>
      <p className="text-xs">On narrow screens, focus each table and scroll horizontally to read all columns.</p>
      <PropsTable name="Root" rows={rootProps} />
      <PropsTable name="Item" rows={itemProps} />
      <h3 className="text-base font-semibold">Native attributes and state hooks</h3>
      <p>id, title, aria-*, data-*, onClick, onFocus, onBlur and keyboard events pass through. Preventing an item click default cancels activation. Item exposes data-state=&quot;on&quot;/&quot;off&quot; and data-disabled when disabled. With roving focus enabled, Root exposes data-orientation when orientation is explicit. asChild composes one child through Radix Slot; the child must forward the supplied props/ref. Preserve keyboard, state and disabled semantics.</p>
      <h3 className="text-base font-semibold">Playground defaults</h3>
      <p>Reset restores single selection with Notes selected, enabled horizontal LTR navigation. Multiple mode begins with Notes selected too. Availability, selection mode, orientation and direction controls are documentation choices using Radix props; the copied module includes current controlled state and ordinary layout CSS.</p>
    </section>
  </>;
}
