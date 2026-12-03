# Radio Group documentation

Radio Group ([#45](https://github.com/biehlio/yet-another-design-system/issues/45))
is an independently installable Radix primitive. The dedicated `/radio-group/`
page follows Input's delivery pattern: shared `DocumentationPage`, `PageNavigation`,
`ExampleFrame` and `PlaygroundChoice`, not a new page system. Catalog, route,
installation item union, registry and package changes are minimal additive seams.

## Primitive and contract

- `src/components/ui/radio-group.tsx` exports `RadioGroup`, `RadioGroupItem`,
  `RadioGroupProps` and `RadioGroupItemProps`, directly wrapping
  `@radix-ui/react-radio-group` Root/Item and forwarding their div/button refs,
  props, className, style, children and event handlers. `asChild` retains one
  compatible consumer child and the decorative indicator, without an extra Slot
  dependency. Prefer a button when composing an item so native Space remains.
- Registry installs `@ui/yads-radio-group.tsx` and `@ui/radio-group.module.css`,
  Radix `^1.5.1` and automatically imported JetBrains Mono **5.3.0**. No lucide,
  `cn`, other primitive, reset, global theme variables or Tailwind is required.
  Light is default; a containing `.dark` selects scoped dark colors. Layout is
  square/monospaced; the circular radio and local CSS dot deliberately preserve
  the recognizable single-choice affordance, distinct from checkbox checkmarks.
- Root adds no default orientation: unset uses grid layout and both arrow axes.
  Explicit vertical uses Up/Down; horizontal uses Left/Right and wrapping flex
  layout. Wrapping is visual, not two-dimensional keyboard navigation. Radix
  direction/loop behavior is preserved. Disabled items are skipped; Tab and
  Shift-Tab enter/exit the group rather than visiting every item. Space selects;
  arrows focus and select; Enter on a radio does not submit.
- Consumers supply a visible group name (`aria-labelledby`) and external
  individually associated labels (`id`/`htmlFor`). Group descriptions connect
  helper/error IDs through `aria-describedby`. The helper sample's explicit
  empty-value error is application logic, not a validation API. `aria-invalid`
  styles feedback but does not itself block submission. No readOnly, field
  wrapper or card-choice API is added.
- Native inputs supplied by Radix handle `name`, `required`, `disabled` and
  `form`. Real Chrome submission verifies a required empty group blocks the
  submit handler and form validity is false; enabled selected values alone
  enter FormData. There is one selected radio per group with unique values.
- **Reset was measured, not assumed:** installed Radix **1.5.1** restores the
  initial selection for uncontrolled, controlled-with-accepting-onValueChange,
  and explicitly external-form-associated groups. Checked DOM state and
  FormData both restore; initially empty groups become empty again. No reset
  patch is added. The supported/documented contract is ordinary uncanceled
  native form reset; applications own controlled updates and must not assume
  that canceling reset preserves synchronization. Future compatible upstream
  versions must be revalidated against this suite.

The playground copies its current controlled selection/orientation/state.
All four collapsed frames copy full modules using installed YADS imports and
client boundaries. Helper, uncontrolled form/reset and customization previews
match those modules. Companions Label and Button have an explicit revision-pinned
installation command; they are not primitive dependencies. Consumer Tailwind
utilities provide sample layout only. Customization enlarges the radio/border
without replacing its dot, focus, disabled or theme styling.

Reference investigation: supervisor inspected actual shadcn MCP new-york-v4
source and radio-group demo. The reference wraps Radix Root/Item, uses external
Label associations, a circular indicator and defaultValue. Its TW4 utilities,
combined radix-ui package and lucide icon were not copied into this TW3 repo.

## Reproduce verification

Requires Node 24, pnpm 10.30.3, Google Chrome and npm registry access. Install
this worktree's own dependencies; do not symlink another checkout's node_modules.

```sh
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm build
pnpm build-storybook
pnpm test:radio-group
pnpm test:radio-group:registry
pnpm test:radio-group:storybook
pnpm test:input
pnpm test:input:registry
pnpm test:input:storybook
```

All new suites reuse Input's static-artifact server helper: kernel-allocated
loopback ports, no listener reuse/killing, and `finally` cleanup. URLs identify
actual artifacts. Temporary fixtures use the unique `yads-radio-group-consumer-`
prefix. Passing fresh consumers are removed; failures retained. Set
`YADS_KEEP_CONSUMER=1` to retain a passing fixture.

- `test:radio-group`: manifest/schema/source isolation, catalog discovery,
  revision-pinned install command/clipboard parity/resources, all shared
  section anchors, controlled selection, orientation/disabled/invalid previews,
  individual label activation, connected helper/error text and removal,
  uncontrolled form submit/reset, complete collapsed/expanded source copying,
  keyboard-focusable API table, desktop active navigation, mobile disclosure,
  focus/Escape and fresh fragment alignment. Measures both themes at
  1440/1024/768/390/320px; no document overflow.
- `test:radio-group:registry`: builds actual local registry with shadcn **4.23.1**,
  runs real `shadcn add` in a fresh React/Vite consumer, checks exactly two
  primitive files and only expected dependencies, then TypeScript and production
  builds with **no Tailwind, site CSS or reset**. Real Chrome tests public refs,
  props/classes/styles/events, label activation, Tab/Shift-Tab entry/exit,
  disabled-item skipping, held-arrow navigation, Space, single selection,
  controlled updates, orientation-specific keys/loop, asChild composition,
  disabled exclusion, name/FormData, actual required browser validation, native
  reset for uncontrolled/controlled/empty/external groups, scoped colors/font
  and 1440/390/320px layouts. A second pass copies **actual clipboard modules**
  from every collapsed frame and each state/orientation/selection, explicitly
  installs their companion items and consumer-only Tailwind utilities (no
  preflight/site CSS), then repeats TS/production builds and sample interactions,
  reset, customization/focus and both-theme mobile/desktop layouts.
- `test:radio-group:storybook`: nine stories in both themes, completed play
  assertions, no page/console errors, fixed Dark reference, and 1440/390/320px
  layouts. Selection, disabled, invalid, horizontal, keyboard/ref, helper/error,
  native form/reset and controlled playground are covered. True browser
  Tab/Shift-Tab behavior is additionally tested in the standalone consumer;
  user-event's synthetic Shift-Tab exit was not used as a native-browser oracle.

Screenshots: `/tmp/yads-radio-group-{docs,playground}-{Light,Dark}-{width}.png`,
`/tmp/yads-radio-group-{standalone,consumer}-{light,dark}-{width}.png` and
`/tmp/yads-radio-group-storybook-{story}-{theme}-{width}.png`.

## Results and delivery boundary

Passed locally: frozen install, lint, `next typegen && tsc --noEmit`, static site
and Storybook builds, all three Radio Group suites and all three Input
regressions. Additional existing regressions passed: shared documentation
samples (43 complete modules), Button page navigation, landing, and demo smoke
(10 catalog routes plus theme selection and primary Button story). Those
URL-taking regressions were run with `serveInputArtifact('out')` and
`serveInputArtifact('storybook-static')` imported from
`tests/helpers/input-static-server.mjs`, passing the returned kernel URLs to:

```sh
node tests/documentation-samples-smoke.mjs "$DOCS_URL"
node tests/button-page-smoke.mjs "$DOCS_URL"
node tests/landing-smoke.mjs "$DOCS_URL"
node tests/demo-smoke.mjs "$DOCS_URL" "$STORIES_URL"
```

Visually read actual browser screenshots in both themes at desktop and 390/320:
readable controls, distinct circle/dot, wrapping controls and no page overflow.
Full viewport captures at `/tmp/yads-radio-group-visual-{top,usage}-{theme}-{width}.png`
also verify mobile sticky navigation does not obscure the selected heading.
Element-only captures can include sticky navigation above their scroll target;
viewport captures after normal section navigation were used to review that.
The final task report records candidate commit and exact commands/results.
No directly callable LSP diagnostic tool is exposed in this worker session;
edit-time tools did surface TypeScript/ESLint diagnostics, and full lint/typecheck
provide reproducible source verification. Do not interpret unavailable explicit
LSP tooling as a clean LSP run.

Sources/install commands use the build's Git HEAD. The fresh consumer verifies
this candidate's **local registry payload**, not an unpublished GitHub revision.
After committing, rebuild to pin sources to the candidate; public GitHub delivery
can only be verified after publication. No push, PR, merge or issue closure is
part of this work. Independent supervisor review/acceptance remains required.

Storybook chunk-size notices, ignored esbuild install scripts and Vite's ignored
`use client` directives in a non-RSC consumer are informational. No component
semantics workaround or unrelated component changes were needed.
