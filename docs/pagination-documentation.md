# Pagination delivery (#72)

Pagination is native named navigation, not a router or data engine. The page
follows the required Input documentation baseline: shared `DocumentationPage`,
`PageNavigation`, `ExampleFrame` and existing documentation CSS, with introduction
and resources → working playground → installation → anchors/ellipsis →
customization → accessibility → API. No shared design or existing primitive was
redesigned. Homepage discovery adds Pagination only to Layout & content, with
“Navigate between pages of results.” Inventory is 28; Layout & content is 6.
Search, URL and history implementation is unchanged. Numeric All expectations
follow the catalog; exact category memberships remain independently checked.

## Primitive and examples

- `src/components/ui/pagination.tsx` exports Pagination, PaginationContent,
  PaginationItem, PaginationLink, PaginationPrevious, PaginationNext and
  PaginationEllipsis, with matching Props types. They render nav, ul, li, a, a,
  a and span. Each forwards native attributes/events and its actual DOM ref.
  There are no hidden wrappers, polymorphic refs, asChild or router adapters.
- Pagination has a default aria-label of Pagination. Consumers name each pager,
  author its list/items/destinations and mark at most one current page.
  `isActive` sets aria-current=page; it does not update data or disable the link.
  Enabled native anchors preserve Tab, Shift+Tab, Enter and default navigation.
- Link/Previous/Next support `disabled`. It removes href, sets aria-disabled=true
  and tabIndex=-1, prevents clicks and does not invoke the supplied onClick.
  The unavailable anchor has no implicit link role. Merely supplying
  aria-disabled does **not** prevent native navigation. Authors can instead omit
  unavailable controls. The default Previous/Next names can be overridden along
  with custom visible text; arrows are decorative.
- Ellipsis is a fixed decorative … span with default aria-hidden=true and no
  interaction/focus behavior. Do not turn it into an unlabeled More action or
  override its semantics with conflicting native props.
- Registry closure is exactly `@ui/yads-pagination.tsx` and
  `@ui/pagination.module.css`. JetBrains Mono 5.3.0 is the only dependency and is
  imported automatically. No Button, icon package, cn, Tailwind, reset, provider,
  global variables or site styles are needed. All samples use only this item.
- Scoped CSS owns square surfaces, readable foregrounds, 44px minimum targets,
  wrapping labels, current/unavailable borders and a 2px focus-visible outline.
  Light is the default. Nearest explicit .light/.dark or data-theme=light/dark
  boundaries select colors, including nested, self and live boundaries. CSS
  @scope requires Chrome/Edge 118+, Safari 17.4+ or Firefox 146+; older browsers
  retain light styling. No system-theme detection is included.
- The playground shows one of three authored review notes. Real fragment links
  land on the local result and update local state. Initial-page and nav-label
  controls configure the copied module; later page-link clicks are example state.
  Reset restores page 2 and Review notes pages. It does not fetch, calculate a
  page range or assume a router/URL paging convention.
- The native-anchor example has distinct real archive destinations, forwarded
  anchor ref focus, a native click event and decorative ellipsis. It does not
  falsely mark a current page when all destinations are on the same page.
  Customization includes complete CSS and long previous/next labels. All three
  collapsed frames copy complete React modules with client boundaries and their
  own layout/recipe styles; user-authored labels are safely serialized.
- For URL pagination supply real page URLs. For actions without destinations,
  compose native buttons in your own named nav/list rather than fake links.
  PaginationLink does not provide button composition. Data fetching, automatic
  page ranges, URL synchronization, state management and announcement/focus
  policy belong to the consumer.

Reference investigation: supervisor-provided shadcn MCP inspected registry:ui
Pagination (one cn-based file) and the new-york-v4 seven-part example with links
1/2(active)/3, previous/next and ellipsis. This was reference evidence, not a
transitive dependency audit. The primary behavioral reference is
https://ui.shadcn.com/docs/components/pagination (also fetched directly). Its
href="#" placeholders and TW4 styles were not copied. YADS uses independent CSS
and working destinations instead. The frontend skill was read; its marketing
redesign/dealing workflow does not replace this task's shared docs design.

## Reproduce verification

Requires Node 24, pnpm 10.30.3, Google Chrome and package-registry access. Install
this worktree's own dependencies; never symlink another checkout's node_modules.
Commit the candidate before rebuilding so all command/source pins match HEAD.

```sh
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm build
pnpm build-storybook
pnpm test:pagination
pnpm test:pagination:registry
pnpm test:pagination:storybook
pnpm test:landing
pnpm test:landing:target
pnpm test:input
pnpm test:release
pnpm release:check
```

- `test:pagination` validates registry schema/two-file/font-only closure, tracked
  and nonignored source isolation, catalog route discovery/reload, exact HEAD
  command/source/setup pins and command clipboard equality. It checks complete
  expandable/copied modules, all initial pages, escaped labels/reset, current
  page/list/navigation semantics, real link content/destinations, both boundaries,
  skipped Tab order, Enter/focus, native anchor ref/events, ellipsis, custom CSS,
  keyboard API table, desktop active/fresh anchors and mobile disclosure/focus/
  Escape. Light/dark 1440/1024/768/390/320px layouts must fit.
- `test:pagination:registry` copies the **actual browser clipboard modules**, all
  initial-page configurations and escaped text. It builds the current registry
  with pinned shadcn 4.23.1 and runs real shadcn add into a fresh pnpm consumer.
  It verifies exactly two installed files and the sole pinned font dependency,
  then compiles all samples and native/expected-error type contracts with fresh
  TypeScript and builds Vite without Tailwind/reset/site CSS/provider. Chrome
  verifies all seven actual refs, callback-ref cleanup, native attributes/style/
  class/events, ref focus, current pages, both unavailable boundaries, disabled
  click prevention, native links/keyboard/focus/destinations, ellipsis, wrapping,
  automatic font, custom CSS, forced-colors outlines and nearest nested/self/live
  themes on an unstyled host. Both themes fit 1440/390/320px, with working content
  and keyboard activation at each width. Passing scratch consumers are removed;
  failed ones are retained. Set YADS_KEEP_CONSUMER=1 to retain a passing consumer.
- `test:pagination:storybook` runs all eight stories in both themes, waits for
  completed play assertions, checks native refs/links/current/boundaries/ellipsis,
  scoped themes, fixed Dark reference and 1440/390/320px layouts.
- Landing tests retain full inventory, exact membership, discovery/search,
  complete URL/history and responsive browser contracts. Input smoke checks the
  baseline page; release tests/check protect the existing release contract.

Run browser suites serially because Chrome clipboard is shared. Servers bind
only kernel-allocated loopback ports, print their artifact URLs and close their
own browser/server instances in finally blocks; no existing listener is reused
or killed. Screenshots are `/tmp/yads-navigation-disclosure-evidence/pagination/`
for docs/consumer and `/tmp/yads-pagination-storybook-*.png` for stories. Desktop
dark/mobile light docs, standalone dark mobile and light long-label story captures
were visually inspected. Exact committed-SHA commands, outputs and artifact hashes
are retained outside the repository in the same evidence directory. Working-run
logs also retain corrected test-only TypeScript/selector failures.

## Delivery boundary and limits

LSP extension access is unavailable. Automatic edit diagnostics plus actual
ESLint and `next typegen && tsc --noEmit` check sources; the fresh consumer also
runs its own TypeScript compiler. Browser verification uses Chrome, not a manual
screen-reader session or independent Firefox/Safari execution. Theme support is
therefore documented rather than claiming cross-browser execution.

Local consumer installation verifies the current candidate registry payload, not
an unpublished GitHub revision. Public GitHub-pinned install/resources can only
be verified after publication. Storybook links explicitly lead to local setup;
there is no configured hosted Storybook. No push, master merge, PR or issue
closure is included. Independent source review is the next acceptance gate.
Storybook chunk-size, Node typeless-ESM and Vite ignored `use client` warnings are
informational and retained in logs.
