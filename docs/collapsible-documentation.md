# Collapsible documentation (#73)

Collapsible is one independent Radix disclosure, distinct from grouped Accordion.
It exports `Collapsible`, `CollapsibleTrigger`, `CollapsibleContent` and matching
Radix-derived prop types. Default refs target div/button/div; all parts forward
native props/events and support Radix `asChild`. A composed trigger must still be
a native button forwarding props/ref (the playground uses separately installed
YADS Button). The primitive adds no heading, group navigation or nested engine.

## Install and documentation contract

The two-file registry item installs `@ui/yads-collapsible.tsx`, its CSS module,
Radix Collapsible 1.2.1 and JetBrains Mono 5.3.0. It needs no Tailwind, reset,
provider, global variables, utilities, site CSS or other primitive. Light is the
standalone default; nearest `.dark`/`.light` and `data-theme="dark"`/`"light"`
boundaries select nested/live themes. Explicit light data attributes win over a
conflicting dark class. CSS `@scope` is required for scoped dark themes; browsers
without support retain the light fallback. No motion is added in either motion
preference. Content links inherit legible foreground colors without a reset.

The Input-standard `DocumentationPage`, shared CSS, `PageNavigation`,
`ExampleFrame` and `PlaygroundChoice` are reused without redesign. Sections cover
resources → controlled repository playground → pinned installation → uncontrolled
disclosure → default versus retained drafts → complete CSS customization and
explicit ref focus → accessibility → API/native attributes/mounting. Every Copy
sample copies a full client React module while collapsed. All examples include
ordinary layout CSS. Only the playground imports Button, installed separately.

Radix 1.2.1 sets `aria-expanded` at all times and `aria-controls` **only while
expanded**. Default Content retains a hidden wrapper but unmounts children on
close; `forceMount` retains children/local state. Scoped closed-state CSS hides
force-mounted content from layout, accessibility and keyboard focus. Retained
native fields still participate in forms/effects; hiding is not disabling.
Disabled roots do not clear expansion or disable controls in expanded content.
Enter/Space activate a native trigger; Tab follows normal document order.
Opening does not transfer focus. Content has no generated region role/name.

Reference: supervisor's shadcn MCP summary described a one-file `registry:ui`
item with the `radix-ui` umbrella dependency, not a full dependency audit. The
new-york-v4 demo uses controlled open/onOpenChange, Trigger asChild Button with
an accessible toggle name and a repository list. The primary
https://ui.shadcn.com/docs/components/collapsible semantics were inspected; TW4
styling and newer alternative engines were not copied. The implementation uses
the existing repository's dedicated Radix package pattern. No MCP or standalone
LSP tool was available in this worker; actual ESLint, Next typegen and TypeScript
checks supply diagnostics.

Homepage metadata adds the purpose “Reveal or hide a single section of content.”
and exact Tabs & accordions membership with Accordion and Tabs. All inventory
counts derive from catalog where appropriate; exact memberships and search
intersections remain asserted. Search/history/fragment logic is unchanged.

## Reproduce validation

Use Node 24, pnpm 10.30.3 and Google Chrome. This worktree owns its installation;
never symlink another checkout's node_modules. Commit a candidate before rebuilding
so command pins and resource URLs identify the tested HEAD.

```sh
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm build
pnpm build-storybook
pnpm test:collapsible
pnpm test:collapsible:registry
pnpm test:collapsible:storybook
pnpm test:landing
pnpm test:landing:target
pnpm test:input
pnpm test:input:registry
pnpm test:input:storybook
pnpm test:accordion
pnpm test:accordion:registry
pnpm test:accordion:storybook
pnpm test:release
pnpm release:check
```

- Component smoke verifies two-file closure/isolation, catalog/route discovery,
  exact command/resource pins and clipboard equality, controlled/uncontrolled
  state, disabled retention, Enter/Space, open associations, hidden focus
  exclusion, default child unmounting/forceMount retention, source expansion,
  complete copied modules, customization, API table focus, desktop/mobile shared
  navigation, active links/fresh fragments and both themes at 1440/1024/768/390/320.
- Fresh consumer copies all four actual clipboard modules and all eight
  open/disabled/mounting configurations. Real pinned shadcn CLI installs the
  locally built current registry payload into a new scratch project. Collapsible's
  isolated two-file/dependency closure is checked **before** separately installing
  Button for examples. Fresh tsc (including expected type errors) and Vite build
  run without Tailwind, reset, provider or site CSS. Browser assertions cover all
  copied configurations, native attributes/events/preventDefault, object and
  callback-cleanup refs, asChild Button/Root/Content, controlled external closure,
  hidden focus order, mount state, retained field FormData, nearest nested/live
  class/data themes, actual font loading, legible links, focus/reduced motion and
  1440/390/320 layouts. Passing scratch consumers are removed unless
  `YADS_KEEP_CONSUMER=1`; failed fixtures are retained for diagnosis.
- Storybook tests all nine stories in both themes and await finished play
  assertions. Stories cover uncontrolled/initially open, disabled, controlled
  Button/ref composition, mounting/draft retention, explicit focus, long and
  unbroken content, playground and a fixed Dark reference. Layouts cover
  1440/390/320, including reduced motion.

Tests serve only owned artifacts on kernel-allocated loopback ports (`port: 0`)
and close servers/browsers in finally blocks. They never reuse or kill another
listener. Exact-head commands, exit codes, hashes and inspected captures belong
outside the repository at `/tmp/yads-navigation-disclosure-evidence/collapsible`.
Default test captures are `/tmp/yads-collapsible-{Light,Dark}-{width}.png`,
`/tmp/yads-collapsible-consumer-{light,dark}-{width}.png` and
`/tmp/yads-collapsible-storybook-{story}-{theme}-{width}.png`; final evidence is
copied into that exact-head directory. Landing evidence can use
`YADS_HOMEPAGE_EVIDENCE` to select its external directory.

## Limits

Local tests verify the current registry payload, not unpublished GitHub-pinned
delivery or deployment. No hosted Storybook is configured; setup/source links
are intentionally pinned to HEAD. Browser semantics are not physical assistive
technology verification, and Chrome checks do not establish cross-engine
`@scope` support. Storybook bundle-size and Vite non-RSC `use client` warnings are
informational. The legacy release check deliberately targets #14's Button/Card/
Switch launch items; Collapsible is independently checked by its own tests and
all-catalog landing destination/pin coverage. No push, master merge, PR or issue
closure is part of this implementation.
