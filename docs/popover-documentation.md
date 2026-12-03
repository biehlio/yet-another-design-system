# Popover delivery (#57)

Popover is an independently installable Radix Popover 1.3.1 wrapper. It exports
`Popover`, `PopoverTrigger`, `PopoverContent` and `PopoverProps`. Root supports
controlled/uncontrolled state and modal/nonmodal behavior. Trigger and Content
forward native/Radix props, refs and asChild. Content always portals to body;
there are no separate Anchor, Close, Portal or title/description exports.

The registry closure is exactly `yads-popover.tsx`, `popover.module.css`,
`@radix-ui/react-popover@1.3.1` and automatic
`@fontsource-variable/jetbrains-mono@5.3.0`. No other primitive, utility helper,
Tailwind/reset/site CSS, global variables or theme provider is required.
Square monospaced surfaces wrap, scroll tall content and respect available
collision space, viewport width, reduced motion and forced colors.

## Documentation and reference

The page follows `docs/input-documentation.md` and actual Input implementation:
shared DocumentationPage/ExampleFrame/PageNavigation, introduction/resources,
interactive side/modal playground, pinned installation, controlled local form,
complete CSS customization recipe, accessibility and keyboard-scrollable API.
Every collapsed frame copies a complete client React module with its own layout
styles; Button/Input/Field are separately installed compositions, not Popover
closure. The native-trigger customization module needs only Popover. Reset
closes/remounts the dimensions panel and restores bottom/nonmodal/initial values.
Controlled edits persist even on Cancel; no network/save/rollback is implied.

Reference: https://ui.shadcn.com/docs/components/popover . Supervisor-provided
shadcn MCP evidence covered the registry metadata and new-york-v4 demo's
Trigger asChild/Button, heading/description and labeled width/height inputs.
Official registry source was also fetched from
https://ui.shadcn.com/r/styles/new-york-v4/popover.json . These are behavioral
references, not copied TW4 classes. Latest official source has additional
exports; this issue intentionally delivers only the three approved parts.
Tooltip/Select informed live nearest-theme observation and isolated consumers.
No parallel Alert Dialog/Progress work is included.

## Theme integration

Popover observes the trigger's ancestor class/data-theme changes, resolving
nearest explicit theme with data-theme taking precedence on the same node.
The surface carries that theme through the portal, including light islands.

A narrowly approved integration fix changes only Input, Field and Button's
scoped CSS: native `@scope` dark rules stop at explicit light boundaries and
restart at nested dark boundaries. Normal `.dark` behavior and all APIs remain;
no dependencies/files are added to their standalone registries. This also
supports data-theme precedence/live changes in normal (nonportal) controls.
Modern browsers supporting CSS `@scope` are required for composed control theme
scoping; Chrome was exercised, not Firefox/WebKit. Popover's own surface theme
uses explicit attributes and does not rely on `@scope`.

## Reproduce

Requires Node 24, pnpm 10.30.3, Chrome and registry network access. This worktree
installed its own node_modules; no symlink or sibling dependency tree was used.

```sh
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm build
pnpm build-storybook
pnpm test:popover
pnpm test:popover:registry
pnpm test:popover:storybook
pnpm test:input
pnpm test:tooltip
pnpm test:field
pnpm test:input:registry
pnpm test:field:registry
pnpm test:input:storybook
pnpm test:tooltip:storybook
pnpm test:field:storybook
```

Button's older smoke/page/registry scripts require a built documentation URL as
an argument. Serve `out` with `serveInputArtifact` from
`tests/helpers/input-static-server.mjs`, run each serially as
`node tests/button-{docs-smoke,page-smoke,registry-consumer}.mjs <url>`, and close
that server in finally. These three regression gates also pass, including
Button's fresh Vite and Next/RSC production builds. New Popover tests use only
kernel-allocated loopback ports and clean up their own browser/server lifecycles;
no listener is reused or unrelated process killed. Browser suites run serially.

- **test:popover**: schema/source/dependency isolation, catalog/router discovery,
  exact HEAD-pinned resources/command clipboard, complete collapsed sources,
  interactive Enter/Space/Tab/editing, Escape/focus return, outside dismissal,
  modal Tab loop, controlled form/Enter/Done/Cancel, four preferred sides,
  touch activation, active navigation/fragments/mobile disclosure/Escape/focus,
  API region, reduced-motion/no-preference, light/dark
  1440/1024/768/390/320 layouts and surface/field colors.
- **test:popover:registry**: actual clipboard modules from all three frames and
  all eight side/modal combinations, real shadcn 4.23.1 build/add into an empty
  consumer, exact two-file/Radix/font closure before companion installation,
  no Tailwind/reset/site styles/theme tokens, fresh tsc/Vite production builds;
  object/child/content/callback-cleanup refs, native props/events, asChild on
  both parts, autofocus overrides, controlled/defaultOpen, nonmodal Tab loop
  and outside focus/pointer destination, modal focus loop/background hiding/
  blocked outside activation, preventDefault dismissal, disabled Tab, normal
  and portal html.dark/light island/nested dark/data-theme/live themes,
  custom border, fixed-edge collision flip, tall-content keyboard scrolling,
  forceMount hidden by consumer, reduced-motion and 1440/390/320 in both themes.
  Passing scratch consumers are removed unless `YADS_KEEP_CONSUMER=1`; failures
  are retained for diagnosis.
- **test:popover:storybook**: all nine stories in both toolbar themes, finished
  play assertions (keyboard editing/ref, controlled form, modal focus loop,
  live light islands), fixed Dark reference, collision flip and screenshots at
  1440/390/320. Existing Input/Tooltip/Field stories also pass.

Screenshots: `/tmp/yads-popover-{Light,Dark}-{width}.png`,
`/tmp/yads-popover-consumer-{light,dark}-{width}.png`,
`/tmp/yads-popover-storybook-{story}-{theme}-{width}.png`. Open desktop dark and
320px light viewport captures were visually inspected at
`/tmp/yads-popover-review-{dark-1440,light-320}.png`; shared docs design is retained.

## Findings and limits

Initial test failures were test assumptions, not behavior workarounds:
Radix schedules close autofocus after unmount, so assertions now await the
exact activeElement; modal background is intentionally absent from accessible
role queries, so the contract captures CSS locators for hidden elements.
The outside document listener is also deferred until after layer registration;
tests cross a frame/task boundary before an immediate coordinate click rather
than using fixed sleeps. Initial autofocus skips links, falling back to the surface; keyboard Tab then
reaches the link. Radix loops Tab even in nonmodal content, but permits outside
focus and dismissal without stealing that destination. Force-mounted closed
content retains Radix layer effects; its dedicated fixture mounts only at the
end and hides it. The docs accurately describe these limits. An initial
Storybook typecheck caught unsupported Testing Library `exact` options; they
were removed (string role names are already exact). All final gates pass.

LSP extension access and direct worker MCP tools were unavailable. Actual
ESLint and `next typegen && tsc --noEmit` supply diagnostics; supplied parent MCP
reference evidence fulfills the reference investigation. Storybook chunk-size
warnings and Vite ignoring client boundaries in the non-RSC fixture are
informational. No hosted Storybook is configured. The consumer verifies the
local current registry payload, not unpublished GitHub delivery. Pinned public
install/source URLs can only be fetched after publication; no push, PR, issue
closure or master merge is part of this change. Independent fresh review is
still required before integration.
