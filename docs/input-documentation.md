# Input documentation

Input (#27) is an independent, installable native primitive. The page uses the
shared `DocumentationPage` shell and `documentation-page.module.css`, like Button
and Switch: introduction/resources → meaningful live email playground →
installation → helper/errors → native form → customization → accessibility →
API/native attributes. It reuses `ExampleFrame` for complete source copying.
`input-sections.ts` supplies Input's existing anchors and order to the shared
`PageNavigation`, which owns active reading tracking, fragment alignment, mobile
disclosure, destination focus and Escape handling.

## Component and examples

- `src/components/ui/input.tsx` exports `Input` and `InputProps` (native
  `React.InputHTMLAttributes<HTMLInputElement>`), forwarding the actual input
  ref and all native attributes/events. There is no validation/value management
  or form library. Native labels are authored by the consumer.
- Registry target is `@ui/yads-input.tsx`. The only other file is its scoped
  `input.module.css`; JetBrains Mono 5.3.0 is installed and imported automatically.
  No other primitive, `cn`, Tailwind, reset, global variables or theme provider is
  required. Light is the default; a containing `.dark` class selects dark colors.
- Focus-visible has a 2px outline; disabled is native and muted, readOnly remains
  focusable/selectable/submittable with a dashed border, and
  `aria-invalid="true"` styles the border/ring. Native constraints remain native:
  setting aria-invalid alone does not prevent submission or generate errors.
- The opening email example is controlled; reset restores `hello@example.com`
  and editable. The state selector illustrates native disabled/readOnly and an
  explicitly invalid preview, not automatic validation.
- The helper/error example starts invalid and uses native email validity while
  typing. Label, helper and error associations remain native. The form example
  uses uncontrolled `defaultValue`, `required`, `name`, FormData, Enter submission
  and browser reset; it reports locally and sends no request.
- Customization includes a complete CSS border recipe without replacing focus,
  invalid color or theme styling. All four collapsed frames copy full React
  modules using `@/components/ui/yads-input`, including recipe CSS and client
  boundaries. No icon, artificial variant gallery or type catalog is included.

Reference investigation used shadcn MCP (via supervisor): plain Input has no
Radix dependency; demo/disabled, native Label htmlFor, supporting text and a
subscribe form were inspected. Returned examples were `new-york-v4`; their TW4
classes were not copied into this TW3 project. Native labels and local scoped
CSS preserve the applicable semantics without introducing another primitive.

## Reproduce verification

Requires Node 24, pnpm 10.30.3, Google Chrome, and npm registry access for the
fresh consumer. Install **this worktree's own dependencies**; do not link another
checkout's node_modules.

```sh
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm build
pnpm build-storybook
pnpm test:input
pnpm test:input:registry
pnpm test:input:storybook
```

The three Input tests serve local `out/`, local `storybook-static/` or a fresh
consumer production build on kernel-allocated loopback ports. They require no
pre-existing server, never reuse or kill another listener, and close their own
servers in `finally` blocks. Their printed URLs identify the exact artifacts.
LSP extension access was unavailable; editor source diagnostics plus actual
ESLint and `next typegen && tsc --noEmit` provide source diagnostics instead.

- `test:input`: validates registry schema, file targets, font dependency,
  tracked/nonignored sources and source isolation; navigation discovery, pinned
  command/clipboard equality, complete source copying/expansion, resource paths,
  native label/focus, controlled edits, disabled/readOnly/invalid, connected
  helper/error text, native constraints, Enter submission/reset, keyboard API
  table, desktop active links/fresh fragments and mobile disclosure/focus/Escape.
  Light/dark layouts at 1440/1024/768/390/320px must not overflow.
- `test:input:registry`: copies **actual clipboard modules** from every collapsed
  frame and each playground state (plus escaped user text). Builds the local
  registry with pinned shadcn 4.23.1 and runs real `shadcn add` into an isolated
  fixture. Checks exactly two component files and no unexpected dependencies;
  runs fresh TypeScript and Vite production builds without Tailwind/site styles.
  Browser assertions verify copied controlled/uncontrolled examples, actual ref
  focus, native event/attribute forwarding, external form association, FormData
  inclusion of readOnly/exclusion of disabled, skipped disabled Tab order,
  constraints, reset, scoped light/dark colors/font, customization/focus and
  1440/390/320px layouts. Passing scratch consumers are removed; failures are
  retained. Set `YADS_KEEP_CONSUMER=1` to retain passing evidence too.
- `test:input:storybook`: runs all nine stories in both themes, waits for finished
  play assertions, verifies the fixed Dark reference and 1440/390/320px layouts.

Screenshots are `/tmp/yads-input-{Light,Dark}-{width}.png`,
`/tmp/yads-input-consumer-{light,dark}-{width}.png` and
`/tmp/yads-input-storybook-{story}-{theme}-{width}.png`. Desktop dark and mobile
light page captures were visually inspected as well as measured.

## Delivery boundary

The install command and source/setup links are pinned to the build's Git HEAD.
No hosted Storybook is configured; the resource explicitly links to setup.
The local consumer verifies the **current candidate registry payload**, not an
unpublished GitHub revision. Commit and rebuild the candidate before checking
its command; public GitHub-pinned delivery/resources can only be verified after
publication. No push, PR or merge is part of this work.

Build warnings from Storybook bundle sizing and Vite ignoring `use client` in a
non-RSC consumer are informational. A first consumer test exposed overflow of
its test-only unbroken JSON status output; that fixture now wraps output and the
full consumer suite passes. No component behavior workaround was required.
