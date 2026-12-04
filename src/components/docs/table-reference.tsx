import styles from './documentation-page.module.css';

const parts = [
  ['Table', 'table', 'HTMLTableElement', 'TableHTMLAttributes', 'No wrapper; width 100%, wrapping text, separate borders.'],
  ['TableContainer', 'div', 'HTMLDivElement', 'HTMLAttributes + accessible name', 'Separate overflow:auto region, tabIndex=0. aria-label or aria-labelledby required.'],
  ['TableHeader', 'thead', 'HTMLTableSectionElement', 'HTMLAttributes', 'Column header group.'],
  ['TableBody', 'tbody', 'HTMLTableSectionElement', 'HTMLAttributes', 'Body row group; multiple bodies are allowed.'],
  ['TableFooter', 'tfoot', 'HTMLTableSectionElement', 'HTMLAttributes', 'Summary row group, not pagination.'],
  ['TableRow', 'tr', 'HTMLTableRowElement', 'HTMLAttributes', 'Native row, no selection or click behavior added.'],
  ['TableHead', 'th', 'HTMLTableCellElement', 'ThHTMLAttributes', 'Author scope, colSpan, rowSpan, id and headers as appropriate. No default scope.'],
  ['TableCell', 'td', 'HTMLTableCellElement', 'TdHTMLAttributes', 'Native data cell; colSpan, rowSpan and headers pass through.'],
  ['TableCaption', 'caption', 'HTMLTableCaptionElement', 'HTMLAttributes', 'Native accessible table name, visually below the table by default.'],
] as const;
export function TableReference() {
  return <>
    <section id="table-accessibility" tabIndex={-1} aria-labelledby="table-accessibility-title" className={`${styles.reference} space-y-4`}>
      <h2 id="table-accessibility-title" className="text-xl font-semibold"><a href="#table-accessibility">Accessibility</a></h2>
      <ul>
        <li><strong>Keep native structure.</strong> Use a meaningful caption, thead/tbody/tfoot groups, tr rows, th headers and td cells. Supply scope=&quot;col&quot; or &quot;row&quot; for simple tables; use matching groups or explicit id/headers associations for complex tables. TableHead does not infer scope. Do not replace these with divs or role=grid.</li>
        <li><strong>Contain horizontal overflow.</strong> TableContainer requires an authored accessible name and supplies role=region and tabIndex=0. Use a distinct, useful name such as Invoice table scroll area. Tab focuses the region; native arrow keys scroll overflowing content. Its focus ring and padding retain visible table/link outlines. Do not clip the region or remove its outline. It remains a Tab stop even when data fits; omit the optional container only when your own accessible overflow handling is adequate.</li>
        <li><strong>No grid keyboard model.</strong> Tables, rows and cells are not automatically focusable. Links and buttons keep native Tab/Shift+Tab and Enter/Space behavior. Do not make a row clickable instead of giving its action a real link or button. Screen readers use their own native table navigation.</li>
        <li><strong>Content stays readable.</strong> Long text wraps, including unbroken strings. Use minWidth on Table if columns need more room; the wrapper, not the page, scrolls. Author empty rows with a full-width colSpan and useful text. Totals, number formatting, empty messages and loading feedback belong to your application.</li>
      </ul>
      <p>Light is the standalone default. The nearest explicit <code>.light</code>, <code>.dark</code> or <code>data-theme=&quot;light|dark&quot;</code> boundary selects colors, including nested, self and live changes. No provider or system-preference detection is included. CSS <code>@scope</code> support is required for dark themes (Chrome/Edge 118+, Safari 17.4+, Firefox 146+); older browsers retain light styling. Forced colors retain system borders and focus outlines.</p>
    </section>
    <section id="table-api" tabIndex={-1} aria-labelledby="table-api-title" className={`${styles.reference} space-y-4`}>
      <h2 id="table-api-title" className="text-xl font-semibold"><a href="#table-api">API reference</a></h2>
      <p>Import the named parts from <code>@/components/ui/yads-table</code>. Each part exports a matching Props type, such as <code>TableProps</code> or <code>TableHeadProps</code>. Native React attributes/events and actual element refs are forwarded unchanged, along with className, style, children, data-* and aria-*. No component adds a generated id, association, value, role or tabIndex except TableContainer’s default region and Tab stop. Native props can override those defaults; keep an accessible scroll region when doing so.</p>
      <p className="text-xs">Focus this region and scroll horizontally to read all columns on narrow screens.</p>
      <div className={styles.tableScroll} role="region" aria-label="Table parts and props" tabIndex={0}>
        <table><caption className="sr-only">Table parts, native elements, ref types and behavior</caption>
          <thead><tr><th scope="col">Export</th><th scope="col">Element</th><th scope="col">Ref element</th><th scope="col">React props</th><th scope="col">Behavior / defaults</th></tr></thead>
          <tbody>{parts.map(([name, element, ref, props, description]) => <tr key={name}><th scope="row"><code>{name}</code></th><td><code>{element}</code></td><td><code>{ref}</code></td><td><code>{props}</code></td><td>{description}</td></tr>)}</tbody>
        </table>
      </div>
      <h3 className="text-base font-semibold">Table versus container</h3>
      <p>Table forwards <code>React.TableHTMLAttributes&lt;HTMLTableElement&gt;</code>, including native table events. Its ref is always HTMLTableElement. TableContainer forwards div attributes/events and an HTMLDivElement ref; TypeScript requires an aria-label or aria-labelledby string, but cannot check that it is nonempty or points to an existing element. Put scroll listeners, the region name, and scroll sizing on the container. Put the caption, table name, native table attributes and column sizing on the table. No container is implicitly inserted by Table.</p>
      <h3 className="text-base font-semibold">Native header and cell attributes</h3>
      <p><code>scope</code> on TableHead is authored as col, row, colgroup or rowgroup; it is unset by default. <code>colSpan</code> and <code>rowSpan</code> on TableHead/TableCell are native numbers, normally 1 when omitted; native rowSpan=0 spans the remaining rows in that row group. <code>headers</code> is a space-separated string of header ids, not an automatic association. Native id, title, data-*, aria-*, className and style are unset unless supplied. Keep valid native nesting and associations; the component does not repair invalid markup.</p>
      <h3 className="text-base font-semibold">Limits</h3>
      <p>No TanStack, sorting, filtering, pagination, row selection, virtualization, sticky headers, resizing, density variants or data engine is included. Compose native colgroup/col elements directly when needed. Table does not calculate totals, validate structure, invent header scopes, format values or announce data changes. No other YADS primitive, Tailwind, reset, global CSS variables or theme provider is required.</p>
    </section>
  </>;
}
