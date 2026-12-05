import styles from './documentation-page.module.css';

const parts = [
  ['Pagination', 'PaginationProps', 'nav / HTMLElement', 'Native nav props; aria-label defaults to Pagination. Supply a distinct name when there are several pagers.'],
  ['PaginationContent', 'PaginationContentProps', 'ul / HTMLUListElement', 'Native ul props; wrapping list with no implicit items.'],
  ['PaginationItem', 'PaginationItemProps', 'li / HTMLLIElement', 'Native li props; place each link or ellipsis in an item.'],
  ['PaginationLink', 'PaginationLinkProps', 'a / HTMLAnchorElement', 'Native anchor props, isActive and disabled (both false by default). Supply href and meaningful page text or aria-label.'],
  ['PaginationPrevious', 'PaginationPreviousProps', 'a / HTMLAnchorElement', 'Same props as Link. Default children Previous, default aria-label Go to previous page, decorative left arrow.'],
  ['PaginationNext', 'PaginationNextProps', 'a / HTMLAnchorElement', 'Same props as Link. Default children Next, default aria-label Go to next page, decorative right arrow.'],
  ['PaginationEllipsis', 'PaginationEllipsisProps', 'span / HTMLSpanElement', 'Native span props, fixed … content and default aria-hidden=true. Not an action or a link.'],
] as const;

export function PaginationReference() {
  return <>
    <section id="pagination-accessibility" tabIndex={-1} aria-labelledby="pagination-accessibility-title" className={`${styles.reference} space-y-4`}>
      <h2 id="pagination-accessibility-title" className="text-xl font-semibold"><a href="#pagination-accessibility">Accessibility</a></h2>
      <ul>
        <li><strong>Name the navigation.</strong> Pagination renders a nav, Content a ul and Item a li. Supply meaningful page names and exactly one current page per pager when a page is current. isActive sets aria-current=&quot;page&quot;; it does not change content, disable the current link or infer a page number.</li>
        <li><strong>Native keyboard links.</strong> Enabled anchors with href participate in Tab/Shift+Tab and follow their destination with Enter. Keep the visible focus ring. There is no arrow-key navigation or roving tabIndex. In local state examples, your application owns content and focus/announcement policy; the primitive does not announce updates.</li>
        <li><strong>Unavailable boundaries.</strong> Set disabled on Previous/Next at the relevant boundary. It removes href, sets aria-disabled=true and tabIndex=-1, prevents clicks and does not call onClick. The unavailable anchor has no implicit link role without href. It is not merely an enabled link painted gray. Omitting the unavailable item entirely is also valid. Setting aria-disabled alone only declares a state: it does not stop native navigation.</li>
        <li><strong>Ellipsis is not More.</strong> It is a decorative span hidden from assistive technology, with no focus or click behavior. The page-link names convey the available destinations. Do not give the ellipsis a role, tabIndex or click handler; use an actual labeled action for a different interaction.</li>
        <li><strong>Wrapping and contrast.</strong> Targets have a 44px minimum height, square borders, readable text, wrapping long labels and a visible focus ring. Do not clip labels or remove focus. Forced-colors mode retains system outlines and boundary/current borders.</li>
      </ul>
      <p>Standalone styling defaults to light. The nearest explicit <code>.light</code>/<code>.dark</code> or <code>data-theme=&quot;light&quot;</code>/<code>data-theme=&quot;dark&quot;</code> boundary selects colors, including self, nested and live boundaries. No provider or system detection is required. Scoped themes require CSS <code>@scope</code> support: Chrome/Edge 118+, Safari 17.4+, Firefox 146+. Older browsers retain light styling.</p>
    </section>
    <section id="pagination-api" tabIndex={-1} aria-labelledby="pagination-api-title" className={`${styles.reference} space-y-4`}>
      <h2 id="pagination-api-title" className="text-xl font-semibold"><a href="#pagination-api">API reference</a></h2>
      <p>All seven parts and matching Props types are exported from <code>@/components/ui/yads-pagination</code>. Each forwards className, style, native attributes/events and its actual DOM ref. There are no hidden wrappers or inferred polymorphic refs.</p>
      <p className="text-xs">On narrow screens, focus the table and scroll horizontally to read all columns.</p>
      <div className={styles.tableScroll} role="region" aria-label="Pagination props" tabIndex={0}>
        <table><caption className="sr-only">Pagination parts, native props and actual ref targets</caption>
          <thead><tr><th scope="col">Part</th><th scope="col">Exported type</th><th scope="col">Element / ref target</th><th scope="col">Props and defaults</th></tr></thead>
          <tbody>{parts.map(([name, type, ref, description]) => <tr key={name}><th scope="row"><code>{name}</code></th><td><code>{type}</code></td><td><code>{ref}</code></td><td>{description}</td></tr>)}</tbody>
        </table>
      </div>
      <h3 className="text-base font-semibold">Link state and native attributes</h3>
      <p><code>isActive?: boolean</code> defaults to false and sets aria-current=page when true, taking precedence over an authored aria-current. Otherwise native aria-current passes through. <code>disabled?: boolean</code> defaults to false; when true it removes href and overrides tabIndex, aria-disabled and onClick activation as described above. Native href, target, rel, download, title, data-* and event currentTarget remain anchor-typed. Previous/Next use the same link implementation and actual anchor ref. Override their aria-label along with custom children or use aria-labelledby for an authored label. Do not supply conflicting roles or active/disabled state.</p>
      <h3 className="text-base font-semibold">Routing, buttons and limits</h3>
      <p>These parts always render native elements. There is no asChild, router adapter, Button dependency, size/variant API, page/count prop, automatic page range, data fetch, URL synchronization or state management. Author links and ellipses explicitly. For a URL-based application supply real page URLs; for client-only actions with no destination, use native buttons in your own named nav/list rather than fake hrefs. Button composition is not provided by PaginationLink. Do not place a button inside a link or assume a router component can replace it.</p>
    </section>
  </>;
}
