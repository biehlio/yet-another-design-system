# Label documentation

Label was implemented independently on `feat/label` (original base `538f431`),
tracked in [#29](https://github.com/biehlio/yet-another-design-system/issues/29).
The branch now merges `origin/master` at `9a63935` (Switch #37), retaining its
shared documentation shell, Switch dependency floor, scripts and tests. The
Label migration changes no Button or Switch implementation.

## Primitive and scope

`Label` renders a native `<label>` with forwarded `HTMLLabelElement` ref and
`React.ComponentPropsWithoutRef<'label'>`. Native HTML supplies naming and
click-to-focus for the native input examples. A small ref-forwarding client
boundary also lets Next server pages import Label without an RSC `forwardRef`
error. No Radix label package, utility package or variant system is necessary.
The only registry dependency is `@fontsource-variable/jetbrains-mono@5.3.0`;
`@ui/yads-label.tsx` and its scoped CSS install together. A `dark` ancestor class
selects dark typography. No global theme installation or Tailwind is required.

The supervisor supplied shadcn MCP metadata: `@shadcn/label` uses `radix-ui` and
`cn`; `label-demo` pairs `Label htmlFor="terms"` with `Checkbox id="terms"`;
`input-with-label` pairs `Label htmlFor="email"` with `Input id="email"` and
`type="email"`. We preserve that explicit association using native controls,
not new Checkbox/Input branches. This consciously smaller native implementation
does not promise Radix mouse-selection suppression or `asChild`.

Label is not an input. There are no fake loading, checked, variant or disabled
props. Required and disabled belong on the associated control. Visible
“(required)” text accompanies `required`; helper text is connected through the
input's `aria-describedby`. Tab reaches the input, not a second focusable label.
A label should not contain links or buttons. Use a fieldset/legend for a group.

## Reader layout

The page uses the shared `DocumentationPage` shell and
`documentation-page.module.css`, alongside the existing `ExampleFrame`:
introduction/resources → opening live usage → installation → required
and helper text → className customization → accessibility → API. A pretend
playground is unnecessary for this primitive. All three frames copy complete
installed-path React modules including native input/recipe CSS, even when their
source is collapsed. `useId` keeps repeated examples collision-free. Inputs set
`box-sizing: border-box` explicitly, so the copied modules fit narrow screens
without the site's Tailwind reset.

The static `label-sections.ts` module supplies the existing seven destinations
in order to `DocumentationPage`, which renders the shared `PageNavigation`.
There is no Label-specific navigation implementation. Desktop links track the
reading position; mobile links support keyboard selection, destination focus
and Escape.
Source, stylesheet, Storybook setup and install URLs use the build revision.
There is no hosted Storybook. Resource links explain the local setup honestly.

## Reproduce verification

Requires pnpm 10.30.3, Node 24, Google Chrome (existing browser-test convention)
and registry access for the disposable consumer. In this worktree:

```sh
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm build
pnpm build-storybook
pnpm test:label
pnpm test:label:storybook
pnpm test:label:registry
git diff --check
git diff --cached --exit-code
```

Each Label test starts its **own** static HTTP server on `127.0.0.1` port `0`,
uses the OS-allocated port and closes that server in `finally`. No old listener
is reused, killed or required. Artifacts/dependencies live in this worktree;
root `node_modules` is a directory, not a symlink. The registry consumer uses
its own temporary directory and dependencies. It reuses the existing Button
consumer's neutral shadcn/Vite/TypeScript configuration without modifying it.

- `test:label`: registry schema/targets/source tracking, catalog route, native
  click and keyboard focus, required validation/helper association, native
  disabled behavior, exact clipboard install/source content, revision-matched
  resources, section destinations, mobile keyboard/disclosure/Escape and fragment
  load; light/dark layouts at 1440/768/390/320px. Screenshots:
  `/tmp/yads-label-{light,dark}-{width}.png`.
- `test:label:storybook`: all five Label stories in both toolbar themes, waits
  for play assertions to finish, confirms typography and no overflow at
  1440/390/320px. Usage checks click focus and keyboard text entry; required
  checks the accessible description; native-props/ref checks the actual label
  ref's `control`, event handler, title and data attribute. Fixed Dark remains
  dark regardless of toolbar theme. Screenshots:
  `/tmp/yads-label-storybook-{theme}-{story}-{width}.png`.
- `test:label:registry`: builds the actual candidate registry, copies all three
  **collapsed clipboard modules**, runs real `shadcn@4.23.1 add` against its
  local payload, checks installed font/CSS/targets/dependencies, runs TypeScript,
  Vite production and Next/RSC static builds. Browser checks the standalone
  consumer with no site styles/Tailwind: unique repeated IDs, label association,
  keyboard typing, required/helper semantics, native attributes/events/ref,
  scoped font/light/dark color, working customization and 1440/390/320 layouts.
  Screenshots: `/tmp/yads-label-consumer-{light,dark}-{width}.png`.
  Passing scratch files are removed; failure evidence is retained. Set
  `YADS_KEEP_CONSUMER=1` to keep a passing consumer.

## Historical verification result and delivery caveats

The following receipts describe the original pre-migration implementation
candidate (`005191c`), not a rerun against the merged shared-shell candidate.
All commands above passed on that original candidate. Editor tool feedback
reported clean changed-source TypeScript/JavaScript diagnostics; no separate
LSP command is exposed to this worker. `pnpm typecheck` and ESLint provide
reproducible static validation. Runtime used Node 24.10.0 and pnpm 10.30.3;
Payload/CMS is not required. Storybook/Vite produce existing non-blocking
`use client` bundling and large-chunk notices, and no-MDX notice. Frozen install
reports ignored esbuild install scripts, but both production builds succeed.

Local registry delivery is tested, **not** GitHub-pinned delivery for an
unpublished feature commit. Rebuild after committing so commands pin that commit;
recheck public source/install links after publication. The original implementation
did not push, open a PR or merge. The current migration merges `origin/master`
locally only; no push, PR merge or deployment is performed. No Figma or hosted
Storybook claim is made.

## Shared-shell migration validation

This migration preserves the native Label API/CSS, all three examples, complete
clipboard modules and existing browser/consumer assertions. Only cheap source,
git and Node syntax checks are run during migration. Builds, installs,
TypeScript, lint and browser/consumer reruns are deferred to the parent's serial
validation; the historical receipts above do not validate this new candidate.
