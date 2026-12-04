import styles from './documentation-page.module.css';

const props = [
  ['variant', "'default' | 'secondary' | 'destructive' | 'outline'", "'default'", 'Appearance only; no implicit status or announcement.'],
  ['children', 'ReactNode', 'Not set', 'Visible text, optionally with a decorative icon. asChild requires exactly one direct native <a> element.'],
  ['asChild', 'boolean', 'false', 'Use the child anchor instead of a span. Other elements, fragments, multiple children and custom components throw at runtime.'],
  ['className / style', 'string / CSSProperties', 'Not set', 'Forwarded to the actual element while retaining scoped styles.'],
  ['ref', 'React.Ref<HTMLElement>', 'Not set', 'Actual span, or actual anchor with asChild. This is not a polymorphically inferred ref type.'],
  ['Native attributes / events', 'React.HTMLAttributes<HTMLElement>', 'Not set', 'id, title, data-*, aria-* and events pass through. Event currentTarget is typed HTMLElement. Anchor-specific props belong on the child.'],
] as const;

export function BadgeReference() {
  return <>
    <section id="badge-accessibility" tabIndex={-1} aria-labelledby="badge-accessibility-title" className={`${styles.reference} space-y-4`}>
      <h2 id="badge-accessibility-title" className="text-xl font-semibold"><a href="#badge-accessibility">Accessibility</a></h2>
      <ul>
        <li><strong>Text carries meaning.</strong> Use a readable status or category, not only a color or icon. Put count context in nearby text, such as Unread messages: 8. Empty labels are not useful; the playground permits them only to show your authored content.</li>
        <li><strong>Static by default.</strong> Badge renders a span without a role, tabIndex or aria-live. It is not a button, live region, alert, form field or validation message. It has no disabled, loading, selected or dismissal behavior. Your application owns changes and any separate, intentionally timed announcement.</li>
        <li><strong>Decorative icons.</strong> Use aria-hidden=&quot;true&quot; and focusable=&quot;false&quot; on the SVG; visible text supplies the meaning. The component sizes direct SVG children but does not automatically hide them.</li>
        <li><strong>Real links only.</strong> With asChild, supply one native anchor with a meaningful name and href. Native Tab, Shift+Tab and Enter behavior is preserved. Keep the underline and focus ring, and allow enough spacing around compact targets. Do not nest interactive elements, or add click handlers to a static badge to simulate a button.</li>
        <li><strong>Allow wrapping.</strong> Long labels wrap within their container, including unbroken text. Avoid fixed heights or clipping that hide meaning. Forced-colors mode retains a border and system focus outline.</li>
      </ul>
      <p>Light is the standalone default. The nearest explicit <code>.light</code> or <code>.dark</code> ancestor selects the theme, including nested boundaries and live class changes. No provider or system-preference detection is included. Theme selection uses CSS <code>@scope</code>: use browsers with @scope support (Chrome/Edge 118+, Safari 17.4+, Firefox 146+). Older browsers retain light styling even inside dark boundaries.</p>
    </section>
    <section id="badge-api" tabIndex={-1} aria-labelledby="badge-api-title" className={`${styles.reference} space-y-4`}>
      <h2 id="badge-api-title" className="text-xl font-semibold"><a href="#badge-api">API reference</a></h2>
      <p>Import <code>{'{ Badge, type BadgeProps, type BadgeVariant }'}</code> from <code>@/components/ui/yads-badge</code>. Badge forwards native HTML attributes/events and its actual DOM ref. It does not depend on other YADS primitives.</p>
      <p className="text-xs">On narrow screens, focus the table and scroll horizontally to read all columns.</p>
      <div className={styles.tableScroll} role="region" aria-label="Badge props" tabIndex={0}>
        <table><caption className="sr-only">Badge props, types, defaults and behavior</caption>
          <thead><tr><th scope="col">Prop</th><th scope="col">Type</th><th scope="col">Default</th><th scope="col">Description</th></tr></thead>
          <tbody>{props.map(([name, type, defaultValue, description]) => <tr key={name}><th scope="row"><code>{name}</code></th><td><code>{type}</code></td><td><code>{defaultValue}</code></td><td>{description}</td></tr>)}</tbody>
        </table>
      </div>
      <h3 className="text-base font-semibold">Composition and ref typing</h3>
      <p>asChild uses Radix Slot 1.5.0 and adds no wrapper. TypeScript does not enforce the direct-anchor restriction; runtime does. href, target, rel and anchor-typed handlers belong on the child, not Badge. Badge-level event handlers have HTMLElement currentTarget regardless of asChild. The ref type is always HTMLElement, not HTMLAnchorElement inferred from the child; narrow it with instanceof HTMLAnchorElement before using anchor-specific properties. A span ref remains noninteractive; an anchor ref can focus the link.</p>
      <p>Slot merges child and Badge classes and styles, with child inline styles winning. Both event handlers run, child first; preventing default in the child does not automatically skip the Badge handler, so check event.defaultPrevented when needed. Child and forwarded refs are composed. The asChild child cannot be a router component or fragment: use a direct native anchor.</p>
      <h3 className="text-base font-semibold">Limits</h3>
      <p>There is no size, icon slot, count formatting, overflow cap, animation or automatic state management API. 20+ is authored text, not an automatic threshold. The four variants do not infer meaning or change semantics. Do not supply invalid native attributes or overwrite semantics with conflicting roles.</p>
    </section>
  </>;
}
