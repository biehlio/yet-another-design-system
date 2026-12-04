# Table delivery (#63)

Table is an independently installable native table, not an ARIA grid or a data
engine. It follows the Input documentation baseline and the existing shared
`DocumentationPage`, `PageNavigation` and `ExampleFrame` shells. No shared design
or existing primitive was redesigned.

## Component and examples

- `src/components/ui/table.tsx` exports Table, TableHeader, TableBody, TableFooter,
  TableRow, TableHead, TableCell and TableCaption, plus a separate TableContainer.
  Each has a matching Props type, forwards native attributes/events and an actual
  element ref. Table is always the table itself, never a hidden wrapper.
- TableContainer is an optional div scroll region with default role=region and
  tabIndex=0. Its Props type requires aria-label or aria-labelledby. Authors must
  supply a meaningful nonempty name or a valid labelledby reference. Props can
  override native defaults; preserve accessible scrolling when doing so. The
  container stays focusable even when content fits. There is no fake cell focus,
  roving tabIndex or arrow-key handler.
- The registry installs exactly `@ui/yads-table.tsx` and `@ui/table.module.css`.
  JetBrains Mono 5.3.0 is its only dependency and is imported automatically. No
  Tailwind, reset, other primitive, provider, global theme variables or site CSS
  is needed. Square surfaces, borders, caption backgrounds and inset root focus
  rings retain contrast on an unstyled host page. Cell padding leaves room for
  descendant link outlines inside the scrollport.
- Light is the default. Nearest explicit .light/.dark or data-theme=light/dark
  boundaries select scoped themes, including nested, self and live boundaries.
  Dark selection uses CSS @scope (Chrome/Edge 118+, Safari 17.4+, Firefox 146+).
  Older browsers keep light styling. No system-theme detection is included.
- The opening playground edits a caption, chooses invoice/long/empty data and
  toggles a footer total. It composes native column/row headers with explicit
  scopes, a full-width empty row and a total with colSpan=3. Reset restores the
  initial caption, invoices and footer. The copied module contains the current
  authored data/caption/footer, not the documentation controls.
- Grouped headers demonstrate matching native colgroups, colSpan, rowSpan and
  rowgroup scope. The native example focuses an HTMLTableElement ref, forwards
  events/attributes, and preserves real link Tab/Enter behavior. Customization
  includes ordinary scoped recipe CSS without replacing colors/focus styling.
  All four collapsed frames copy complete React modules; the interactive native
  example has a client boundary. Samples need only the Table registry item.
- API documentation separates table and container refs/props, explains native
  header associations, spans and naming, and states limits. Sorting, filtering,
  pagination, selection, sticky headers, virtualization and TanStack are outside
  scope. Authors own formatting, totals, empty messages and any data updates.

Reference investigation was supplied through the supervisor's shadcn MCP:
registry:ui Table is one cn-based file; new-york-v4 table-demo exports the eight
native parts and composes invoice caption/header/body/footer with total
colSpan=3. Those native semantics, not TW4 classes, informed this implementation.
The returned TanStack data-table-demo was explicitly excluded. The primary
reference is https://ui.shadcn.com/docs/components/table. The frontend skill was
read; its marketing-page redesign/dealing workflow does not replace this task's
required existing documentation design.

## Reproduce verification

Requires Node 24, pnpm 10.30.3, Google Chrome and registry network access. This
worktree installed its own dependencies; node_modules is not symlinked.

```sh
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm build
pnpm build-storybook
pnpm test:table
pnpm test:table:registry
pnpm test:table:storybook
pnpm test:input
pnpm test:badge
node --test tests/release.test.mjs
```

All commands passed. Run browser suites serially: clipboard is shared by Chrome.
Tests serve only their own artifacts on kernel-allocated loopback ports, log
those URLs, and close their browser/server instances in finally blocks. No
existing listener is reused or killed. LSP extension tools were unavailable;
automatic editor diagnostics plus actual ESLint and `next typegen && tsc
--noEmit` checked sources.

- `test:table` checks registry schema/file/font closure, nonignored sources,
  isolation, catalog navigation, revision-pinned installation/resources and
  command clipboard equality. It exercises four complete expandable/copyable
  modules, all six data/footer combinations, escaped caption text, native
  associations/spans, table ref/events/link focus, customization, API region,
  desktop navigation/fresh fragments and mobile disclosure/destination focus/
  Escape. Light/dark 1440/1024/768/390/320px layouts do not overflow the page.
  Wide data scrolls by native keyboard inside its named region.
- `test:table:registry` copies actual browser clipboard modules, all six states
  and escaped text into a fresh fixture. It builds the current candidate registry
  with shadcn 4.23.1, runs real `shadcn add`, and asserts exactly two component
  files and only the pinned font dependency in addition to React/ReactDOM. It
  compiles the native/expected-error type contract and every copied module with
  fresh TypeScript, then builds Vite without Tailwind/reset/site styles/provider.
  Browser assertions cover all nine actual refs, callback-ref cleanup, native
  attributes/events/headers/spans/caption/footer, scoped font/colors including
  caption backgrounds, nested/self/live boundaries, keyboard scrolling, link
  focus/activation, customization, forced colors and long/empty data at
  light/dark 1440/390/320px. Passing scratch consumers are removed; failures are
  retained. Set `YADS_KEEP_CONSUMER=1` to retain a passing fixture.
- `test:table:storybook` verifies all nine stories in both themes, waits for play
  functions to finish, checks native composition/ref/event assertions and the
  fixed Dark reference, and measures 1440/390/320px layouts.
- Input and Badge smoke regressions passed. All five release contract tests
  passed. No change to an existing primitive was needed.

Screenshots are `/tmp/yads-table-{Light,Dark}-{width}.png`,
`/tmp/yads-table-consumer-{light,dark}-{width}.png` and
`/tmp/yads-table-storybook-{story}-{theme}-{width}.png`. Desktop dark/mobile light
page captures and standalone mobile light/dark captures were visually reviewed.
Visual review caught initially transparent dark caption surfaces on a white
host; Table now owns caption/container backgrounds and inset root focus rings.
The isolated test asserts those backgrounds and ring placement. Earlier test
iterations also caught a copied footer missing its currency symbol, an unstable
fixture callback ref and a test-only nested grid min-width; all were corrected
before the final passing runs.

## Delivery boundary and limits

Installation commands and source/setup links use the build's Git HEAD. Commit
and rebuild before checking command equality. A real fresh local shadcn install
checks the current candidate payload; unpublished GitHub-pinned delivery cannot
be checked before publication. No hosted Storybook is configured; the resource
links to local setup. No push, master merge, PR or issue closure is included.

Browser verification used Chrome; no manual screen-reader session or independent
Firefox/Safari run was performed. Native semantic/association contracts were
checked in Chrome's accessible roles and DOM. Independent review remains the
next acceptance gate. Storybook bundle-size warnings and Vite ignoring `use
client` in a non-RSC consumer are informational, not failed builds.
