# Accordion documentation

Accordion (#54) is an independent Radix disclosure primitive. `/accordion/` uses
Input's shared `DocumentationPage`, `ExampleFrame`, section navigation and visual
shell: introduction/resources → live playground → installation → multiple and
disabled items → non-collapsible single → controlled state/ref focus → ordinary
CSS customization → accessibility → API. No shared-shell redesign or dependency
on the parallel Tabs/Tooltip work is included.

## Component and examples

- `src/components/ui/accordion.tsx` exports `Accordion`, `AccordionItem`,
  `AccordionTrigger`, `AccordionContent` and their matching `*Props` types.
  Root preserves Radix's single/multiple discriminated union: string vs string
  array values, controlled `value`/`onValueChange` or uncontrolled `defaultValue`.
  Single mode is non-collapsible by default; it does not select a value for you.
- Trigger owns a heading (h3 by default, `headingLevel={2…6}` for the surrounding
  outline), a native non-submitting button, a wrapping label and a decorative
  CSS chevron. Trigger intentionally omits `asChild`; do not nest another
  heading or interactive controls in its name. Radix supplies unique IDs,
  expanded/disabled states, labelled regions and trigger/content associations.
- Root, Item and Content forward their default div refs; Trigger forwards the
  actual button ref. Native props/events pass through. Root/Item/Content support
  Radix `asChild`; refs then target the supplied element. Content normally adds
  an inner padding div; with `asChild`, padding applies directly to the child.
- Disabled roots/items skip triggers during Tab and arrow navigation but do not
  clear already expanded values. Vertical Up/Down, Home/End, wrapping, disabled
  skipping and horizontal Left/Right (including RTL) remain Radix behavior.
  Expansion does not move focus. Closed panels leave keyboard navigation.
- Registry installs exactly `@ui/yads-accordion.tsx` and
  `@ui/accordion.module.css`, plus `@radix-ui/react-accordion@1.3.1` and
  `@fontsource-variable/jetbrains-mono@5.3.0`. Font CSS loads automatically.
  There is no cn helper, other YADS item, consumer Tailwind, global reset,
  global theme variables or provider requirement. Light is standalone by
  default; a containing `.dark` enables scoped dark colors.
- Scoped CSS uses the existing square/monospaced palette, wrapping labels,
  44px-minimum triggers and a visible 2px keyboard focus outline. Panels change
  immediately, with no height animation. The 160ms decorative chevron transition
  is disabled under reduced motion. `forceMount` retains DOM/state but closed
  content stays `display: none`, including its accessibility tree. Nested native
  fields keep normal form semantics; Accordion itself adds no form value.
- The playground controls single/multiple expansion, single collapsibility and
  item/root availability, and reports open values. Reset restores collapsible
  single mode, all enabled, product open. Switching mode starts with product
  open; selecting non-collapsible with no value supplies product. These are
  documentation choices, not primitive defaults. Copy reflects the active
  configuration and open values.
- Five collapsed frames copy complete installed-path React modules, client
  boundaries, ordinary inline layout and any recipe CSS. They need no companion
  component or site utilities. The focus action explicitly opens a controlled
  panel and focuses its trigger; the customization recipe preserves theme and
  focus styling.

Reference inspection used the supervisor-supplied shadcn MCP investigation:
Accordion is a registry:ui item with cn/radix-ui dependencies; the new-york-v4 demo
uses the four composed parts, single/collapsible/defaultValue and three
product/shipping/return sections. This was a composition/behavior reference, not
a full upstream audit. Its TW4 classes were not copied into this TW3 site.
The page links to https://ui.shadcn.com/docs/components/accordion. The frontend
skill was read; existing documentation design and shell were retained rather
than applying a new marketing-page layout.

## Reproduce verification

Requires Node 24, pnpm 10.30.3, Google Chrome and npm access for the fresh
consumer. Install this worktree's own dependencies, never a node_modules symlink.

```sh
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm build
pnpm build-storybook
pnpm test:accordion
pnpm test:accordion:registry
pnpm test:accordion:storybook
```

All seven gates pass. Additional `pnpm test:input` and `pnpm test:select`
regression suites also pass. Direct LSP extension access is unavailable in this worker;
actual `eslint .` and `next typegen && tsc --noEmit` passed as the source diagnostic
gates instead. Storybook warns about no MDX matches, non-RSC Vite ignoring
`use client` and existing bundle sizes; these are informational.

- `test:accordion` validates the registry schema, exact closure/targets,
  tracked/nonignored sources and scoped imports/CSS. Browser assertions cover
  sidebar discovery, exact build-HEAD install/resource revision and clipboard equality,
  source/setup resources, all section anchors, complete collapsed copying and
  expansion, controlled single/multiple values, root/item disabled behavior,
  non-collapsibility, native headings/associations, Enter/Space/arrow/Home/End
  navigation, wrapping, focus rings, ref action, closed content/link reachability,
  reduced-motion/no-preference transitions, customization, keyboard-accessible
  API table, mobile section focus/Escape, desktop active links and fresh fragment
  alignment. Light/dark layouts fit 1440/1024/768/390/320px.
- `test:accordion:registry` copies **actual clipboard modules** from every frame
  and every playground option, including empty single and expanded multiple
  values. It builds the local registry with shadcn 4.23.1, performs a real
  `shadcn add` into a fresh fixture and asserts exactly two installed component
  files and only the declared dependencies. Fresh `pnpm audit --prod` reports no
  known vulnerabilities; `tsc --noEmit` and `vite build` pass without Tailwind,
  site CSS, reset or provider. Compile assertions cover exported props,
  discriminated values, invalid combinations and Trigger's omitted asChild.
  Browser assertions cover installed examples/configurations, all default ref
  targets, native props/events, heading levels, asChild targets, controlled
  multi-value updates, non-collapsible initial state, force-mounted content state
  retention/hidden keyboard behavior, non-submitting triggers/native FormData,
  horizontal LTR/RTL, actual font readiness, reduced motion and scoped light/dark
  colors/focus/customization at 1440/390/320px. Passing scratch consumers are
  removed; failures are retained. `YADS_KEEP_CONSUMER=1` retains passing evidence.
- `test:accordion:storybook` runs eight stories in both themes and waits for all
  play assertions: Single, Multiple, NonCollapsible, Disabled, ControlledAndRef,
  HorizontalRtl, Playground and fixed Dark. It checks scoped colors/fonts,
  reduced motion and 1440/390/320px layouts.

Tests serve only their own `out/`, `storybook-static/`, registry payload and fresh
consumer build on kernel-assigned `127.0.0.1` ports. Printed URLs identify each
artifact. Servers/browsers close in finally blocks; no existing listener is
reused or killed. Screenshots are `/tmp/yads-accordion-{Light,Dark}-{width}.png`,
`/tmp/yads-accordion-consumer-{light,dark}-{width}.png` and
`/tmp/yads-accordion-storybook-{story}-{theme}-{width}.png`. Desktop dark and
320px light documentation/isolated-consumer captures were visually inspected.
Initial smoke-test selector failures (aria-disabled non-collapsible triggers,
section heading links and ExampleFrame status regions) were corrected in the
harness; no primitive behavior workaround was needed.

## Delivery boundary

Install commands and source/setup links are pinned to the build's Git HEAD.
Commit and rebuild before checking the final candidate's command. The isolated
consumer validates the current local candidate payload through a real shadcn
installation, not an unpublished GitHub revision. Public GitHub-pinned delivery
and resource availability can only be checked after publication. No hosted
Storybook is configured; its resource points to setup. No push, PR, master merge
or issue closure is part of this delivery. Independent review remains required.
