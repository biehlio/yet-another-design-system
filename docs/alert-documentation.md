# Alert documentation (#60)

Alert is persistent inline feedback, not Alert Dialog. `/alert/` uses the shared
Input-standard `DocumentationPage`, `ExampleFrame`, page navigation and styles:
introduction/resources → playground → installation → layouts → destructive/long
content → native form result → customization → accessibility → API. The existing
shared docs design is retained, without a page redesign or new primitive dependencies.

## Component and delivery

- `src/components/ui/alert.tsx` exports `Alert`, `AlertTitle`, `AlertDescription`
  and their prop types. All three forward native div attributes/events, className,
  inline style and refs. Alert adds only `variant: 'default' | 'destructive'`.
- Alert defaults to `role="alert"` (implicitly assertive/atomic). Native role and
  ARIA overrides pass through, without imposing an extra aria-live. Use status
  for polite feedback or a named region for non-live context. Styling does not
  choose urgency. Initial-render announcements are not reliable; no automatic
  announcement or physical screen-reader verification is claimed.
- Title and description are optional divs, not headings or automatically connected
  labels. The consumer owns IDs, accessible names/relationships and any headings.
  A direct-child SVG receives a leading grid column; decorative SVGs in samples
  have aria-hidden and focusable=false. No icon library is required. Descriptions
  support paragraphs, lists and links; long words wrap without truncation.
- Alert has no dismiss/open state, timeout, modal, focus trap, focus movement,
  field validation or form input behavior. Inner links remain keyboard reachable.
- The registry item has exactly two files: `@ui/yads-alert.tsx` and
  `@ui/alert.module.css`. Its sole dependency is JetBrains Mono Variable 5.3.0,
  imported automatically. No Tailwind/reset/provider/site CSS, `cn`, Radix, icon
  package or other YADS primitive is needed. No existing primitive was changed.
- Scoped square/monospaced CSS defaults to light and follows the nearest explicit
  `.dark`, `.light` or `data-theme="dark|light"` boundary, including nested islands,
  root markers and live changes. Explicit data-theme wins over conflicting classes;
  dark wins when both classes occur. CSS `@scope` and `:has` support is required:
  browsers without @scope retain light defaults rather than guaranteed dark colors.
  There is no system-theme detection or JavaScript observer.

The supplied supervisor shadcn MCP investigation covered the one-file Alert item
and new-york-v4 demos: success title/description/icon, title-only icon and destructive
payment paragraphs/list. The primary behavioral reference is
<https://ui.shadcn.com/docs/components/alert>. TW4 classes were not copied into this
TW3 repository. Decorative local SVGs avoid another dependency.

## Documentation examples

The playground independently changes variant, role, content layout, decorative icon
and title text; Reset restores default/status/both/icon/“Changes saved”. These are
documentation defaults, not the primitive's role default. The current configuration
copies a complete React module with escaped user text, independent inline layout and
client boundary. All five collapsed frames copy full modules, not excerpts.

Layout examples cover both parts, title-only with icon and description-only without
icon. The destructive example explains a payment failure with paragraphs and a list,
without processing a payment. The native form uses FormData, required, Enter and
reset; its existing status region updates with a local-only result. No request is
sent. Clipboard modules use native inputs/buttons and require only Alert. The border
recipe includes its CSS and preserves scoped themes and focus styling.

Resources and the shadcn 4.23.1 install command are pinned to the build's Git HEAD.
Storybook resources link to local setup because no public hosted Storybook exists.
The fresh consumer tests the current local registry payload with real shadcn add,
not an unpublished GitHub revision. Public pinned delivery cannot be verified until
publication; no push, PR, merge or issue closure is part of this change.

## Reproduce verification

Requires Node 24, pnpm 10.30.3, Google Chrome and registry access. This worktree owns
its `pnpm install --frozen-lockfile` dependency installation; node_modules is not
symlinked. Commit the candidate before building for revision-pinned command checks.

```sh
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm build
pnpm build-storybook
pnpm test:alert
pnpm test:alert:registry
pnpm test:alert:storybook
pnpm test:input
pnpm test:field
git diff --check
git status --short
```

All listed source/build/browser gates passed. Browser suites run serially, serve only
their own artifacts on kernel-allocated loopback ports and close their own browser
and servers in finally blocks. No other listener is reused or killed.

- `test:alert`: validates schema/targets/font-only closure/source isolation, catalog
  discovery, pinned command/resources and clipboard equality, all variant/role/content
  controls, icons, escaped and long labels, complete collapsed modules/expansion,
  constraints/Enter/reset/focus-preserving form results, customization, accessible API
  table, mobile navigation/focus/Escape, desktop active sections and fresh fragments.
  Chrome light/dark layouts fit 1440/1024/768/390/320px.
- `test:alert:registry`: copies actual clipboard modules from all five frames, all
  36 variant/role/content/icon combinations and escaped/empty titles (43 modules),
  builds the registry with pinned shadcn 4.23.1 and runs real shadcn add into a fresh
  fixture. It asserts exactly two component files and the font-only dependency,
  then runs fresh TypeScript (including expected invalid-prop errors) and Vite builds.
  Browser assertions verify native props/events on all parts, all three object refs,
  root callback-ref cleanup, role/live/atomic overrides, noninteractive Tab/form
  semantics, keyboard links/focus outlines, form behavior, scoped font/colors,
  conflicting/self/nested/live class and data-theme markers, customization, long
  content and icon layouts at light/dark 1440/390/320px. No consumer Tailwind, reset,
  global tokens, font setup, provider or site styles are present. Passing scratch
  consumers are removed; failures are retained. Set `YADS_KEEP_CONSUMER=1` to keep
  passing evidence too.
- `test:alert:storybook`: ten stories in both themes with finished play assertions:
  default, destructive, layouts, status override, long content/keyboard link,
  native props/ref, nested/live themes, form result, playground and fixed Dark.
  Each is checked at 1440/390/320px.
- Existing `test:input` and `test:field` smoke suites pass unchanged.

Screenshots: `/tmp/yads-alert-{Light,Dark}-{width}.png`,
`/tmp/yads-alert-consumer-{light,dark}-{width}.png` and
`/tmp/yads-alert-storybook-{story}-{theme}-{width}.png`. Desktop dark docs and
320px light default/long-content and dark destructive story captures were visually
inspected; icons align, text wraps and lists remain visible without clipping.

LSP extension access is unavailable in this worker's tool allowlist. Actual ESLint,
`next typegen && tsc --noEmit`, builds and tool-provided source diagnostics were used.
Storybook large-bundle notices and Vite ignoring `use client` in the non-RSC fixture
are informational. An initial consumer run exposed a CSS @scope root-marker edge:
explicit `:scope.alert` matching fixes it; the self-dark regression now passes.
Browser DOM assertions do not replace assistive-technology testing. Independent
review remains the required next gate.
