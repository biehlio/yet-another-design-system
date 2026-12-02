import styles from './documentation-page.module.css';

const props = [
  ['variant', '"default" | "secondary" | "outline" | "ghost" | "link" | "destructive" | null', '"default"', 'Visual hierarchy. The playground starts with secondary; the component defaults to default.'],
  ['size', '"default" | "sm" | "lg" | "icon" | null', '"default"', 'Height and padding; icon is square and needs an accessible name.'],
  ['loading', 'boolean', 'false', 'Shows a decorative spinner; sets aria-busy and aria-disabled, retains focus, name and layout, and suppresses activation. Keep children stable.'],
  ['asChild', 'boolean', 'false', 'Uses Radix Slot to merge onto one child rather than render a button. Disabled/loading composition requires one direct <a> child; nested Slot and custom children are unsupported for blocking.'],
  ['disabled', 'boolean', 'false', 'Native disabled on buttons. Direct anchors omit href, expose aria-disabled and use tabIndex=-1; disabled wins over loading for tab order.'],
  ['type', '"button" | "submit" | "reset"', 'Not set', 'Native browser default applies (normally submit inside a form). Set type="button" for non-submit actions. Put navigation attributes on the direct anchor child.'],
  ['className', 'string', 'Not set', 'Adds classes to the variant and size classes. Use ordinary CSS with sufficient specificity, as in the customization recipes.'],
  ['children', 'React.ReactNode', 'Not set', 'Button content, or one child with asChild. Provide a visible label or aria-label for icon-only actions.'],
  ['ref', 'React.Ref<HTMLButtonElement>', 'Not set', 'Forwarded to the rendered element. The public ref type is button-oriented; asChild does not provide arbitrary element/ref typing.'],
] as const;

export function ButtonReference() {
  return <>
    <section id="button-accessibility" tabIndex={-1} aria-labelledby="button-accessibility-title" className={`${styles.reference} space-y-4`}>
      <h2 id="button-accessibility-title" className="text-xl font-semibold">
        <a href="#button-accessibility">Accessibility</a>
      </h2>
      <ul>
        <li><strong>Name the action.</strong> Prefer a clear visible label. Icon-only buttons need <code>aria-label</code> (or <code>aria-labelledby</code>); hide decorative SVGs with <code>aria-hidden</code>. The playground’s blank-label fallback is an example convenience, not automatic Button behavior.</li>
        <li><strong>Keep native semantics.</strong> Use buttons for actions and links for navigation. Enter and Space activate native buttons; Enter follows enabled links. Set <code>type=&quot;button&quot;</code> for non-submit actions inside forms. Keep the visible keyboard focus ring.</li>
        <li><strong>Explain unavailable actions.</strong> Native <code>disabled</code> buttons cannot activate, submit or receive focus. Disabled direct links omit href, expose <code>aria-disabled</code> and use <code>tabIndex=-1</code>: skipped by Tab, but still programmatically focusable. Explain the reason in nearby text, not only a tooltip.</li>
        <li><strong>Announce progress without renaming.</strong> Loading sets <code>aria-busy</code> and <code>aria-disabled</code>, keeps focus, accessible content and dimensions, and suppresses clicks and Enter/Space activation, including native form submission. Keep children/labels stable; announce progress and results in a separate <code>role=&quot;status&quot;</code> region. Clear pending on success and failure. The decorative spinner stops with reduced motion.</li>
        <li><strong>Compose only supported pending links.</strong> Use one direct <code>{'<a>'}</code> child with <code>asChild</code>. While loading, href is omitted and child/parent activation handlers are suppressed, blocking pointer, auxiliary and keyboard navigation. The link keeps focus and its name, exposes busy/disabled state, and defaults to <code>tabIndex=0</code> (an explicit author tabIndex is respected). Explicit disabled takes precedence. Restore loading to false to restore href and handlers. These guarantees do not cover nested Slot or custom component children that replace props or run their own logic.</li>
      </ul>
      <p>Button does not manage requests or routing. Use a native button for asynchronous actions. See <a href="#loading-action">Interactive loading</a> and <a href="#button-loading-links">Pending links</a> for complete examples.</p>
    </section>
    <section id="button-api" tabIndex={-1} aria-labelledby="button-api-title" className={`${styles.reference} space-y-4`}>
      <h2 id="button-api-title" className="text-xl font-semibold"><a href="#button-api">API reference</a></h2>
      <p><code>ButtonProps</code> extends <code>React.ButtonHTMLAttributes&lt;HTMLButtonElement&gt;</code> and the CVA variant props. It does not implement a generic polymorphic API. Imports and exports are available from <code>@/components/ui/yads-button</code>.</p>
      <p className="text-xs">Omit variant/size for their defaults; CVA also accepts null to omit the respective classes. On narrow screens, scroll the focused table horizontally to read all columns.</p>
      <div className={styles.tableScroll} role="region" aria-label="Button props" tabIndex={0}>
        <table>
          <caption className="sr-only">Button props, types, defaults and behavior</caption>
          <thead><tr><th scope="col">Prop</th><th scope="col">Type</th><th scope="col">Default</th><th scope="col">Description</th></tr></thead>
          <tbody>{props.map(([name, type, defaultValue, description]) => <tr key={name}>
            <th scope="row"><code>{name}</code></th><td><code>{type}</code></td><td><code>{defaultValue}</code></td><td>{description}</td>
          </tr>)}</tbody>
        </table>
      </div>
      <h3 className="text-base font-semibold">Native button attributes</h3>
      <p>Native button attributes such as <code>id</code>, <code>name</code>, <code>value</code>, <code>form</code>, <code>formAction</code>, <code>title</code>, <code>aria-*</code>, <code>data-*</code>, <code>style</code> and event handlers are forwarded. No <code>type</code> is supplied automatically. Native submit/reset behavior remains the browser’s responsibility; loading blocks activation, not application-driven form submission.</p>
      <p>With <code>asChild</code>, put <code>href</code>, <code>target</code> and <code>rel</code> on the direct anchor. Do not pass button-only attributes such as type, form or value to links. Disabled/loading direct anchors receive no native disabled attribute. The blocked state owns href, role, busy/disabled ARIA and activation handlers as described above.</p>
      <h3 className="text-base font-semibold">buttonVariants(options)</h3>
      <p>Returns a class string for <code>variant</code>, <code>size</code> and optional <code>className</code>, with the same default variant/size as Button. It supplies styling only: no loading, disabled, keyboard or link behavior. The public module is server-neutral, so server components can call <code>buttonVariants()</code>; interactive Button behavior stays in its client module. See <a href="#button-composition">buttonVariants composition</a>.</p>
      <h3 className="text-base font-semibold">Playground defaults</h3>
      <p>Reset restores secondary / default, “Add item”, no icon, enabled, not loading and intrinsic width. Full width is an inline <code>style</code> recipe, not a Button prop. Icon placement and label are also playground controls, not public props.</p>
    </section>
  </>;
}
