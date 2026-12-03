# Field documentation (#51)

Field composes existing controls; Input remains unchanged and independently
installable. The page reuses `DocumentationPage`, shared page navigation,
`ExampleFrame`, installation controls and the existing documentation design:
introduction/resources → email playground → installation → helper/errors →
fieldsets/native form → customization → accessibility → API.

## Delivery and decisions

- `src/components/ui/field.tsx` exports Field, FieldGroup, FieldContent,
  FieldSet, FieldLegend, FieldLabel, FieldDescription, FieldError and
  FieldSeparator, plus each named `*Props` type. All nine refs point to their
  real native elements. Attributes, events, className and style pass through.
- Association is explicit, never inferred by cloning children: native label
  htmlFor/control id, control aria-describedby and aria-invalid, and native
  fieldset/legend. FieldGroup is layout, not a semantic group. FieldError is
  message presentation, not a validation engine; the application controls
  feedback timing and optional live announcements. No form-framework API.
- Field defaults to vertical. Horizontal stays a row for checkbox/label
  composition. Responsive switches at **32rem of the nearest FieldGroup's
  inline size**, using a direct FieldLabel and FieldContent; unsupported
  container queries degrade to vertical. DOM/keyboard order never changes.
- Registry Field delivers exactly `@ui/yads-field.tsx` and
  `@ui/field.module.css`. Its sole dependency is pinned JetBrains Mono 5.3.0,
  imported automatically. No cn, Radix, Tailwind, reset, site stylesheet,
  theme provider, companion control or parallel component is required.
  Scoped square/monospaced CSS defaults to light; an ancestor `.dark` opts in.
- Copied examples are full client modules with no Tailwind layout dependency.
  Playground copies reflect the current value, orientation and explicit error.
  Helper feedback uses native email validity while typing. The native form
  composes separately installed Input, Textarea, Checkbox and Button; the page
  explains companion installation at the same pinned revision. It demonstrates
  named fieldsets, associated descriptions, responsive rows, native constraints,
  FormData/Enter submission and reset, without sending a request. Customization
  copies its complete CSS recipe.
- Supervisor supplied the shadcn MCP Field metadata and field-demo composition:
  FieldGroup/FieldSet/FieldLegend/FieldDescription, explicitly associated labels,
  control examples, separators and horizontal checkbox/actions. This was a
  semantics/composition reference, not an API-parity mandate. New-york-v4 TW4
  styling and payment-demo complexity were not copied. Metadata's cn summary
  was not treated as a dependency audit. First-party reference:
  https://ui.shadcn.com/docs/components/field .
- Read the frontend skill; the requested existing documentation shell takes
  precedence over its landing-page redesign/dealing workflow. No shell redesign,
  invented graphics or dependencies on input-group/select work were introduced.

## Reproduce verification

Requires Node 24, pnpm 10.30.3, Google Chrome and npm registry access.
This worktree installed its **own** dependencies, not a node_modules symlink.

```sh
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm build
pnpm build-storybook
pnpm test:field
pnpm test:field:registry
pnpm test:field:storybook
pnpm test:input
```

All passed. Direct LSP tool access was unavailable; automatic file-edit
JavaScript/TypeScript/CSS diagnostics were active and the final files were clean.
Actual ESLint and `next typegen && tsc --noEmit` also passed.

- `test:field`: registry schema/dependency/target/source isolation and tracked or
  nonignored files; catalog discovery; pinned install command and actual clipboard;
  resource paths; all anchors; controlled value/reset; native label focus and
  keyboard ring; existing helper/error ID resolution and feedback clearing;
  fieldset/legend/group descriptions; checkbox label/Space; native constraints,
  Enter/FormData submission/reset; complete collapsed copies and expansion;
  keyboard API table, desktop active navigation, fresh fragments and mobile
  disclosure/destination focus/Escape. Light/dark 1440/1024/768/390/320 layouts
  and responsive direction are checked.
- `test:field:registry`: captures actual clipboard modules from every frame,
  all three playground orientations with/without errors and escaped user text.
  Builds the current local registry using shadcn 4.23.1, runs actual `shadcn add`
  into a fresh fixture and verifies independent two-file Field delivery with only
  the declared font dependency. Installs explicitly imported companions and
  checks their complete package closure, then runs fresh tsc and Vite production
  builds **without Tailwind, PostCSS, reset or site CSS**. Browser checks cover
  native names/connected descriptions/errors, labels/checkbox keyboard behavior,
  constraints/forms/reset, all nine native refs, class/style/data/events,
  disabled-fieldset Tab exclusion and FormData omission, readOnly inclusion,
  external form association, automatic font loading, scoped themes and recipe
  styles. Responsive layout is checked at both viewport widths and a narrow
  parent on a wide viewport. Light/dark 1440/390/320 must fit.
- `test:field:storybook`: all seven stories in both themes, every play assertion,
  fixed Dark reference, font/colors, disabled fieldset and 1440/390/320 layouts.
- `test:input`: unchanged Input's existing documentation/browser suite passes.

Tests serve built artifacts on kernel-assigned loopback ports and close their
own servers/browsers in finally blocks. They never reuse/kill other listeners.
Passing scratch consumers are deleted (set `YADS_KEEP_CONSUMER=1` to retain);
failed consumers remain for diagnosis. Screenshots:
`/tmp/yads-field-{Light,Dark}-{width}.png`,
`/tmp/yads-field-consumer-{light,dark}-{width}.png`, and
`/tmp/yads-field-storybook-{story}-{theme}-{width}.png`.
Desktop dark and 320px light form previews were also captured as
`/tmp/yads-field-review-{Light,Dark}-{1440,320}.png` and visually inspected:
readable stacked mobile fields, row checkbox, no clipped controls or collisions.

Initial checks exposed a form shrinking to zero width inside the shared flex
preview; the full example now sets width:100%/minWidth:0, including copied code.
A separate consumer-only unbroken ref-tag diagnostic string widened its grid;
that test output now wraps. Both suites passed again after these fixes.
Storybook chunk-size warnings and Vite ignoring `use client` in its non-RSC
consumer are informational.

## Publication boundary

Install/resource URLs pin the build's Git HEAD. Rebuild after committing to
embed the final candidate revision. Fresh-consumer checks exercise the actual
current local registry payload, not an unpublished GitHub revision. Hosted
GitHub-pinned installation and source URLs cannot be verified until publication;
no hosted Storybook exists. No push, merge, PR or issue closure is part of this
work. Independent read-only review remains the acceptance gate.
