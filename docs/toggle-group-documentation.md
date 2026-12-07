# Toggle Group (#75)

Toggle Group wraps Radix 1.2.2 Root/Item with scoped square monospaced styling.
It supports single string and multiple string-array values, controlled or
uncontrolled ownership, root/item disabled, orientation, explicit direction,
loop and optional roving focus, native props/events, refs and asChild. It does
not depend on the YADS Toggle component or an editor framework.

## Delivery contract

The registry installs only `yads-toggle-group.tsx`, `toggle-group.module.css`,
`@radix-ui/react-toggle-group@1.2.2` and
`@fontsource-variable/jetbrains-mono@5.3.0`. No Tailwind, reset, theme provider,
site CSS, utility or other YADS component is required. Standalone light styling,
nearest nested/live `.dark`/`.light` and data-theme boundaries, selected underline,
visible unclipped focus outlines and no-motion behavior match accepted Toggle.
Dark scopes require CSS `@scope`; older engines retain the light fallback.

The Input-standard DocumentationPage/ExampleFrame/navigation/API shell contains
an actual layer-selection playground. Single/multiple mode, availability,
orientation and direction controls change behavior; selected layers change the
preview. Reset and copied modules preserve accurate controlled state. Complete
uncontrolled/disabled/long-label and customization/asChild/ref modules include
ordinary layout CSS and require only this item. Clipboard copies full modules
while collapsed. Source, style, Storybook setup and install command pin the build
SHA; no hosted Storybook is claimed.

Radix 1.2.2 single mode is `radiogroup`/`radio` with aria-checked; multiple is
`toolbar`/button with aria-pressed. Groups and actions have stable accessible
names. Enter/Space toggles; selected single actions clear to `""`, multiple to
`[]`. Arrow/Home/End keys move focus only, skip disabled items, and optionally
wrap. Orientation restricts arrows; explicit dir controls RTL. Wrapped layouts
follow DOM order. Supply aria-orientation for vertical toolbars. No-roving mode
uses normal Tab order. Radio Group remains the conventional one-of-many form
choice; Checkbox is an independent form choice; Toggle is an ungrouped action.
Default buttons do not submit, create hidden values, validate required selection
or reset with a native form. Item value is an internal selection key.

Only Actions discovery gains Toggle Group and its purpose, “Select one or several
persistent actions together.” Other memberships, filtering/search/history and
fragment behavior are unchanged. Aspect Ratio is not part of this lane.

## Serial validation

Commit before final builds so command/resource pins identify the tested HEAD.
Use Node 24, pnpm 10.30.3 and Chrome. Never overlap commands or reuse listeners.

```sh
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm build
pnpm build-storybook
pnpm test:toggle-group
pnpm test:toggle-group:registry
pnpm test:toggle-group:storybook
pnpm test:toggle-group:focus
pnpm test:landing
pnpm test:landing:target
pnpm test:input
pnpm test:input:registry
pnpm test:input:storybook
pnpm test:radio-group
pnpm test:radio-group:registry
pnpm test:radio-group:storybook
pnpm test:toggle
pnpm test:release
pnpm release:check
```

Smoke checks the complete isolated closure, named groups, actual ARIA, selection
and clearing, disabled retention, keyboard/focus, copied modules and pinned
resources, section links/navigation/fragments/API and light/dark layouts at
1440/1024/768/390/320. Fourteen Storybook stories run in both themes with play
assertions and keyboard/loop/no-roving/axis checks. The fresh consumer copies all
three actual modules, sixteen playground configurations and both empty states;
real shadcn add installs only the declared two-file/dependency closure. Fresh tsc
includes expected errors, followed by Vite build and browser native props/events,
object/callback refs and cleanup, asChild, controlled locks/updates, preventDefault,
non-submission/FormData/reset limits, navigation matrix, loaded font, nested/live
themes, reduced motion, long labels and unclipped focus assertions.

Each test owns one server/browser, closed in finally. The consumer multiplexes
only its docs/registry/consumer roots through one listener. Evidence/logs and
inspected captures are stored in `/tmp/yads-toggle-group-evidence/`; read-only
review artifacts in `/tmp/yads-toggle-group-review/`. Active LSP extension tools
are unavailable: the installed TypeScript language service supplies source
semantic/syntactic diagnostics and definition/reference/quick-info checks, in
addition to tsc and ESLint. No claim of an extension LSP sweep is made.

## Limits

Local payload delivery does not verify an unpublished GitHub revision or hosted
deployment. Browser coverage is Chrome-only, not cross-engine or physical
assistive-technology testing. Legacy release:check targets #14 Button/Card/Switch;
Toggle Group adds its own exact-HEAD resource/install checks and all-catalog
landing destination coverage. No push, master merge, issue closure or #76 work.

## Focus investigation follow-up

The raw Radix/YADS minimal reproduction in `test:toggle-group:focus` asserts
both selection modes and both exit directions in light/dark at 1440px and 320px.
Initial Tab enters First. After clicking the already-focused First item,
Shift+Tab to Before then Tab reentry lands on Root. YADS gives keyboard-focused
Root a theme-aware 2px outline, overriding Radix's inline outline suppression.
The reproduction asserts its color, width, offset and unclipped bounds, captures
Root focus, then asserts and captures visible item focus after Tab recovery.
ArrowRight does not move focus from Root. One additional Tab reaches First, and
Enter activates it. Forward Tab to After then Shift+Tab reentry reaches First
normally. This recoverable upstream Radix 1.2.2 boundary remains disclosed in
Accessibility, not silently treated as normal roving-focus behavior. The wrapper
does not change the upstream API or focus sequence.

The legacy Toggle focus failure was a separate test synchronization issue:
menu hidden preceded Radix's deferred trigger-focus restoration. Diagnostic
traces captured focus returning to Label after the test focused Italic. The
shared test helper now waits for actual trigger focus before returning, so
subsequent keyboard assertions cannot race that restoration. No retry-to-green
is used for the follow-up validation. Earlier complete gates remain attributed
to cb28079b446f2528eeb54be3d12305134430f96b; follow-up checks identify their own
commit in the external evidence log.
