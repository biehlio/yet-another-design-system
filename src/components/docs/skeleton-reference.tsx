import styles from './documentation-page.module.css';

const props = [
  ['className / style', 'string / CSSProperties', 'Not set', 'Consumer-defined dimensions and layout. Scoped root class is retained. No default width or height.'],
  ['ref', 'React.Ref<HTMLDivElement>', 'Not set', 'Forwarded to the real div for measurement; it is not a focus target.'],
  ['Native div attributes', 'SkeletonProps', 'Not set', 'id, title, data-* and other supported native div props pass through. There is no loading, value, size or text prop.'],
  ['aria-hidden / inert', 'Fixed by component', 'true', 'Decorative and noninteractive. Not configurable. role, tabIndex, contentEditable and aria-live are excluded and cleared.'],
  ['children / dangerouslySetInnerHTML', 'Not supported', 'Empty', 'Skeleton is an empty placeholder, never a wrapper for meaningful content or controls.'],
] as const;

export function SkeletonReference() {
  return <>
    <section id="skeleton-accessibility" tabIndex={-1} aria-labelledby="skeleton-accessibility-title" className={`${styles.reference} space-y-4`}>
      <h2 id="skeleton-accessibility-title" className="text-xl font-semibold"><a href="#skeleton-accessibility">Accessibility</a></h2>
      <ul>
        <li><strong>Keep placeholders decorative.</strong> Every Skeleton has aria-hidden=&quot;true&quot; and inert. It has no accessible name, status or progressbar role, keyboard behavior or Tab stop. Do not put text, controls or meaningful content inside it or attach interaction to it.</li>
        <li><strong>The containing region owns loading.</strong> Name the content region and set its aria-busy from your real loading state. If useful, associate persistent status text through aria-describedby. Put a separate role=&quot;status&quot; outside the busy region so it can communicate meaningful changes. Avoid announcing every placeholder.</li>
        <li><strong>Replace, do not conceal content.</strong> Render the content instead when it is ready. Skeleton does not fetch, track loading, manage focus, handle errors or announce completion. Keep any retry or cancel controls outside it.</li>
        <li><strong>Respect reduced motion.</strong> The opacity pulse stops under prefers-reduced-motion: reduce; an opaque static shape remains. For long waits, consider a static recipe (as in customization) or application-level motion control. Reduced motion does not change your loading state.</li>
      </ul>
      <p>Use Progress for a task’s measurable completion or an explicitly named indeterminate indicator. Skeleton only suggests content geometry; it cannot convey an amount of work.</p>
    </section>
    <section id="skeleton-api" tabIndex={-1} aria-labelledby="skeleton-api-title" className={`${styles.reference} space-y-4`}>
      <h2 id="skeleton-api-title" className="text-xl font-semibold"><a href="#skeleton-api">API reference</a></h2>
      <p>Import <code>{'{ Skeleton, type SkeletonProps }'}</code> from <code>@/components/ui/yads-skeleton</code>. <code>SkeletonProps</code> follows <code>React.HTMLAttributes&lt;HTMLDivElement&gt;</code>, excluding <code>children</code>, <code>dangerouslySetInnerHTML</code>, <code>tabIndex</code>, <code>role</code>, <code>contentEditable</code>, <code>aria-hidden</code>, <code>aria-live</code> and <code>inert</code>. These exclusions preserve the empty decorative contract. Other native attributes and the div ref are forwarded; event handlers may be passed but inert prevents user interaction.</p>
      <p className="text-xs">On narrow screens, focus the table and scroll horizontally to read all columns.</p>
      <div className={styles.tableScroll} role="region" aria-label="Skeleton props" tabIndex={0}>
        <table><caption className="sr-only">Skeleton props, types, defaults and behavior</caption>
          <thead><tr><th scope="col">Prop</th><th scope="col">Type</th><th scope="col">Default</th><th scope="col">Description</th></tr></thead>
          <tbody>{props.map(([name, type, value, description]) => <tr key={name}><th scope="row"><code>{name}</code></th><td><code>{type}</code></td><td><code>{value}</code></td><td>{description}</td></tr>)}</tbody>
        </table>
      </div>
      <h3 className="text-base font-semibold">Themes, fonts and browser support</h3>
      <p>Light is the standalone default. The nearest explicit theme wins: .dark or data-theme=&quot;dark&quot; enables dark colors; .light or data-theme=&quot;light&quot; stops an outer dark scope. data-theme takes precedence when present. Changing these boundaries updates live, without a provider. Scoped CSS uses native @scope: use browsers with @scope support (Chrome/Edge 118+, Safari 17.4+, Firefox 146+). Without it, the light base remains; dark theming requires @scope. Native inert is also required for the noninteractive boundary.</p>
      <p>No font dependency is installed or imported: an empty decorative shape renders no typography. Surrounding content uses your application’s font. No Tailwind, reset, global tokens, site CSS or provider is required.</p>
      <h3 className="text-base font-semibold">Playground defaults and limitations</h3>
      <p>Reset returns to placeholders. Show profile replaces them with local profile content and clears aria-busy on the region; Show placeholders restores them. Preview state chooses the initial state copied into the module. The page owns its status text. There is no timer, request, artificial progress, polymorphic asChild, animation variant or loading lifecycle API.</p>
    </section>
  </>;
}
