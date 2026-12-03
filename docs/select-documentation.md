# Select (#53)

Select is an independent Radix single-select, not a replacement for Native
Select. The page keeps Input's shared `DocumentationPage`, section navigation,
`ExampleFrame`, installation and API-table shell. It adds a controlled produce
playground (placeholder, groups, disabled option and disabled/invalid field), an
uncontrolled native-form example, a trigger-ref/feedback example and a complete
CSS customization recipe. Every collapsed frame copies a complete client React
module using `@/components/ui/yads-select`. Samples use inline layout and native
labels/buttons: no companion component, Tailwind or site CSS is needed.

## Primitive and delivery decisions

- `select.tsx` uses **@radix-ui/react-select 2.4.1**, not the `radix-ui` umbrella.
  It exports Root (`Select` and `SelectProps`), Trigger, Value, Content, Group,
  Label, Item, Separator and the two scroll buttons. Content includes its body
  portal, viewport and scroll buttons. Item includes text and indicator.
- Only the primitive and `select.module.css` are delivered. The only direct
  install dependencies beyond React are that exact Radix package and JetBrains
  Mono 5.3.0, imported automatically. CSS chevrons and a decorative text check
  avoid an icon-package dependency. Registry consumer tests check the actual
  installed package manifest and exact two-file payload before building.
- Scoped square/monospaced CSS has a 44px trigger/options, keyboard focus,
  disabled and explicit invalid states. Standalone defaults to light even on a
  dark OS. The nearest explicit `.dark`, `.light` or `data-theme` at the trigger
  is mirrored to the portal, including live ancestor changes and light islands
  inside dark canvases. `data-theme` wins over classes on the same element.
- Radix owns value/open state, focus management, typeahead and selection. Root
  does not accept a DOM ref. Trigger forwards its **button** ref; Value forwards
  a span; Content/Item/Group/Label/Separator forward divs. No ref exposes the
  hidden native select. Composed wrappers exclude `asChild` because replacing
  their internal node would break their text/icon/viewport composition. Value's
  styling follows Radix: customize Trigger rather than styling Value.
- `name`, `form`, `required`, `disabled` and `autoComplete` belong on Root.
  Radix 2.4.1 renders a visually hidden native select in associated forms. Native
  FormData includes enabled named fields, excludes disabled fields and supports
  external form association. Browser required validation works but focuses the
  hidden select, not Trigger; explicit application validation/ref focus is
  recommended when a visible error-focus target is needed.
- Reset requests the value from initial mount. Uncontrolled state restores;
  controlled consumers must accept `onValueChange` or reset their state in
  `onReset`. Reset is not clear; `value=""` clears to the placeholder. Radix
  does not honor canceled reset events; the API page documents this limitation.
  There is no readOnly, search or multiselect API.

Reference investigation: supervisor supplied shadcn MCP `select-demo` and item
metadata: Trigger + placeholder Value, grouped/labeled fruit Items and Content.
The metadata's `cn, radix-ui` summary is not a dependency closure. Its
`new-york-v4` Tailwind styling was not copied; the implementation uses this
repository's scoped CSS and the specific Radix package. The frontend skill was
read; the existing documentation shell was preserved rather than redesigned.

## Reproduce verification

Node 24, pnpm 10.30.3, Google Chrome and npm access are required. This worktree
installed its own dependencies with `pnpm install --frozen-lockfile`; no linked
node_modules. Adding the exact Select package updated its lockfile additively.

```sh
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm build
pnpm build-storybook
pnpm audit --prod
pnpm test:select
pnpm test:select:registry
pnpm test:select:storybook
# Additive router/catalog regression checks
pnpm test:input
pnpm test:native-select
```

- `test:select`: manifest schema/source isolation and independent Native Select;
  navigation discovery; pinned install command and clipboard equality; all four
  complete source frames; labels, placeholder/clear, groups/disabled options,
  disabled/invalid field; arrows/Home/End, open and closed typeahead, pointer
  selection, Escape/focus return and prevented Tab while open; uncontrolled
  FormData/reset and trigger ref; portal themes; API-table keyboard access,
  desktop active links, fresh fragments and mobile disclosure/destination focus/
  Escape; light/dark 1440/1024/768/390/320px layouts with open popup bounds.
- `test:select:registry`: copies **actual clipboard modules** for every example
  and playground state/selected value; builds the local candidate registry with
  shadcn 4.23.1 and performs a real fresh `shadcn add`. Checks exact files/direct
  dependencies, audit, TypeScript and Vite build without Tailwind, reset or site
  styles. Browser checks repeat keyboard behavior and exercise actual ref node
  types, controlled/uncontrolled state, required validation, disabled Tab order,
  FormData, external association/reset, scope precedence/live portal themes,
  customization, font/focus and light/dark 1440/390/320px popup/layout bounds.
  Set `YADS_KEEP_CONSUMER=1` to retain a passing scratch consumer; failing ones
  remain in the printed scratch path.
- `test:select:storybook`: twelve stories in both themes, all play assertions,
  scoped dark popup inside a light toolbar, fixed Dark reference, long-list scrolling, item-aligned positioning and open/closed
  1440/390/320px layouts. Portal screenshots use the viewport: full-page capture
  can resize the window, which Radix intentionally treats as dismissal.

All servers bind **127.0.0.1 port 0**, log/use their own artifact URLs and close
in `finally`. They do not reuse or kill other listeners. Screenshots are
`/tmp/yads-select-{Light,Dark}-{width}[-open].png`,
`/tmp/yads-select-consumer-{light,dark}-{width}.png` and
`/tmp/yads-select-storybook-{story}-{theme}-{width}[-open].png`.

The first verification rounds found test-harness issues, not relaxed behavior:
Radix schedules option focus and focus restoration, modal `aria-hidden` hides
role-scoped ancestors, and ExampleFrame has its own feedback status. Tests now
poll exact activeElement identities, use stable trigger/region selectors and
scope form status. A resize-frame barrier prevents racing intentional Radix
resize dismissal in Storybook. The consumer fixture also needed its Vite alias
config and wrapping for unbroken diagnostic JSON; neither fix adds consumer
styling requirements to Select. Editor source diagnostics were used throughout;
a dedicated active LSP tool was unavailable. ESLint and Next typegen/tsc provide
additional source diagnostics. Desktop dark/mobile light docs, the isolated dark
320px consumer and scoped-portal Storybook screenshots were visually inspected.

## Verification limits

The source/install/setup links are pinned to the build's Git HEAD. Rebuild after
committing to inspect the final pinned command. Fresh-consumer checks install
**the current local registry payload**, not an unpublished GitHub revision;
public pinned delivery cannot be verified until publication. No push, merge,
PR, release or issue closure is part of this task. Browser automation is Chrome,
not a claim of manual assistive-technology or Safari/Firefox coverage. Storybook
reports existing no-MDX, ignored `use client` and large-chunk warnings; Vite's
non-RSC consumer also ignores client directives. These are informational.
