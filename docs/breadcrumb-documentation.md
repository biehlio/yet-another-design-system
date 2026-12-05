# Breadcrumb delivery (#71)

Breadcrumb is an independently installable native hierarchy, not a router or
an automatic path generator. Its page follows Input’s `DocumentationPage`,
`PageNavigation` and `ExampleFrame` shell without redesigning shared docs or
changing any existing primitive. Homepage discovery adds its purpose, “Show the
current location in a page hierarchy”, in Layout & content. Catalog-derived
All counts allow additive ports; exact category memberships remain tested.

## Component and examples

- `src/components/ui/breadcrumb.tsx` exports Breadcrumb (nav), BreadcrumbList
  (ol), BreadcrumbItem (li), BreadcrumbLink (a), BreadcrumbPage (span),
  BreadcrumbSeparator (li) and BreadcrumbEllipsis (span), with matching Props
  types. Native attributes, events, classes/styles and actual element refs pass
  through. Link refs/events are HTMLAnchorElement, nav refs are HTMLElement,
  list refs HTMLOListElement, item/separator refs HTMLLIElement and page/ellipsis
  refs HTMLSpanElement. No wrappers are inserted.
- Breadcrumb defaults to aria-label="Breadcrumb"; authors can supply a specific
  aria-label or a valid aria-labelledby. The ordered list has role="list" to
  preserve list semantics with list-style:none. Author valid nav/ol/li nesting,
  genuine href destinations and exactly one current page. BreadcrumbPage fixes
  aria-current="page" and is not a disabled link or a Tab stop. Native roles and
  attributes must not be used to contradict these semantics.
- Separators are direct list siblings, default to ›, fix role="presentation"
  and aria-hidden="true", and do not accept tabIndex. Ellipsis is fixed … text,
  aria-hidden, without role/tabIndex. Both are noninteractive decoration, never
  buttons. The examples also hide the ellipsis-only item, avoiding an empty
  accessible list step. Ellipsis never reveals omitted ancestors; surrounding
  text explains the deliberate omission and the Archive link provides access.
- BreadcrumbLink is always a native anchor. There is **no asChild**, Slot,
  polymorphic ref or framework link adapter. Do not nest a router anchor inside
  it. Tab/Shift+Tab, Enter, fragment focus, target/rel/download, browser link
  actions and events remain native. There is no roving focus or arrow-key model.
- Registry installs exactly `@ui/yads-breadcrumb.tsx` and
  `@ui/breadcrumb.module.css`, automatically importing JetBrains Mono 5.3.0,
  the only dependency. No other primitive, Next/router, Dropdown Menu, icon
  package, cn, Tailwind, reset, site CSS, global variables or provider is needed.
  Square nav surfaces and padding retain visible underlines/focus outlines on
  an unstyled consumer. Lists and labels wrap, including unbroken text.
- Light is the default. Nearest explicit .light/.dark or data-theme=light/dark
  boundaries select scoped colors, including self/nested/live changes.
  data-theme takes precedence over a conflicting class; otherwise .dark wins.
  Dark selection requires native CSS @scope (Chrome/Edge 118+, Safari 17.4+,
  Firefox 146+); older browsers keep light styles. No system-theme detection.
- The playground edits the current-page name and chooses chevron/slash
  decoration. Reset restores Breadcrumb/chevron. All four collapsed frames copy
  complete consumer modules, including real local fragment destinations,
  independent layout and any CSS recipe. Long-path, deliberate visual omission
  and className spacing examples need only this registry item. Controls are
  docs-only; no state or router API is implied. Interactive consumer modules
  need their own client boundary in React Server Component apps.

Primary behavioral reference: https://ui.shadcn.com/docs/components/breadcrumb,
fetched during implementation. Supervisor-supplied shadcn MCP metadata described
a single registry:ui cn/radix-ui file, not a dependency audit. Its new-york-v4 demo
composed Breadcrumb/List/Item, Link asChild with Next Link for Home/Components,
Separator, current Page and an optional Ellipsis/Dropdown trigger. This delivery
preserves native independent hierarchy semantics, not TW4 classes or framework
and menu dependencies. The frontend skill was read; its marketing-page redesign
workflow does not replace this task’s required existing shared docs design.

## Reproduce verification

Use Node 24, pnpm 10.30.3, Google Chrome and npm registry access. This worktree
owns its dependencies; node_modules must not be symlinked to another checkout.
Commit the candidate, then rebuild and run the gates so all command/source pins
refer to the tested HEAD. Run browser suites serially: Chrome clipboard is shared.

```sh
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm build
pnpm build-storybook
pnpm test:breadcrumb
pnpm test:breadcrumb:registry
pnpm test:breadcrumb:storybook
pnpm test:landing
pnpm test:landing:target
pnpm test:input
pnpm test:input:registry
pnpm test:input:storybook
pnpm test:release
pnpm release:check
```

- `test:breadcrumb`: schema/file/font/source isolation, discovery and reload,
  pinned command/clipboard/resources, all four complete copy/expand modules,
  escaped user content, both separators/reset, labeled native navigation,
  ordered/accessibly counted list, current/decorative semantics, link keyboard
  focus/activation, long labels, customization, API scroll region, desktop
  reading navigation/fresh fragments and mobile destination focus/Escape.
  Documentation layouts cover light/dark 1440/1024/768/390/320px.
- `test:breadcrumb:registry`: actual byte-for-byte browser clipboard modules,
  both separator states and escaped content go through fresh TypeScript/Vite
  builds after real shadcn 4.23.1 add of the local registry payload. The fixture
  installs exactly two files and only the font alongside React/ReactDOM, without
  Tailwind/reset/site styles/provider. Each copied module renders independently
  to keep its authored fragment destinations intact. Expected-error types check
  native refs/props and absent asChild/hierarchy APIs. Browser contracts verify
  all seven refs, callback-ref cleanup, native attributes/events, default and
  authored names, Tab/Enter/fragment focus, decoration/current-page semantics,
  nearest nested/live/self/class/data themes, font, customization, unbroken
  labels and forced colors. Standalone layouts cover light/dark 1440/390/320px.
  Passing scratch fixtures are removed; failures are retained. Set
  `YADS_KEEP_CONSUMER=1` to retain a passing consumer too.
- `test:breadcrumb:storybook`: all eight stories in both themes, waits for
  finished play assertions, verifies fixed Dark, native/ref/prop/keyboard
  contracts, wrapping/ellipsis/customization and 1440/390/320px layouts.
- Landing tests keep full inventory, exact memberships, search/filter/history,
  destinations/reloads/pins and responsive checks. Input and release gates
  protect the existing docs/install baseline; no existing primitive is edited.

Tests bind their own servers to kernel-allocated loopback ports, log their URLs
and close browsers/servers in finally blocks; no listener is reused or killed.
Dedicated LSP extension access is unavailable; automatic write diagnostics plus
actual ESLint and `next typegen && tsc --noEmit` provide source diagnostics.

Exact candidate SHA, commands, exit statuses, logs and inspected screenshots live
outside the repository at `/tmp/yads-navigation-disclosure-evidence/breadcrumb`.
The tests initially capture `/tmp/yads-breadcrumb-{Light,Dark}-{width}.png`,
`/tmp/yads-breadcrumb-consumer-{example-}{light,dark}-{width}.png` and
`/tmp/yads-breadcrumb-storybook-{story}-{theme}-{width}.png`; acceptance copies
these into that evidence directory. Read images as well as overflow assertions.
An initial fixture-only assertion incorrectly expected Shift+Tab to return from
the browser chrome when an isolated module had just one link; the helper now
checks reverse Tab between actual links, while the multi-control native contract
checks skipped static parts. No primitive workaround was needed.
Storybook bundle-size warnings and Vite ignoring use-client in the non-RSC
fixture are informational. Local verification proves the current candidate
registry payload, not unpublished GitHub-pinned delivery. No push, master merge,
PR or issue closure is part of this work. Browser semantics do not substitute
for physical assistive-technology testing.
