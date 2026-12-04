# Separator documentation

Separator (#65) is an independent Radix primitive on the Input-standard
`DocumentationPage` shell. The page covers introduction/resources → orientation
and meaning playground → installation → horizontal/vertical composition →
customization → accessibility → API/limitations. Shared design, navigation and
`ExampleFrame` copying remain unchanged. FieldSeparator is a distinct existing
Field composition and is not modified or installed by Separator.

## Component and examples

- `src/components/ui/separator.tsx` exports `Separator` and `SeparatorProps`,
  derived from Radix Separator Root. It forwards the actual div ref, native
  attributes/events, className/style and inherited asChild. It is noninteractive,
  not a splitter/resizer, layout engine or focus target. Native props are not
  filtered; consumers must avoid contradictory role/orientation overrides or
  adding focus stops/interactive content.
- YADS defaults to horizontal and **decorative=true**, matching the shadcn
  wrapper, not bare Radix's semantic default. Decorative renders role="none",
  not aria-hidden. Semantic opt-in (`decorative={false}`) renders
  role="separator". Only vertical semantic separators set aria-orientation;
  horizontal omits the attribute because horizontal is the implicit ARIA default.
- Horizontal dimensions are 100% × 1px; vertical dimensions are 1px × 100%.
  Give vertical lines a definite parent height or their own explicit height.
  Orientation does not arrange siblings. The composition example has a 20px
  parent row; the playground's vertical mode has a 6rem parent.
- The two-file registry target is `@ui/yads-separator.tsx` plus
  `@ui/separator.module.css`; its only direct package dependency is
  `@radix-ui/react-separator@1.2.0`. No cn, font, other YADS primitive, Tailwind,
  reset, global tokens, provider or site styles are needed. A line renders no
  typography, so no font is installed or imported.
- Light is the standalone default. The nearest explicit `.light`/`.dark` or
  `data-theme="light"`/`data-theme="dark"` boundary wins, with data-theme taking
  precedence. Live changes update without a provider. CSS uses native @scope
  (Chrome/Edge 118+, Safari 17.4+, Firefox 146+); without @scope the light base
  remains and dark theming is unavailable.
- Orientation and Meaning controls update preview and complete clipboard source.
  Reset restores horizontal/decorative. All three collapsed frames copy full
  React modules, including client boundaries, independent inline layout and
  recipe CSS. No documentation control or Tailwind dependency leaks into them.
  Customization changes thickness/width without replacing theme colors.

Primary reference: https://ui.shadcn.com/docs/components/separator (fetched during
implementation). Supervisor-supplied shadcn MCP summary identified a registry:ui
single-file cn/radix-ui wrapper and a new-york-v4 demo: heading/description,
horizontal Separator, then Blog/Docs/Source with vertical separators in a
height-defined row. This is behavioral/metadata evidence, not a completed MCP
audit. The composition preserves those behaviors using scoped CSS; TW4 classes
were not copied into this TW3 project. No component-scope redesign was performed.

## Reproduce verification

Requires Node 24, pnpm 10.30.3, Google Chrome and npm registry access. Install
this worktree's own dependencies; never symlink another checkout's node_modules.

```sh
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm build
pnpm build-storybook
pnpm test:separator
pnpm test:separator:registry
pnpm test:separator:storybook
pnpm test:input
pnpm test:field
node --test tests/release.test.mjs
```

- `test:separator`: schema/targets/dependency/source isolation, catalog discovery,
  pinned install command/clipboard/resource equality, all four orientation/meaning
  combinations, complete collapsed source copying/expansion, reset, semantic
  role/orientation, parent dimensions, customization, keyboard API table,
  desktop reading navigation/fresh fragments and mobile disclosure/focus/Escape.
  Light/dark 1440/1024/768/390/320px layouts must fit.
- `test:separator:registry`: copies the **actual clipboard modules** for all three
  frames and all four playground combinations. Builds the current registry using
  pinned shadcn 4.23.1 and performs a real `shadcn add` into a fresh fixture. Checks
  exactly two installed files and only Radix/react/react-dom direct dependencies;
  runs fresh TypeScript (including expected prop type errors) and Vite production
  builds without Tailwind/reset/font/site CSS/provider. Browser contracts cover
  object/callback-cleanup refs, native id/title/data/aria/class/style, pointer/click
  events, asChild composition, no default focus/Tab stop, semantic/decorative roles,
  orientation, default thickness/full width, parent/own heights, empty auto-height
  parent limitation, nested/attribute/live themes, customization and light/dark
  1440/390/320px layouts. Passing fixtures are removed; failures retained. Set
  `YADS_KEEP_CONSUMER=1` to retain passing evidence.
- `test:separator:storybook`: all eight stories in both themes, waits for finished
  play assertions, verifies semantic roles/orientation, measured ref and skipped
  Tab order, composition/nested themes, fixed Dark reference and 1440/390/320px.
- Input/Field smoke pass without changes to their primitives. All five release
  tests pass. ESLint and `next typegen && tsc --noEmit` pass; dedicated LSP
  extension access was unavailable. Editor write diagnostics reported clean.

Browser suites run serially. Servers bind kernel-allocated loopback ports,
print artifact URLs and close only their own servers/browsers in finally blocks.
No listener is reused or killed. Screenshots:
`/tmp/yads-separator-{Light,Dark}-{width}.png`,
`/tmp/yads-separator-consumer-{light,dark}-{width}.png`, and
`/tmp/yads-separator-storybook-{story}-{theme}-{width}.png`.
Desktop dark/mobile light documentation, mobile light standalone consumer and
mobile dark composition Storybook captures were visually inspected as well as
measured; the shared docs shell and square line remain intact without overflow.

Initial fresh-consumer runs exposed test-fixture issues: an inline callback ref
cleaned up on every render, and an auto-height flex row with text resolved a
nonzero percentage line height in Chrome. The fixture now uses a stable callback
and tests the collapse limitation in an empty auto-height block. No primitive
workaround was required. Subsequent complete suites pass. Storybook chunk-size
warnings and Vite ignoring `use client` in the non-RSC fixture are informational.

## Delivery boundary

The install command and source/setup links pin the build's Git HEAD. Rebuild
and rerun smoke after committing so exported pins match the candidate. The
fresh consumer verifies the current **local candidate registry payload**, not an
unpublished GitHub revision. Public GitHub-pinned delivery can only be checked
after publication; no push, master merge, PR or issue closure is part of this
work. No hosted Storybook is configured; resources link explicitly to setup.
Independent review remains the merge gate.
