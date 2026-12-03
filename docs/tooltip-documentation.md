# Tooltip documentation (#56)

Tooltip is a supplemental, noninteractive Radix description, not a popover or
accessible-name replacement. `/tooltip/` follows the Input documentation baseline:
shared `DocumentationPage` / `PageNavigation` shell, introduction/resources →
meaningful side/hover-delay playground → revision-pinned installation → controlled
state → related-trigger timing → complete CSS customization → accessibility → API.
No shared documentation layout or theme redesign is included.

## Implementation and delivery

- `src/components/ui/tooltip.tsx` exports `Tooltip`, `TooltipTrigger`,
  `TooltipContent`, `TooltipProvider`, `TooltipProps` and `TooltipProviderProps`.
  Radix Tooltip 1.4.1 owns hover/focus, controlled/uncontrolled state, delay,
  dismissal, pointer transit, descriptions and collision positioning. Each root
  gets a local provider automatically unless an explicit YADS TooltipProvider
  shares timing. There is no global setup requirement.
- Trigger forwards native props/events/ref and supports `asChild` with the existing
  Button, including both child and outer refs and React callback-ref cleanup.
  Content forwards its surface ref/props, supports a noninteractive `asChild`, and
  always portals to the body. `forceMount` also reaches the portal; consumers using
  it must manage closed visibility themselves.
- Nearest explicit trigger/ancestor `data-theme="light|dark"`, `.light` or `.dark`
  wins. An observer follows live class/data-theme changes; explicit light islands
  override outer dark scopes. No theme ancestor means light.
- Registry closure is exactly `@ui/yads-tooltip.tsx`, `@ui/tooltip.module.css`,
  `@radix-ui/react-tooltip@1.4.1` and
  `@fontsource-variable/jetbrains-mono@5.3.0`. The scoped square, monospaced CSS
  imports the font automatically. No consumer Tailwind, reset, global variables,
  other YADS primitive or theme provider is needed. The content width respects
  both the viewport and Radix's available width, including left/right placements
  that cannot fit a full-width description. Reduced motion disables its fade.
- All four collapsed frames copy complete installed-path client modules. The
  copied examples include their own inline layout/recipe CSS, need no Tailwind,
  and explicitly import the separately installed Button. Playground reset restores
  top / 700 ms; focus is always immediate. Demo actions do not perform work.
- Documentation explicitly keeps essential instructions visible, requires an
  independent trigger name and forbids interactive tooltip content. Touch does not
  supply hover; native disabled triggers cannot receive focus and hover varies by
  browser. Persistent nearby explanations are recommended instead of wrappers.

Input's actual page, examples, API, smoke/consumer/Storybook tests and
`docs/input-documentation.md` were read as the baseline. Select's scoped portal
implementation and fresh-consumer tests supplied the nearest-theme/live-change/
light-island reference. Supervisor shadcn MCP evidence was a **summary**, not a
full audit: registry:ui Tooltip is one cn/Radix file; the new-york-v4 demo composes
Tooltip → TooltipTrigger asChild → outline Button and TooltipContent with text.
That composition and official behavioral guidance at
<https://ui.shadcn.com/docs/components/tooltip> informed the implementation; no
TW4 classes or copied upstream CSS are used. The installed Radix source/types
were inspected for the actual supported API and description behavior.

## Reproduce verification

Requires Node 24, pnpm 10.30.3, Google Chrome and npm registry access. Install this
worktree's own dependencies; never symlink another checkout's node_modules.

```sh
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm build
pnpm build-storybook
pnpm test:tooltip
pnpm test:tooltip:registry
pnpm test:tooltip:storybook
```

All test servers bind `127.0.0.1` on kernel-allocated ports, print artifact URLs,
and close their own servers/browser in `finally`. They never reuse or kill an
existing listener. Successful consumers are removed; failed consumers are retained
with a printed path. Set `YADS_KEEP_CONSUMER=1` to retain passing consumers too.

- `test:tooltip`: validates registry schema, tracked/nonignored files, exact
  dependency/file targets and source/CSS isolation; navigation discovery,
  command/clipboard equality and resource links; all collapsed source frames;
  delayed hover, immediate keyboard focus, accessible description association
  without renaming, pointer transit, Escape/focus retention, blur/click dismissal;
  configurable delays, all preferred sides, controlled dismissal and local shared
  skip-delay. Exercises touch-tap limitation, normal/reduced motion, API keyboard
  access, mobile navigation focus/Escape, desktop active links/fresh fragments,
  and light/dark 1440/1024/768/390/320px layouts and tooltip bounds.
- `test:tooltip:registry`: copies **actual clipboard modules** from all four
  frames plus all 12 side/delay combinations. Runs local `shadcn@4.23.1 build`,
  real fresh `shadcn add`, exact two-file/dependency audit, then installs Button
  separately for composition. Runs fresh TypeScript and Vite production builds
  with **no Tailwind, reset, site CSS or global theme provider**. Browser checks
  copied module behavior, uncontrolled defaultOpen, controlled state/provider
  timing, native attributes/events, trigger/child/content refs and callback-ref
  cleanup, content asChild/alternative accessible description, actual body portal,
  disabled Tab skipping, hover/keyboard/dismissal/transit, nearest scoped themes,
  live class/data-theme changes, light islands, custom CSS, reduced motion and
  top-edge collision flips/long-token wrapping at light/dark 1440/390/320px.
- `test:tooltip:storybook`: nine stories in both themes; waits for actual finished
  play assertions for hover/description/Escape, keyboard/ref focus, controlled
  state and live scoped themes/light islands. Also checks shared timing,
  defaultOpen, fixed Dark, playground and collision references, reduced motion
  and 1440/390/320px layouts/bounds.

Screenshots are `/tmp/yads-tooltip-{Light,Dark}-{width}.png`,
`/tmp/yads-tooltip-consumer-{light,dark}-{width}.png` and
`/tmp/yads-tooltip-storybook-{story}-{theme}-{width}.png`. Desktop dark and
320px light headers/examples and the standalone 320px dark collision capture were
visually inspected; the shared documentation shell was preserved.

## Findings and limitations

An early narrow-screen browser assertion exposed left/right overflow when content
was constrained only to viewport width. The component and copied customization
now also constrain width to `--radix-tooltip-content-available-width`; the full
light/dark 320px tests pass. Harness corrections respect Radix's 300ms skip-delay
window, real multi-step pointer travel, another trigger opening on Tab, and scroll
dismissal before focusing a scrolled-to example. These are not behavior overrides.

LSP extension/MCP tools are not exposed in this worker; supervisor MCP evidence
above and actual ESLint / `next typegen && tsc --noEmit` provide the available
source checks. Verification uses installed Google Chrome, not a browser/device
matrix or manual assistive-technology session. Storybook/Vite `use client` and
bundle-size warnings are informational. No hosted Storybook is configured.

Install/resource links use the build's Git HEAD. Local registry tests verify the
current candidate payload, **not an unpublished GitHub revision**. Commit, rebuild
and rerun the page check before handoff; public GitHub-pinned delivery can only be
checked after publication. No push, master merge, PR or issue closure is included.
