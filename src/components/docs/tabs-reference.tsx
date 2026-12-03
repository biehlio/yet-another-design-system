import styles from './documentation-page.module.css';

const props = [
  ['Tabs', 'value / defaultValue', 'string', 'Not set', 'Controlled selection with value + onValueChange, or uncontrolled initial defaultValue. Supply a matching value; no tab is selected automatically when neither is set.'],
  ['Tabs', 'onValueChange', '(value: string) => void', 'Not set', 'Called on selection changes. Update controlled value synchronously; do not mix value and defaultValue or switch ownership.'],
  ['Tabs', 'orientation', "'horizontal' | 'vertical'", 'horizontal', 'Changes layout, aria-orientation and the arrow-key axis.'],
  ['Tabs', 'activationMode', "'automatic' | 'manual'", 'automatic', 'Automatic selects on focus; manual requires Enter, Space or a pointer press.'],
  ['Tabs', 'dir', "'ltr' | 'rtl'", 'ltr', 'Sets text direction and horizontal keyboard navigation. Set explicitly for RTL; do not rely only on CSS direction.'],
  ['TabsList', 'aria-label / aria-labelledby', 'string', 'Not set', 'Give the tablist a meaningful accessible name.'],
  ['TabsList', 'loop', 'boolean', 'true', 'Wrap arrow focus at the first/last enabled trigger. false stops at the ends.'],
  ['TabsTrigger', 'value', 'string (required)', 'None', 'Unique within this Tabs root and exactly matches its TabsContent value. Radix generates trigger/panel IDs and relationships.'],
  ['TabsTrigger', 'disabled', 'boolean', 'false', 'Native disabled button: cannot activate and is skipped by roving focus. Root has no disabled prop.'],
  ['TabsContent', 'value', 'string (required)', 'None', 'Matches a trigger. Renders a focusable tabpanel labeled by that trigger.'],
  ['TabsContent', 'forceMount', 'true | undefined', 'undefined', 'Keeps children mounted; YADS scoped CSS hides inactive panels. See mounting caveats above.'],
  ['All parts', 'className / style', 'string / CSSProperties', 'Not set', 'Merged scoped class and forwarded inline style on the actual part. Preserve focus indicators and inactive-panel hiding.'],
  ['All parts', 'asChild', 'boolean', 'false', 'Radix Slot composition: one element that accepts the ref and props. Preserve semantics and native disabled behavior; prefer the default elements.'],
  ['All parts', 'ref', 'React.Ref<HTMLDivElement> / React.Ref<HTMLButtonElement>', 'Not set', 'Tabs, TabsList and TabsContent forward div refs; TabsTrigger forwards the actual button ref. asChild changes the runtime element, not the declared ref type.'],
] as const;

export function TabsReference() {
  return <>
    <section id="tabs-accessibility" tabIndex={-1} aria-labelledby="tabs-accessibility-title" className={`${styles.reference} space-y-4`}>
      <h2 id="tabs-accessibility-title" className="text-xl font-semibold"><a href="#tabs-accessibility">Accessibility</a></h2>
      <ul>
        <li><strong>Name the views.</strong> Label TabsList and use descriptive visible trigger text. Radix supplies tablist, tab and tabpanel roles, aria-selected, aria-controls and aria-labelledby. Keep unique matching values and do not override generated IDs or relationships independently.</li>
        <li><strong>One stop in the tablist.</strong> Tab enters on the selected trigger (or the current roving stop), then leaves the list for the active panel and its controls. Disabled triggers are skipped. Panel containers are focusable by default; keep the visible outline.</li>
        <li><strong>Follow the arrow axis.</strong> Left/Right move between horizontal triggers (reversed in RTL); Up/Down move between vertical triggers. Home/End focus the first/last enabled trigger. Focus wraps unless loop=false. In manual mode focus alone does not change selection; Enter or Space activates it. Pointer selection works in either mode.</li>
        <li><strong>Use automatic mode for instant panels.</strong> Tabs adds no loading, data fetching, URL synchronization or navigation framework. Use manual activation when selecting would be expensive, and manage any loading or focus announcements in your application. Use links for navigation to separate pages.</li>
        <li><strong>Keep selection valid.</strong> If a selected view becomes disabled or is removed, choose an enabled value in your application. Disabling a trigger does not automatically repair controlled selection. Name and label controls inside panels independently.</li>
      </ul>
      <p>Active tabs use a filled background and border, not color alone; keyboard focus has a separate 2px outline in both themes. Inactive force-mounted panels stay hidden via scoped CSS, but their effects and form controls still exist.</p>
    </section>
    <section id="tabs-api" tabIndex={-1} aria-labelledby="tabs-api-title" className={`${styles.reference} space-y-4`}>
      <h2 id="tabs-api-title" className="text-xl font-semibold"><a href="#tabs-api">API reference</a></h2>
      <p>Import the four parts and <code>TabsProps</code>, <code>TabsListProps</code>, <code>TabsTriggerProps</code> or <code>TabsContentProps</code> from <code>@/components/ui/yads-tabs</code>. Each type is derived from the corresponding Radix part. There are no YADS variants or routing props.</p>
      <p className="text-xs">On narrow screens, focus the table and scroll horizontally to read all columns.</p>
      <div className={styles.tableScroll} role="region" aria-label="Tabs props" tabIndex={0}>
        <table><caption className="sr-only">Tabs parts, props, types, defaults and behavior</caption>
          <thead><tr><th scope="col">Part</th><th scope="col">Prop</th><th scope="col">Type</th><th scope="col">Default</th><th scope="col">Description</th></tr></thead>
          <tbody>{props.map(([part, name, type, defaultValue, description]) => <tr key={`${part}-${name}`}>
            <th scope="row"><code>{part}</code></th><td><code>{name}</code></td><td><code>{type}</code></td><td><code>{defaultValue}</code></td><td>{description}</td>
          </tr>)}</tbody>
        </table>
      </div>
      <h3 className="text-base font-semibold">DOM props and refs</h3>
      <p>HTML attributes, aria-*, data-*, styles and events pass through to each part. Radix composes trigger focus, key and pointer handlers with its behavior; preventDefault can suppress that behavior. Trigger defaults to type=button, so selecting tabs does not submit a form. Default elements are div, div, button and div respectively. Do not nest interactive controls inside triggers. TabsContent may override tabIndex when its content provides a suitable focus target.</p>
      <h3 className="text-base font-semibold">Playground defaults</h3>
      <p>Reset restores the controlled overview value, Overview label, horizontal orientation, automatic activation and disabled Access tab. The playground controls are documentation UI, not additional Tabs props. Copy reflects the current selected view and configuration.</p>
    </section>
  </>;
}
