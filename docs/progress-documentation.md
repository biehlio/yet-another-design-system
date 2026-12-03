# Progress documentation

Progress is tracked in [#59](https://github.com/biehlio/yet-another-design-system/issues/59),
implemented on `feat/progress` from master `b4b0a19`. Independent review remains
required; this delivery does not push, merge, open a PR or close the issue.

## Component and registry

- `src/components/ui/progress.tsx` composes Radix Progress 1.2.1 Root and Indicator.
  `ProgressProps` preserves Root/native div props, events, className, style and
  the HTMLDivElement ref, excluding children/asChild because the wrapper owns
  its root and indicator. Callback refs, including React 19 cleanup, work.
- `value` is application-owned; null/undefined means unknown work. Zero is known
  empty progress; equality with max means complete. Custom max and getValueLabel
  support units other than percentages. There is no timer, network operation,
  keyboard editing, disabled/readOnly, form serialization or live-region promise.
- Fill validation mirrors the pinned Radix predicates: positive non-NaN max or
  fallback 100; numeric non-NaN value in [0, resolved max] or fallback null.
  Invalid values are not clamped. Passing raw props to Radix preserves its own
  diagnostics and semantics. Positive Infinity is technically accepted upstream;
  finite ranges are recommended and the API docs disclose that limitation.
- Root and indicator agree on data-state/data-value/data-max. Determinate ARIA
  includes min/max/current and value text; indeterminate omits current/value text.
  Names and descriptions come from the consumer and remain outside the bar.
- The independent registry installs exactly `@ui/yads-progress.tsx` and
  `@ui/progress.module.css`, with `@radix-ui/react-progress@1.2.1` and
  `@fontsource-variable/jetbrains-mono@5.3.0`. Font CSS loads automatically.
  No cn, Tailwind, reset, site CSS/tokens, companion primitive or provider is needed.
- Scoped square styles default to light and use a containing `.dark` for dark
  colors. Reduced motion removes fill transitions and keeps the indeterminate
  segment stationary and visible. Class/style customization remains available.

## Documentation/reference investigation

The page reuses DocumentationPage, PageNavigation, ExampleFrame, PlaygroundChoice
and the shared Input documentation styling; no page redesign or new shell.
Sections: introduction/resources → value/max playground → pinned installation →
zero/partial/complete with custom units → unknown amount → CSS customization →
accessibility → accurate API and limitations. Reset restores 40/100; advance
adds a tenth of max locally. No upload, request or task is running in examples.

All four collapsed frames copy full React modules using the installed
`@/components/ui/yads-progress`. Layout and recipe CSS are included, not consumer
Tailwind classes. Samples use native external spans and need no other YADS item.
The interactive playground module owns its value state and a native button;
site-only documentation controls use existing YADS controls.

Input's actual docs and tests were the baseline; Slider and the latest scoped
consumer/story helpers supplied repository patterns. The frontend skill was
read; this component delivery preserves the approved shared design rather than
applying a landing-page redesign. Supervisor-supplied shadcn MCP evidence
inspected registry:ui metadata (one source file, cn and radix-ui summary); that
summary was not treated as a dependency audit. The official source was also
fetched from:

- https://ui.shadcn.com/docs/components/progress
- https://raw.githubusercontent.com/shadcn-ui/ui/main/apps/v4/registry/new-york-v4/ui/progress.tsx

The supplied new-york-v4 demo sets React state from 13 to 66 after 500 ms.
This is a behavioral reference, not evidence of real upload/network progress.
YADS does not copy TW4/rounded classes or the source's value-only transform:
its fill actually respects custom max, null and Radix invalid-value semantics.

## Reproduce verification

Requires Node 24, pnpm 10.30.3, Google Chrome and npm registry access. This
worktree installed its own dependencies, never a node_modules symlink.

```sh
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm build
pnpm build-storybook
pnpm test:progress
pnpm test:progress:registry
pnpm test:progress:storybook
pnpm test:input
pnpm test:slider
```

All commands passed. New suites run serially against their own built artifacts
on kernel-allocated loopback port 0, with browser/server cleanup in finally.
No foreign listener is reused or killed.

- `test:progress`: schema/dependencies/targets/tracked and nonignored sources,
  source isolation, catalog discovery, HEAD-pinned command and clipboard equality,
  source/setup/reference resources, section anchors, complete source copy and
  expansion, every value/max playground configuration, advance/reset, actual
  zero/custom-max/complete/indeterminate ARIA and fill, value text/descriptions,
  customization, keyboard-scrollable API table, mobile navigation/focus/Escape,
  desktop active tracking and fresh fragments, motion preference changes and
  light/dark 1440/1024/768/390/320px overflow checks.
- `test:progress:registry`: copies **actual clipboard modules** from every frame
  plus all eight value/max configurations. Runs local shadcn 4.23.1 build and
  **real fresh shadcn add**, checks exact two-file/dependency/font closure, then
  fresh TypeScript (including expected rejected APIs) and Vite production builds
  without Tailwind/reset/site CSS/provider. Browser checks native attrs, style,
  class, object/callback/cleanup refs, pointer/click events, Tab exclusion, no form
  input, fractions/zero/completion/null/omitted/negative/above-max/NaN/Infinity and
  invalid max fallbacks, custom value text, copied state transitions, standalone
  font and scoped themes/customization/motion, 1440/390/320px layouts. Expected
  Radix invalid-prop console diagnostics are identified; other console/page errors
  fail. Successful scratch consumers are removed; `YADS_KEEP_CONSUMER=1` retains
  them. Failed scratch consumers are retained for debugging.
- `test:progress:storybook`: eight stories in both themes (determinate, zero,
  complete, indeterminate, custom max, props/ref, playground and fixed Dark).
  Finished play assertions, value/fill/ARIA semantics, noninteractive behavior,
  ref/prop forwarding, scoped theme, reduced motion and 1440/390/320px layouts.
- Existing Input and Slider smoke suites pass unchanged.

Initial test failures were fixture-only: a description selector picked the
frame's status paragraph, an unstable inline callback ref cleaned up on every
rerender, a null/custom-max assertion omitted its max argument, and the fresh
consumer's favicon needed a 204 route. Each was corrected and the full new suite
rerun. No component semantic workaround was required.

## Visual evidence and limitations

Screenshots: `/tmp/yads-progress-{Light,Dark}-{width}.png`,
`/tmp/yads-progress-playground-{Light,Dark}-{1440,320}.png`,
`/tmp/yads-progress-consumer-{light,dark}-{1440,390,320}.png`, and
`/tmp/yads-progress-storybook-{story}-{theme}-{width}.png`.
The dark desktop and light 320px playground screenshots were visually inspected:
readable shared shell, square geometry, clear labels/value text and controls,
with no overlap or page overflow. Browser assertions cover both themes and motion.

LSP/MCP extension tools are not exposed to this worker. Automatic editing source
checks plus actual zero-warning ESLint and next typegen/tsc substitute for LSP;
no active LSP result is claimed. Vite's ignored use-client directives in a non-RSC
consumer and Storybook's bundle-size warnings are informational. No physical
assistive-technology/device testing or live-announcement guarantee is claimed.

Installation/source/setup links are pinned to build HEAD. The fresh consumer
verifies the candidate local registry, not unpublished GitHub content. Rebuild
after committing before testing command equality. Public revision-pinned delivery
and hosted source URLs cannot be verified until publication, which is outside
this task. Shared-file changes are additive registry/scripts/dependency/lockfile,
catalog, catch-all route and install union/notice exclusion. No parallel Popover
or Alert Dialog dependency is introduced.
