# Skeleton documentation (#62)

Skeleton is an independent native decorative primitive. `/skeleton/` uses the
Input-standard `DocumentationPage`, section navigation and `ExampleFrame`:
introduction/resources → manual loading-to-content playground → installation →
composed placeholders → CSS customization → accessibility → API/limitations.
The shared documentation design is unchanged.

## Delivery and reference

- `src/components/ui/skeleton.tsx` exports `Skeleton` and `SkeletonProps`, a
  native div attribute type excluding children, dangerouslySetInnerHTML,
  tabIndex, role, contentEditable, aria-hidden, aria-live and inert. The actual
  div ref, native attributes, className/style and supported events forward.
  The empty div is always `aria-hidden="true"` and `inert`; role, tabIndex,
  contentEditable and aria-live are cleared. It is neither interactive nor a
  self-announcing status. It creates no form entry.
- Registry targets are `@ui/yads-skeleton.tsx` and `@ui/skeleton.module.css`.
  There are **no package or registry dependencies**. No font is installed:
  the empty decorative shape renders no text. Surrounding typography belongs
  to the consumer. No other primitive, utility, Tailwind, reset, global token,
  site stylesheet or provider is required.
- Dimensions belong to the consumer; no size/text/avatar/loading API is added.
  Geometry is square. The CSS opacity pulse stops under reduced motion,
  leaving a fully opaque shape. The static article recipe also demonstrates
  disabling motion through ordinary CSS without an animation framework.
- Native CSS `@scope` implements live nearest explicit themes. Standalone is
  light; `.dark`/`[data-theme="dark"]` enable dark, with nested `.light`/
  `[data-theme="light"]` boundaries and inner dark scopes. An explicit
  data-theme value wins over a conflicting class. Dark themes require @scope
  (Chrome/Edge 118+, Safari 17.4+, Firefox 146+); older browsers retain light
  base styling. Native inert support is required for the noninteractive boundary.
- The playground replaces a 48px square portrait and 16px text bars with a
  local profile using an explicit button or state selector. Text bar widths
  cap at 250px/200px and shrink within the available width. There is no fake
  request, timeout or implied background work. Reset restores placeholders.
  The containing named region owns aria-busy and aria-describedby; a separate
  persistent status outside it owns the message. Consumers must derive these
  from real loading state. Skeleton neither measures completion (use Progress)
  nor manages requests, errors, cancellation, status announcements or focus.
- Three collapsed frames copy full independent React modules, including
  client boundaries, inline layout and customization CSS. Both playground
  states copy their current initial state. Documentation Button/select controls
  are not Skeleton API or clipboard module dependencies.

Primary behavioral reference: https://ui.shadcn.com/docs/components/skeleton
(fetched directly). Supervisor-provided shadcn MCP inspection summarized one
registry:ui file using cn; it was not a complete audit. Its new-york-v4 demo
composes an avatar and two bars. YADS preserves composition and consumer sizing,
not Tailwind 4 classes or rounded geometry. No MCP or LSP tool is available in
this worker's allowlist. Source diagnostics used actual ESLint and
`next typegen && tsc --noEmit` instead; both pass.

## Reproduce verification

Requires Node 24, pnpm 10.30.3, Google Chrome and registry access for the fresh
consumer. Install this worktree's own dependencies; never symlink node_modules.

```sh
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm build
pnpm build-storybook
pnpm test:skeleton
pnpm test:skeleton:registry
pnpm test:skeleton:storybook
pnpm test:input
pnpm test:progress
```

All commands above passed. The browser suites run serially, serve only their
own artifacts on kernel-allocated loopback ports, print their exact URLs, and
close their own browsers/servers in finally blocks. They do not reuse or kill
other listeners.

- `test:skeleton`: validates the registry schema, complete file/dependency
  closure, tracked/nonignored sources and source isolation; catalog discovery,
  HEAD-pinned command and clipboard equality/resources, every source frame,
  playground states/reset, composition dimensions, decorative/region/status
  semantics and keyboard replacement, customization, API table focus,
  desktop active navigation/fresh fragments and mobile destination focus/
  disclosure/Escape. Light/dark 1440/1024/768/390/320px overflow checks pass.
  Normal motion pulses; reduced motion is static and opaque.
- `test:skeleton:registry`: copies the **actual clipboard modules** from all
  three frames and both playground states. Builds the candidate registry with
  shadcn 4.23.1 and runs real `shadcn add` into a fresh isolated React/Vite
  fixture. Verifies exactly two installed files and zero extra dependencies,
  then fresh `tsc --noEmit` (including expected prop-type errors) and Vite build
  without Tailwind, reset, fonts, provider or site CSS. Chrome checks object
  ref, callback ref/cleanup, native attributes, synthetic event forwarding,
  real inert pointer/focus/Tab exclusion, no form entry, unsized zero height,
  copied loading replacement/region/status associations, composition sizes,
  customization, unrelated-token isolation, nested/conflicting/live themes,
  reduced motion and light/dark 1440/390/320px layouts. Passing scratch consumers
  are removed; use `YADS_KEEP_CONSUMER=1` to retain one. Failures are retained.
- `test:skeleton:storybook`: eight stories in both themes, with completed play
  assertions for keyboard replacement/ref and browser checks for composition,
  loading/ready states, decorative semantics, nested themes, reduced motion and
  1440/390/320px layouts. The fixed Dark story remains dark in either global.
- Existing Input and Progress smoke suites pass unchanged. No existing
  primitive was edited, nor were parallel Alert/Badge dependencies introduced.

Screenshots: `/tmp/yads-skeleton-{Light,Dark}-{width}.png`,
`/tmp/yads-skeleton-consumer-{light,dark}-{width}.png` and
`/tmp/yads-skeleton-storybook-{story}-{theme}-{width}.png`. Desktop dark,
320px light and loading-to-content captures were visually inspected, as was
320px dark composed Storybook geometry. Shared shell, square placeholders,
shrinking bars and readable ready content remain consistent with existing docs.

Initial test development found an ambiguous test-only role=status lookup
(ExampleFrame has its own clipboard feedback) and a raw long API type name
that overflowed at 320px. The test now selects the associated status by ID;
API identifiers use the shared wrapping code style. Complete suites then pass.

## Publication boundary and limits

Commit and rebuild before checking HEAD-pinned commands. The local consumer
verifies the current candidate registry payload, not an unpublished GitHub
revision. Public pinned installation/resources can only be verified after
publication; no push, merge, PR or issue closure is part of this delivery.
No hosted Storybook is configured; the link honestly targets its setup.
Independent review is required before acceptance.

Browser assertions use installed Google Chrome, not a cross-browser or manual
screen-reader audit. Native @scope and inert support is documented, not
polyfilled. Storybook's missing optional MDX pattern, bundle-size warnings and
Vite ignoring `use client` in a non-RSC build are informational. pnpm reported
ignored esbuild install scripts; both actual production builds succeeded.
