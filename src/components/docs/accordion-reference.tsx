import styles from './documentation-page.module.css';

const props = [
  ['Accordion', 'type', '"single" | "multiple"', 'Required', 'Selects the value shape and expansion behavior. Root renders a div.'],
  ['Accordion', 'value / defaultValue', 'string (single) / string[] (multiple)', 'Uncontrolled, all closed', 'Controlled current value or uncontrolled initial value. Use unique nonempty item values. Do not combine value with defaultValue or switch modes of ownership.'],
  ['Accordion', 'onValueChange', '(value: string) => void / (value: string[]) => void', 'Not set', 'Update controlled values synchronously. A collapsed single value is an empty string; multiple uses an empty array.'],
  ['Accordion', 'collapsible', 'boolean (single only)', 'false', 'Allows the expanded single item to close. Multiple mode always permits closing individual panels. Non-collapsible does not open an initial panel automatically.'],
  ['Accordion / AccordionItem', 'disabled', 'boolean', 'false', 'Disables every trigger or one item. Does not clear existing open values; expanded disabled content stays readable.'],
  ['Accordion', 'orientation / dir', '"vertical" | "horizontal" / "ltr" | "rtl"', '"vertical" / inherited direction', 'Selects arrow-key navigation, not a horizontal visual layout. Horizontal arrows respect direction.'],
  ['AccordionItem', 'value', 'string', 'Required', 'Stable, unique identifier within this root. Item renders a div.'],
  ['AccordionTrigger', 'headingLevel', '2 | 3 | 4 | 5 | 6', '3', 'Trigger owns a heading wrapping its button. Choose a level matching the page outline. Do not wrap it in another heading.'],
  ['AccordionTrigger', 'children', 'ReactNode', 'Not set', 'Visible accessible name. Use text or noninteractive inline content; never nest buttons or links inside the trigger.'],
  ['AccordionContent', 'forceMount', 'true', 'Not set', 'Keeps closed content mounted for state retention. Scoped CSS still hides it from layout and accessibility; this is not an animation API. Content renders a region div with an inner padding div.'],
  ['All parts', 'className / style / ref', 'Native class, CSSProperties, React.Ref', 'Not set', 'Classes are merged and native props/events forwarded. Root, Item and Content refs target HTMLDivElement; Trigger targets HTMLButtonElement, not the heading.'],
  ['Root / Item / Content', 'asChild', 'boolean', 'false', 'Radix composition replaces the outer div; use a compatible element forwarding props/ref. Content applies padding directly to that child instead of adding an inner div. Trigger deliberately does not support asChild because it owns a heading, label and indicator. Ref types describe the default elements.'],
] as const;

export function AccordionReference() {
  return <>
    <section id="accordion-accessibility" tabIndex={-1} aria-labelledby="accordion-accessibility-title" className={`${styles.reference} space-y-4`}>
      <h2 id="accordion-accessibility-title" className="text-xl font-semibold"><a href="#accordion-accessibility">Accessibility</a></h2>
      <ul>
        <li><strong>Use a meaningful outline.</strong> Each trigger is a button in a heading (h3 by default). Set headingLevel to match its surrounding section. Radix generates unique trigger/panel IDs, aria-expanded, aria-controls and labelled region relationships. Do not override those associations without maintaining both ends.</li>
        <li><strong>Keep the trigger name clear.</strong> Write the question as visible text and keep interactive controls inside the content, not inside the trigger. Disabled questions need a nearby explanation; disabled does not hide an already open panel.</li>
        <li><strong>Preserve keyboard access.</strong> Tab and Shift+Tab follow normal document order, including links in expanded panels. Enter and Space toggle a focused trigger. Vertical Up/Down move between enabled triggers and wrap; Home/End reach the first/last. Horizontal mode uses Left/Right and respects dir. Disabled triggers are skipped. Opening does not steal focus.</li>
        <li><strong>Do not hide essential actions.</strong> Closed panels are not keyboard reachable. Accordion is not a form control, does not submit values and does not implement tabs or nested-disclosure coordination. For a single independent disclosure, native details/summary may be sufficient.</li>
      </ul>
      <p>Light is standalone by default; a containing <code>.dark</code> opts into dark colors. Both themes retain a visible 2px keyboard focus outline. Panels change immediately without height animation; the chevron transition is disabled for <code>prefers-reduced-motion: reduce</code>.</p>
    </section>
    <section id="accordion-api" tabIndex={-1} aria-labelledby="accordion-api-title" className={`${styles.reference} space-y-4`}>
      <h2 id="accordion-api-title" className="text-xl font-semibold"><a href="#accordion-api">API reference</a></h2>
      <p>Import <code>{'{ Accordion, AccordionItem, AccordionTrigger, AccordionContent }'}</code> from <code>@/components/ui/yads-accordion</code>. The matching exported types are <code>AccordionProps</code>, <code>AccordionItemProps</code>, <code>AccordionTriggerProps</code> and <code>AccordionContentProps</code>. Root props preserve Radix’s discriminated single/multiple union; Trigger adds headingLevel and omits asChild.</p>
      <p className="text-xs">On narrow screens, focus the table and scroll horizontally to read all columns.</p>
      <div className={styles.tableScroll} role="region" aria-label="Accordion props" tabIndex={0}>
        <table><caption className="sr-only">Accordion parts, props, types, defaults and behavior</caption>
          <thead><tr><th scope="col">Part</th><th scope="col">Prop</th><th scope="col">Type</th><th scope="col">Default</th><th scope="col">Description</th></tr></thead>
          <tbody>{props.map(([part, name, type, fallback, description]) => <tr key={`${part}-${name}`}><th scope="row"><code>{part}</code></th><td><code>{name}</code></td><td><code>{type}</code></td><td><code>{fallback}</code></td><td>{description}</td></tr>)}</tbody>
        </table>
      </div>
      <h3 className="text-base font-semibold">DOM props and state hooks</h3>
      <p>Native attributes such as id, title, aria-*, data-* and event handlers pass to the corresponding Radix element. Trigger uses a non-submitting button. Content supports links, controls and arbitrary React content. Use data-state=&quot;open&quot;/&quot;closed&quot; and data-disabled for local CSS recipes. No global variables, utility function or theme provider is installed.</p>
      <h3 className="text-base font-semibold">Playground defaults</h3>
      <p>Reset restores controlled single mode, collapsible enabled, all questions enabled, and product open. Switching expansion mode starts with product open. “Keep one open” supplies product when no value is selected; that is documentation behavior, not an automatic primitive default.</p>
    </section>
  </>;
}
