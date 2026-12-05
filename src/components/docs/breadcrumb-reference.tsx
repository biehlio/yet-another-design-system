import styles from './documentation-page.module.css';

const parts = [
  ['Breadcrumb', 'nav', 'HTMLElement', 'HTMLAttributes', 'aria-label="Breadcrumb" by default; override it or supply aria-labelledby for a specific path.'],
  ['BreadcrumbList', 'ol', 'HTMLOListElement', 'OlHTMLAttributes', 'Wrapping ordered list with role="list" to retain list semantics when list-style is none.'],
  ['BreadcrumbItem', 'li', 'HTMLLIElement', 'LiHTMLAttributes', 'One authored ancestor, current page or visual omission marker.'],
  ['BreadcrumbLink', 'a', 'HTMLAnchorElement', 'AnchorHTMLAttributes', 'Supply a meaningful href. Native target, rel, download, events and focus work unchanged.'],
  ['BreadcrumbPage', 'span', 'HTMLSpanElement', "HTMLAttributes except aria-current", 'Fixed aria-current="page"; no link role, disabled state or Tab stop.'],
  ['BreadcrumbSeparator', 'li', 'HTMLLIElement', 'LiHTMLAttributes except aria-hidden, role, tabIndex', 'Default children: ›. Fixed aria-hidden="true", role="presentation", no tabIndex. Direct list sibling between items.'],
  ['BreadcrumbEllipsis', 'span', 'HTMLSpanElement', 'HTMLAttributes except aria-hidden, role, tabIndex, children', 'Fixed … text and aria-hidden="true"; no role or tabIndex. Put inside BreadcrumbItem.'],
] as const;
export function BreadcrumbReference() {
  return <>
    <section id="breadcrumb-accessibility" tabIndex={-1} aria-labelledby="breadcrumb-accessibility-title" className={`${styles.reference} space-y-4`}>
      <h2 id="breadcrumb-accessibility-title" className="text-xl font-semibold"><a href="#breadcrumb-accessibility">Accessibility</a></h2>
      <ul>
        <li><strong>Name the navigation.</strong> The default name is Breadcrumb. Use a more specific aria-label when multiple paths exist, or aria-labelledby referencing visible text. Keep valid nav → ol → li nesting and author the hierarchy in order. BreadcrumbList retains an explicit list role for browsers that remove list semantics with list-style:none.</li>
        <li><strong>Mark one current page.</strong> Put BreadcrumbPage inside the final item. It is plain text with aria-current=&quot;page&quot;, not a disabled link. Do not add a link role, tabIndex or click behavior to it. Only one step should be current; no route is inferred.</li>
        <li><strong>Use real links.</strong> Supply href and readable text on BreadcrumbLink. Tab and Shift+Tab move between links, Enter follows them, and browser open-in-new-tab/copy-address behavior remains native. No arrow-key navigation, roving focus or interception is added. Do not nest interactive elements.</li>
        <li><strong>Keep decoration noninteractive.</strong> Separators and ellipsis are hidden from assistive technology. Set aria-hidden=&quot;true&quot; on an ellipsis-only BreadcrumbItem too, so the list does not expose an empty step. Do not put buttons, links or focusable content inside decorative parts. Hide a custom SVG with aria-hidden=&quot;true&quot; and focusable=&quot;false&quot; too. Ellipsis never exposes a menu or automatically omits steps.</li>
        <li><strong>Keep paths readable.</strong> Labels and lists wrap, including unbroken names. Allow height to grow and preserve the link underline and 2px focus ring. The nav has padding and its own themed surface so outlines remain visible without consumer styles. Forced-colors mode uses the system focus outline.</li>
      </ul>
      <p>Light is the standalone default. The nearest explicit <code>.light</code>, <code>.dark</code> or <code>data-theme=&quot;light|dark&quot;</code> boundary selects colors, including nested, self and live changes. If a boundary has conflicting signals, data-theme takes precedence, otherwise .dark wins. No provider or system-preference detection is included. Dark selection uses CSS <code>@scope</code> (Chrome/Edge 118+, Safari 17.4+, Firefox 146+); older browsers retain light styling.</p>
    </section>
    <section id="breadcrumb-api" tabIndex={-1} aria-labelledby="breadcrumb-api-title" className={`${styles.reference} space-y-4`}>
      <h2 id="breadcrumb-api-title" className="text-xl font-semibold"><a href="#breadcrumb-api">API reference</a></h2>
      <p>Import the named parts from <code>@/components/ui/yads-breadcrumb</code>. Each exports a matching Props type, such as BreadcrumbLinkProps. All parts forward their actual DOM ref, native attributes/events, children, className and style, except the fixed decorative/current-page properties listed below. No wrappers or generated ids are inserted.</p>
      <p className="text-xs">Focus this region and scroll horizontally to read all columns on narrow screens.</p>
      <div className={styles.tableScroll} role="region" aria-label="Breadcrumb parts and props" tabIndex={0}>
        <table><caption className="sr-only">Breadcrumb parts, native elements, ref types and behavior</caption>
          <thead><tr><th scope="col">Export</th><th scope="col">Element</th><th scope="col">Ref element</th><th scope="col">React props</th><th scope="col">Behavior / defaults</th></tr></thead>
          <tbody>{parts.map(([name, element, ref, props, description]) => <tr key={name}><th scope="row"><code>{name}</code></th><td><code>{element}</code></td><td><code>{ref}</code></td><td><code>{props}</code></td><td>{description}</td></tr>)}</tbody>
        </table>
      </div>
      <h3 className="text-base font-semibold">Native links and exact refs</h3>
      <p>BreadcrumbLink always renders an anchor: its ref is HTMLAnchorElement and event currentTarget is HTMLAnchorElement. href, target, rel, download and hrefLang are native anchor props; id, title, data-* and aria-* pass through. Native optional attributes are unset unless supplied. A missing href is not a working navigation link. Breadcrumb’s nav ref is HTMLElement; list and item refs are HTMLOListElement and HTMLLIElement. Page and ellipsis refs are HTMLSpanElement. Refs do not make static parts focusable.</p>
      <h3 className="text-base font-semibold">Composition limits</h3>
      <p>There is no asChild, polymorphic ref, Radix Slot, router adapter, Next Link dependency or automatic breadcrumb generation. Do not wrap BreadcrumbLink around another anchor or a router link that renders one. Use ordinary href navigation here; router-specific composition is outside this API. Native prop types do not validate hierarchy or accessible names. Do not override native roles or add focus/click behavior to static or decorative parts. Fixed aria-current, aria-hidden, decorative role and tabIndex are not configurable; separators must contain noninteractive decoration only.</p>
      <p>No size, variant, disabled, loading, selection, dropdown, responsive collapse or automatic truncation API is included. Author separators only between steps, one current page, any deliberate omissions and the destination content yourself. All examples need only this registry item, not another YADS primitive.</p>
    </section>
  </>;
}
