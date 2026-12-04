import styles from './documentation-page.module.css';

const props = [
  ['Alert: variant', "'default' | 'destructive'", "'default'", 'Appearance only. Destructive uses error text and border colors; it does not change urgency or role.'],
  ['Alert: role', 'React.AriaRole', "'alert'", 'Native override, e.g. status for polite feedback or region for a named non-live notice. No extra aria-live is imposed.'],
  ['All: children', 'ReactNode', 'Not set', 'Author text and structure. Title and description are optional. A direct-child SVG on Alert gets a leading icon column.'],
  ['All: className / style', 'string / CSSProperties', 'Not set', 'Forwarded to each div while retaining its scoped class.'],
  ['All: ref', 'React.Ref<HTMLDivElement>', 'Not set', 'Forwarded to the actual div, including object and callback refs.'],
  ['All: native attributes', 'HTMLAttributes<HTMLDivElement>', 'Not set', 'id, title, data-*, aria-*, role, tabIndex and native events pass through. No IDs or accessible associations are generated.'],
] as const;

export function AlertReference() {
  return <>
    <section id="alert-accessibility" tabIndex={-1} aria-labelledby="alert-accessibility-title" className={`${styles.reference} space-y-4`}>
      <h2 id="alert-accessibility-title" className="text-xl font-semibold"><a href="#alert-accessibility">Accessibility</a></h2>
      <ul>
        <li><strong>Choose urgency deliberately.</strong> Alert defaults to role=alert, an implicitly assertive, atomic live region. Use it sparingly for urgent feedback. Override with role=status for polite, atomic updates, or a named role=region for persistent information that should not be live. Variant is independent of role. Explicit aria-live or aria-atomic props override native implicit behavior; do not create conflicting semantics or redundant nested live regions.</li>
        <li><strong>Announcements depend on timing and assistive technology.</strong> Prepopulated content on initial page render is not reliably announced, even with role=alert. Updating an already mounted region can help, but there is no announcement guarantee. The form example updates an existing status region. Browser assertions verify DOM roles and content, not physical screen-reader behavior.</li>
        <li><strong>Keep feedback readable.</strong> Supply a useful title or description and explain corrective steps. Decorative SVGs use aria-hidden=true and focusable=false; never rely only on color or an icon. Paragraphs, lists and links are supported. Text wraps without truncation.</li>
        <li><strong>Native structure stays yours.</strong> AlertTitle and AlertDescription render divs, not headings or labels. Author an appropriate heading inside AlertTitle if the page structure needs one. Use IDs with aria-labelledby and aria-describedby when useful; a region needs an accessible name. No IDs or relationships are generated automatically.</li>
        <li><strong>No modal behavior.</strong> Alert is persistent inline content, not Alert Dialog or a toast. It has no dismiss button, timeout, open state, validation engine, focus trap or focus movement. The root is not in the Tab order by default; links inside remain keyboard reachable. Applications own dismissal, focus management and field-level error associations.</li>
      </ul>
      <p>Scoped CSS uses <code>@scope</code> to respect the nearest explicit theme, including nested light/dark islands and live class or data-theme changes. This requires browser support for CSS @scope and :has; browsers without @scope keep the light defaults rather than a guaranteed dark theme. There is no system-theme detection, provider or JavaScript theme observer.</p>
    </section>
    <section id="alert-api" tabIndex={-1} aria-labelledby="alert-api-title" className={`${styles.reference} space-y-4`}>
      <h2 id="alert-api-title" className="text-xl font-semibold"><a href="#alert-api">API reference</a></h2>
      <p>Import <code>{'{ Alert, AlertTitle, AlertDescription, type AlertProps, type AlertTitleProps, type AlertDescriptionProps }'}</code> from <code>@/components/ui/yads-alert</code>. All three forward native div props and refs. Only Alert adds variant. There is no asChild, icon prop, disabled, defaultOpen, onOpenChange or form value API.</p>
      <p className="text-xs">On narrow screens, focus the table and scroll horizontally to read all columns.</p>
      <div className={styles.tableScroll} role="region" aria-label="Alert props" tabIndex={0}>
        <table><caption className="sr-only">Alert props, types, defaults and behavior</caption>
          <thead><tr><th scope="col">Prop</th><th scope="col">Type</th><th scope="col">Default</th><th scope="col">Description</th></tr></thead>
          <tbody>{props.map(([name, type, defaultValue, description]) => <tr key={name}><th scope="row"><code>{name}</code></th><td><code>{type}</code></td><td><code>{defaultValue}</code></td><td>{description}</td></tr>)}</tbody>
        </table>
      </div>
      <h3 className="text-base font-semibold">Composition and playground defaults</h3>
      <p>Place the optional SVG, AlertTitle and AlertDescription directly inside Alert to use the built-in grid. Title-only, description-only and text-only layouts work without an icon. Wrapped icon containers need consumer layout CSS; icons are never inserted automatically. Other native children are allowed, but custom layouts remain the consumer’s responsibility.</p>
      <p>Reset restores default styling, role=status, title and description, the decorative icon and “Changes saved”. These are documentation defaults; the primitive itself defaults to role=alert with no content. Clipboard modules carry the chosen role, variant, layout and escaped title text, without the documentation controls or their dependencies.</p>
    </section>
  </>;
}
