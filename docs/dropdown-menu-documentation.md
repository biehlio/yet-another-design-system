# Dropdown Menu documentation and verification

Issue #31 promotes the existing Dropdown Menu API to an independent registry
item. The site theme menu remains its existing consumer; this feature does not
change the Button, Card or Switch primitives. shadcn MCP metadata and its checkbox
example were inspected by the supervisor: they informed composition (Root, Trigger, Content, Label, Separator,
controlled CheckboxItem), not a replacement of the existing individual Radix API.

## Reader and install contracts

`/dropdown-menu/` follows Button’s reader layout: introduction/resources → live
actions and export example → revision-pinned installation → controlled editor
preferences → palette/portal customization → accessibility → API table. It reuses
ExampleFrame and the shared `docs/DocumentationPage` shell and
`documentation-page.module.css`. Its static section list uses the shared
`PageNavigation`, not a Dropdown-specific navigation implementation. Section
navigation tracks reading position, with a desktop rail and native mobile
disclosure, Escape/destination focus, heading fragments and post-font fragment
alignment. The outer `dropdown-menu` section and existing `dropdown-title` heading
ID remain stable; its title link supplies `dropdown-menu-title` for the shell’s
automatic accessible label. Existing section fragments and their order are
unchanged.

Every Copy source includes a complete client React module importing
`@/components/ui/yads-dropdown-menu`, plus inline trigger/preview styling; no
Tailwind, Button or other YADS primitive is required. Rename/Duplicate/Export
update visible results; checkbox and radio choices change a real editor preview.
The customization example is explicitly a style recipe, not an action simulation.

The registry installs only `yads-dropdown-menu.tsx` and
`dropdown-menu.module.css`, declaring Radix Dropdown Menu, Radix Slot,
lucide-react and the JetBrains Mono font dependency. The implementation has no site `cn`, theme
provider or global theme-variable imports. All 15 existing exports are retained,
including native/Radix prop and ref forwarding and automatic Content portals.
Trigger is deliberately unstyled and supports existing `asChild` composition.
SubTrigger, CheckboxItem and RadioItem mark the caller element with Radix
Slottable so their sibling chevron/indicator is placed inside that element rather
than becoming a second Slot target. Direct inspection confirmed installed
`@radix-ui/react-slot@1.5.0` recognizes the Slottable marker and composes the
caller element's props and ref.

A local React context carries the trigger element to content surfaces. Each
surface resolves the nearest explicit `data-theme="light|dark"`, `.light` or
`.dark` ancestor; a closer light scope wins over a dark document. Without an
explicit theme, system preference applies. Scoped body/submenu portals retain
that theme, including live class/data-theme changes while open. Mutation observers
and media listeners are removed on cleanup. Set custom `--yads-menu-*` variables
on Content and SubContent themselves, since arbitrary trigger CSS variables do
not inherit across body portals. Menu styles are square, monospaced, bounded by
viewport/available height, scrollable, and include disabled/highlighted states.

Radix supplies roving focus, typeahead, disabled-item skipping, submenu navigation,
checkbox/radio semantics and Escape focus restoration. Its current API prevents
Tab while the menu is open: use arrows, Escape, then Tab to continue on the page.
The checkbox example intentionally prevents selection’s default dismissal; its
background status/preview is temporarily aria-hidden by Radix’s modal menu until
closed. Tests therefore inspect the retained status with `includeHidden` while
also asserting checked state and visible preview changes. Shortcut is display
only and does not implement a hotkey.

## Reproduce

Requires Node 24, pnpm 10.30.3, Chrome and npm registry access for fresh consumer
installation. This worktree owns its node_modules (no root symlink). Run browser
commands sequentially; coordinate a single browser slot if other worktrees are
validating. Use owned ephemeral loopback listeners, not another checkout’s server:

```sh
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm build
pnpm build-storybook
python3 -m http.server 0 --bind 127.0.0.1 --directory out
# Separate terminal; use the actual printed URL:
pnpm test:dropdown-menu <showcase-url>
pnpm test:dropdown-menu:registry <showcase-url>
# Serve Storybook on another owned ephemeral port:
python3 -m http.server 0 --bind 127.0.0.1 --directory storybook-static
pnpm test:dropdown-menu:storybook <storybook-url>
pnpm test:smoke <showcase-url> <storybook-url>
# For React's development-only hydration diagnostics, stop static/build activity:
pnpm exec next dev --hostname 127.0.0.1 --port 0
pnpm test:theme <printed-dev-url>
```

Stop only your own servers after verification. No changed-source LSP tool is
exposed to the worker; changed-source edit diagnostics plus full tsc/eslint were
used. A direct `pnpm exec prettier` is not available; own new sources were formatted
using the already installed transitive Prettier executable, without lock changes.

### Automated boundaries

- `test:dropdown-menu`: catalog/direct route, pinned command and clipboard,
  complete collapsed source/expansion, meaningful actions/preferences, per-key
  asynchronous focus transitions, Home/End/typeahead/disabled/submenu/Escape,
  existing theme-menu pointer/keyboard regression, resources, active section
  tracking and mobile disclosure/focus/Escape. Light/dark at 1440/768/390/320px,
  no horizontal page overflow, square monospaced body/submenu portal styles.
- `test:dropdown-menu:registry`: builds the current local registry with pinned
  shadcn, serves it on an owned ephemeral port, runs real `shadcn add` in a fresh
  Vite consumer, verifies installed dependencies/targets and TypeScript/Vite
  builds, and compiles all three actual clipboard modules. Runs the same keyboard
  and meaningful-selection assertions with **no Tailwind/site CSS**. Opposite
  document/canvas themes verify nearest-scope isolation, nested portals, live
  data-theme changes, system fallback, custom palette and Tab behavior. Additional
  installed-consumer cases cover SubTrigger/CheckboxItem/RadioItem `asChild`:
  caller DOM element and props, wrapper/child ref identity, keyboard checkbox and
  radio state, indicators, submenu entry/return/selection and focus restoration.
  Consumer scratch space is retained on failure; set `YADS_KEEP_CONSUMER=1` to
  retain a pass.
- `test:dropdown-menu:storybook`: all six stories in light/dark, waits for play
  completion (not just visible markup), then checks portaled menu/submenu styles
  at desktop/mobile widths. Keyboard/Selection/ScopedPortal stories have their
  own play assertions.
- Existing `test:smoke`: all catalog routes, existing theme menu and primary Button
  story. Existing `test:theme`: saved light/dark/system initialization and theme
  switching; use a dev server to surface hydration warnings.

Screenshots: `/tmp/yads-dropdown-menu-{light,dark}-{1440,768,390,320}.png`,
`/tmp/yads-dropdown-menu-consumer-{light,dark}-{1280,390,320}.png`, and
`/tmp/yads-dropdown-menu-storybook-*.png`. Build warnings about Storybook chunks
and Vite ignoring client directives in a client-only build are non-fatal.

## Historical candidate verification record

These receipts predate the merge of #37 and the shared-shell migration. They are
not validation of the merged candidate.

Executed in this worktree on base `538f431`, Node `24.10.0`, pnpm `10.30.3`:

- `pnpm install --frozen-lockfile`, `pnpm lint`, `pnpm typecheck`, `pnpm build`,
  `pnpm build-storybook` — passed; lint/typecheck rerun after final formatting.
- `pnpm test:dropdown-menu http://127.0.0.1:59213` — passed after final production
  rebuild, including the corrected Radix Tab documentation.
- `pnpm test:dropdown-menu:registry http://127.0.0.1:59213` — passed fresh CLI
  install, TypeScript/Vite build and browser checks for all copied modules.
- `pnpm test:dropdown-menu:storybook http://127.0.0.1:59214` — passed all six
  stories in both themes.
- `pnpm test:smoke http://127.0.0.1:59213 http://127.0.0.1:59214` — passed five
  catalog routes, theme selection and existing primary Button story.
- `pnpm test:theme http://127.0.0.1:59213` and
  `pnpm test:theme http://127.0.0.1:63152` — passed static and development theme
  initialization/switching, including development hydration diagnostics.

Initial test failures were investigated rather than bypassed: per-key focus now
waits for Radix’s asynchronous roving transition; status queries account for modal
aria-hidden while a checkbox keeps the menu open; submenu naming follows Radix’s
trigger `aria-labelledby`; Tab expectations now match Radix’s explicit prevention
while open and verify continuation after Escape. All three validation boundaries
were rerun successfully. Browsers ran sequentially under the supervisor’s slot;
all owned static/dev servers and browser instances were stopped afterward.
`next dev`’s generated AGENTS block was removed from the diff; root CONTEXT.md and
the lockfile were not changed.

## Independent review correction

Review of `7586dbf` identified an inherited `asChild` crash in SubTrigger,
CheckboxItem and RadioItem: each supplied siblings to a Radix Slot expecting a
single target. The correction uses Slottable to identify the caller element and
retains the sibling decoration, child/wrapper props, and composed refs. Radix Slot
is now an explicit registry dependency and fresh-install manifest assertion.
The installed-consumer fixture and focused assertions exercise all three forms
in each theme. The original candidate record above predates this fix.

Correction commit `ce2e394` passed independent source re-review (P1 cleared, no
new findings). Focused validation ran serially under an exclusive slot:

- `pnpm lint` and `pnpm typecheck` — passed before committing the correction.
- Installed Slot `1.5.0` SSR probe — passed Slottable recognition, leading/trailing
  decoration and caller prop/class composition. The consumer template also passed
  a semantic typecheck against the public local API with only its import alias
  substituted in memory.
- `pnpm build` — passed from the committed correction.
- `pnpm test:dropdown-menu:registry http://127.0.0.1:55291` — passed fresh real
  registry install, TypeScript/Vite builds, all copied examples, and all three
  `asChild` DOM/ref/props/keyboard/state/submenu regressions in both themes.
- `pnpm test:dropdown-menu http://127.0.0.1:55291` — passed page coverage and the
  existing ordinary theme-menu pointer/keyboard regression.

No runtime source changes were needed after these checks. All owned browsers,
consumer Vite and static-server processes were stopped; the slot was released.
Broad previously passing suites were not needlessly rerun for this focused fix.

These checks validate the **local candidate**, not an unpublished GitHub-pinned
revision. Install/source/setup links use the build’s Git SHA; rebuild from the
committed candidate and recheck the public command after publication. No push,
PR merge or deployment is performed by this task. Independent review remains the
supervisor’s acceptance gate.

## Shared-shell migration after #37

Merged `origin/master` at `9a63935f276095f82d9caf4d6c2552370d426c8b`
without rebasing (merge commit `4925fcfb8677099908ed0e7b7bdb65054419bee1`).
Retained #37’s Switch showcase, tests, dependency floor `^1.3.3`, shared-file
renames, helpers and scripts. The Switch smoke test retains all new playground
locators and assertions plus the theme-trigger focus-return wait before deliberate
keyboard focus moves to the form.

Dropdown Menu now uses the shared documentation wrapper and static sections;
the duplicate navigation file was removed. The primitive, scoped CSS, three
examples, slot-safe `asChild` composition, refs and portal-theme behavior are
unchanged. The page smoke test additionally checks the shared wrapper’s accessible
label and preserved heading ID.

This migration ran only cheap Git/source checks and `node --check` syntax checks.
No install, build, browser, typecheck or lint was run; merged-candidate runtime
validation and independent review remain with the supervisor’s serialized rollout.
The historical receipts above must not be treated as a post-merge pass.
