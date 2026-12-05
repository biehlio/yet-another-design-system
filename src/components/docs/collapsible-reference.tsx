import styles from './documentation-page.module.css';

const props = [
  ['Collapsible', 'open / defaultOpen', 'boolean', 'false (uncontrolled)', 'Current controlled or initial uncontrolled expansion. Pair open with onOpenChange; do not mix open/defaultOpen or change ownership. Root renders a div.'],
  ['Collapsible', 'onOpenChange', '(open: boolean) => void', 'Not set', 'Called when the trigger requests a change. Update controlled state synchronously; a controlled root does not update itself.'],
  ['Collapsible', 'disabled', 'boolean', 'false', 'Disables the trigger without clearing open state. Expanded disabled content remains readable and interactive. Explain unavailability nearby.'],
  ['CollapsibleTrigger', 'children', 'ReactNode', 'Not set', 'Supply a clear name; icon-only controls need aria-label. Default element is a non-submitting button. Never nest links or buttons inside it.'],
  ['CollapsibleContent', 'forceMount', 'true', 'Not set', 'Default: wrapper remains with hidden set while closed and children unmount. forceMount retains children/local state; scoped closed-state CSS still hides the entire region, including focus targets. Not an animation API.'],
  ['All parts', 'asChild', 'boolean', 'false', 'Replace the default element with one compatible child forwarding props and ref. Trigger can compose YADS Button (install separately), but must remain a native button for disabled and Enter/Space behavior. Ref types describe default elements, not polymorphic inference.'],
  ['All parts', 'className / style / ref', 'string / CSSProperties / React.Ref', 'Not set', 'Classes merge; native props/events pass through. Root and Content refs target HTMLDivElement; Trigger targets HTMLButtonElement. No extra heading, label or padding wrapper is inserted.'],
] as const;

export function CollapsibleReference() {
  return <>
    <section id="collapsible-accessibility" tabIndex={-1} aria-labelledby="collapsible-accessibility-title" className={`${styles.reference} space-y-4`}>
      <h2 id="collapsible-accessibility-title" className="text-xl font-semibold"><a href="#collapsible-accessibility">Accessibility</a></h2>
      <ul>
        <li><strong>Name the trigger.</strong> Prefer visible action text; supply aria-label for an icon-only toggle. Radix sets aria-expanded; while expanded it also sets aria-controls pointing to the content ID (omitted while closed). Content has no automatic region role or accessible name; add role=&quot;region&quot; and aria-labelledby with your own trigger ID only when a named landmark is useful.</li>
        <li><strong>Use ordinary document navigation.</strong> Tab and Shift+Tab follow document order. Enter and Space toggle a focused trigger; disabled native buttons are skipped. No arrow-key group, Home/End, roving focus or automatic focus transfer is provided. If closing externally while focus is inside, move focus to the trigger explicitly.</li>
        <li><strong>Keep hidden actions unreachable.</strong> Closed content is excluded from layout and focus, even with forceMount. Default children unmount and lose local state. Retained children keep DOM state, effects and native form participation; display:none is not disabled.</li>
        <li><strong>Choose the right pattern.</strong> Collapsible controls one independent region, not a selection or form value. Accordion adds coordinated grouped disclosures, headings and keyboard navigation. There is no nested disclosure engine; essential actions should not be discoverable only by chance.</li>
      </ul>
      <p>Light is standalone by default. The nearest explicit <code>.dark</code> / <code>.light</code> or <code>data-theme=&quot;dark&quot;</code> / <code>data-theme=&quot;light&quot;</code> boundary determines colors, including live changes and nested themes. An explicit data-theme=&quot;light&quot; wins over a conflicting dark class. Scoped themes require CSS <code>@scope</code> support (current Chrome/Edge, Safari and Firefox); older browsers retain the light fallback. No provider, Tailwind, reset, global variables or site CSS is required.</p>
      <p>Keyboard focus has a visible 2px outline in both themes. State changes are immediate: there is no animation, including under prefers-reduced-motion. Custom animations and overrides must preserve hidden-content and reduced-motion behavior.</p>
    </section>
    <section id="collapsible-api" tabIndex={-1} aria-labelledby="collapsible-api-title" className={`${styles.reference} space-y-4`}>
      <h2 id="collapsible-api-title" className="text-xl font-semibold"><a href="#collapsible-api">API reference</a></h2>
      <p>Import <code>{'{ Collapsible, CollapsibleTrigger, CollapsibleContent }'}</code> from <code>@/components/ui/yads-collapsible</code>. Matching exported types are <code>CollapsibleProps</code>, <code>CollapsibleTriggerProps</code> and <code>CollapsibleContentProps</code>, preserving the Radix props.</p>
      <p className="text-xs">On narrow screens, focus the table and scroll horizontally to read all columns.</p>
      <div className={styles.tableScroll} role="region" aria-label="Collapsible props" tabIndex={0}>
        <table><caption className="sr-only">Collapsible parts, props, types, defaults and behavior</caption>
          <thead><tr><th scope="col">Part</th><th scope="col">Prop</th><th scope="col">Type</th><th scope="col">Default</th><th scope="col">Description</th></tr></thead>
          <tbody>{props.map(([part, name, type, fallback, description]) => <tr key={`${part}-${name}`}><th scope="row"><code>{part}</code></th><td><code>{name}</code></td><td><code>{type}</code></td><td><code>{fallback}</code></td><td>{description}</td></tr>)}</tbody>
        </table>
      </div>
      <h3 className="text-base font-semibold">Native props and state hooks</h3>
      <p>id, title, aria-*, data-* and native events pass to each part. Preserve both ends when overriding generated associations. All parts expose data-state=&quot;open&quot;/&quot;closed&quot;; disabled state exposes data-disabled. Radix provides --radix-collapsible-content-height and --radix-collapsible-content-width for consumer styling. This component deliberately adds no motion or nested coordination.</p>
      <h3 className="text-base font-semibold">Playground defaults</h3>
      <p>Reset restores collapsed controlled state, enabled availability and default child unmounting. Disabling does not close an open region. Mounting is a documentation choice passed to Content.forceMount, not a new Root prop.</p>
    </section>
  </>;
}
