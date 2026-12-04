import styles from './documentation-page.module.css';

const props = [
  ['orientation', "'horizontal' | 'vertical'", "'horizontal'", 'Selects data-orientation and line dimensions. Vertical lines need a definite parent height or an explicit line height. Does not arrange siblings.'],
  ['decorative', 'boolean', 'true', 'true: role="none", no implicit separator semantics. false: role="separator"; vertical also sets aria-orientation="vertical". Horizontal omits aria-orientation because horizontal is the implicit ARIA default.'],
  ['className / style', 'string / CSSProperties', 'Not set', 'Scoped class is retained. Set dimensions, spacing and consumer recipes; default thickness is 1px.'],
  ['ref', 'React.Ref<HTMLDivElement>', 'Not set', 'Forwarded to the actual Radix root div for measurement. No focus management.'],
  ['asChild', 'boolean', 'false', 'Inherited Radix composition: merges props into one child instead of a div. Supply a compatible noninteractive element that forwards props/ref and preserve semantics.'],
  ['Native attributes / events', 'SeparatorProps', 'Not set', 'id, title, data-*, aria-* and native div events pass through. Avoid role/aria-orientation overrides that contradict decorative or orientation. Do not add tabIndex or interactive children.'],
] as const;

export function SeparatorReference() {
  return <>
    <section id="separator-accessibility" tabIndex={-1} aria-labelledby="separator-accessibility-title" className={`${styles.reference} space-y-4`}>
      <h2 id="separator-accessibility-title" className="text-xl font-semibold"><a href="#separator-accessibility">Accessibility</a></h2>
      <ul>
        <li><strong>Decorative by default.</strong> YADS sets decorative=true, like the shadcn wrapper; the underlying Radix primitive alone defaults to semantic. Decorative lines render role=&quot;none&quot; rather than aria-hidden. They do not appear as semantic separators. Keep the line empty: role=&quot;none&quot; does not hide arbitrary descendants.</li>
        <li><strong>Opt into meaningful separation.</strong> Set decorative=false when the boundary between content groups should be exposed to assistive technology. The result has role=&quot;separator&quot;. Vertical semantic lines have aria-orientation=&quot;vertical&quot;; horizontal is the implicit default and has no explicit aria-orientation attribute.</li>
        <li><strong>No keyboard stop.</strong> Separator has no default tabIndex, keyboard behavior or focus ring. Do not turn it into a button or add a Tab stop. Native events and attributes pass through, but it is not an interactive splitter, drag handle or resizer and has no value/min/max API.</li>
        <li><strong>Structure still matters.</strong> Use headings, sections and spacing to organize content. A line is not a label, fieldset legend, status or loading indicator. FieldSeparator remains a separate Field composition; installing Separator neither installs nor changes it.</li>
      </ul>
    </section>
    <section id="separator-api" tabIndex={-1} aria-labelledby="separator-api-title" className={`${styles.reference} space-y-4`}>
      <h2 id="separator-api-title" className="text-xl font-semibold"><a href="#separator-api">API reference</a></h2>
      <p>Import <code>{'{ Separator, type SeparatorProps }'}</code> from <code>@/components/ui/yads-separator</code>. Props derive from Radix Separator Root, including native div attributes/events and asChild. The default root is a div; its ref is forwarded unchanged. Native props are not filtered: consumer overrides can alter semantics or focusability, so preserve the noninteractive contract.</p>
      <p className="text-xs">On narrow screens, focus the table and scroll horizontally to read all columns.</p>
      <div className={styles.tableScroll} role="region" aria-label="Separator props" tabIndex={0}>
        <table><caption className="sr-only">Separator props, types, defaults and behavior</caption>
          <thead><tr><th scope="col">Prop</th><th scope="col">Type</th><th scope="col">Default</th><th scope="col">Description</th></tr></thead>
          <tbody>{props.map(([name, type, value, description]) => <tr key={name}><th scope="row"><code>{name}</code></th><td><code>{type}</code></td><td><code>{value}</code></td><td>{description}</td></tr>)}</tbody>
        </table>
      </div>
      <h3 className="text-base font-semibold">Themes, fonts and browser support</h3>
      <p>Light is the standalone default. The nearest explicit theme wins: .dark or data-theme=&quot;dark&quot; enables dark colors; .light or data-theme=&quot;light&quot; stops an outer dark scope. data-theme takes precedence when present. Changing these boundaries updates live, without a provider. Scoped CSS uses native @scope: use browsers with @scope support (Chrome/Edge 118+, Safari 17.4+, Firefox 146+). Without it, the light base remains; dark theming requires @scope.</p>
      <p>No font dependency is installed or imported: a decorative line renders no typography. Surrounding content uses your application’s font. Only Radix Separator and the two registry files are required; no cn helper, Tailwind, reset, global tokens, site CSS or provider.</p>
      <h3 className="text-base font-semibold">Playground defaults and limitations</h3>
      <p>Reset restores horizontal, decorative separation. Orientation and Meaning update both the preview and complete copied module. Vertical mode copies an explicit 6rem parent height. The component does not calculate layout or parent height, collapse spacing, resize panels or manage application state. There is no size, variant, animation or Field integration API.</p>
    </section>
  </>;
}
