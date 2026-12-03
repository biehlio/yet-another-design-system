# Input Group documentation (#52)

Input Group composes the existing native Input and Textarea, without extending
standalone APIs or depending on Field/Select. The six named parts and their
`…Props` types live in `src/components/ui/input-group.tsx`:

- `InputGroup`: a div with role=group; one control per group, no extra Tab stop.
- `InputGroupAddon`: layout div; align is inline-start (default), inline-end,
  block-start or block-end. Use block addons for multiline/long content.
- `InputGroupText`: a span, not a label or part of the submitted value.
- `InputGroupButton`: native button with default type=button; consumers explicitly
  opt into submit/reset and name actions, including icon-only actions.
- `InputGroupInput` / `InputGroupTextarea`: existing native primitives with
  composite CSS, actual native refs, unchanged attributes and events. Textarea
  retains three default rows and vertical resize.

Scoped square/monospaced CSS supplies light colors and a containing `.dark`
selector. `:has()` presents whole-group focus/invalid/readOnly/disabled states;
keyboard control focus outlines the group, while buttons retain their own ring.
Disabled controls remain native; readOnly remains selectable/focusable/submitted.
Availability is **not inherited from a div**: put state on the control and disable
mutating actions explicitly (as the playground does), or use a native disabled
fieldset. aria-invalid=true changes presentation, not browser constraint validity.
Addons do not intercept clicks or keyboard events or perform click-to-focus.
DOM reading/Tab order should match visual addon order. Modern CSS :has() support
is required. Long inline addons can crowd controls; block placement is documented.

## Delivery closure and reference investigation

The independent registry item ships exactly six files:

1. `input-group.tsx` → `@ui/yads-input-group.tsx`
2. `input-group.module.css` → `@ui/input-group.module.css`
3. original `input.tsx` → `@ui/yads-input.tsx`
4. `input.module.css` → `@ui/input.module.css`
5. original `textarea.tsx` → `@ui/yads-textarea.tsx`
6. `textarea.module.css` → `@ui/textarea.module.css`

JetBrains Mono 5.3.0 is the only added package and is imported automatically.
There is no cn, Radix, icon package, Tailwind, reset, global variable, theme provider
or site stylesheet dependency. Existing YADS Input/Textarea installs receive
byte-identical payloads and can coexist idempotently. No generic shadcn input.tsx
or textarea.tsx consumer files are overwritten.

The repository's two one-line `yads-input.tsx`/`yads-textarea.tsx` re-export adapters
let Input Group use the installed filenames locally. They are **not** additional
shipped implementations. This was approved after real consumer tests established
that shadcn does not map ./input or @/components/ui/input imports to the renamed
yads-input.tsx target. The registry instead ships the originals under the stable
YADS names. Tests install Input/Textarea alongside Input Group, then reinstall
Input Group and check all six files are unchanged.

The supervisor inspected shadcn MCP Input Group metadata/demo/examples: search
icon/results suffix, https:// prefix and textarea block-end actions. The worker
also fetched the official source with:

```sh
curl -Ls https://ui.shadcn.com/r/styles/new-york-v4/input-group.json -o /tmp/yads-reference-input-group.json
```

The reference exports the same six compositional roles. New-york-v4 utilities,
size/variant scaffolding and optional Tooltip/DropdownMenu are not copied. The
metadata's cn summary was not treated as a complete dependency audit. Reference:
https://ui.shadcn.com/docs/components/input-group

## Documentation

The page reuses DocumentationPage, PageNavigation, ExampleFrame and the existing
shared stylesheet, rather than redesigning the documentation shell. Order:
introduction/resources → meaningful controlled search editing playground → pinned
installation → prefix/suffix → textarea native form → customization → accessibility
→ parts/native-props API. Native labels and help/errors are explicitly connected.
The search icon is decorative; Clear search is named and focuses the actual ref.
The action is disabled for disabled/readOnly states. Reset restores editable
“components”. The invalid preview is explicit, not a validation algorithm.

All four collapsed frames copy complete client React modules, including native
labels, decorative SVG, inline layout and recipe CSS. Samples import only the
Input Group registry item and need **no Tailwind**, even for layout. The textarea
example demonstrates required validation, multiline editing, a non-submit focus
button, explicit submit, FormData and native reset; it sends no request.

## Reproduce verification

Requires Node 24, pnpm 10.30.3, Google Chrome and npm registry access. Install this
worktree's own dependencies, never a linked node_modules:

```sh
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm build
pnpm build-storybook
pnpm test:input-group
pnpm test:input-group:registry
pnpm test:input-group:storybook
pnpm test:input
pnpm test:textarea:docs
git diff --check
```

- `test:input-group`: schema, tracked/nonignored registry sources, explicit local
  import closure, isolated CSS, navigation discovery, pinned command/clipboard
  equality including build HEAD, source/setup resources, complete module copying
  and expansion, native label/focus/Tab/action editing, disabled/readOnly/invalid,
  textarea newline/ref focus, constraints/submission/reset, both keyboard-scrollable
  API tables, active links/fresh fragments, mobile disclosure/focus/Escape, and
  light/dark layouts at 1440/1024/768/390/320px.
- `test:input-group:registry`: actual clipboard modules from all four frames,
  each playground state and escaped user text → local `shadcn build` → actual
  `shadcn@4.23.1 add` in a fresh fixture. Exactly six files and only the expected
  font package are allowed. Standalone Input/Textarea add and Input Group re-add
  must be idempotent. Fresh tsc/Vite build has no Tailwind/reset/site CSS or
  companion-install helper. Browser checks copied editing/actions, input/textarea
  refs, native events/attributes/constraints, external form association, Enter input
  submission, textarea newline, FormData readOnly inclusion/disabled exclusion for
  both control types, native reset, disabled fieldset, Tab skipping, Space/Enter
  action activation without accidental submission, prefix exclusion from value,
  actual font loading, composite focus/invalid/readOnly colors, customization and
  light/dark 1440/390/320px layouts. Passing scratch fixtures are deleted; failed
  ones are retained. Set YADS_KEEP_CONSUMER=1 to retain passing evidence too.
- `test:input-group:storybook`: all eight stories in both themes, waits for all
  play assertions, validates fixed Dark reference, and 1440/390/320px layouts.
  Stories cover text prefix/suffix, editable icon/action playground, disabled,
  readOnly, invalid, textarea native form, input keyboard/ref and Dark.
- Existing Input and Textarea docs gates provide regression coverage for the
  reused primitives and shared install shell.

Servers bind 127.0.0.1 with port 0 and print their allocated URLs. Every server
and browser is test-owned and closed in finally; no existing listeners are reused
or killed. The tools provided active per-file TypeScript/ESLint/CSS diagnostics,
which were used and errors fixed. A dedicated LSP extension/tool was unavailable;
actual lint and next typegen + tsc diagnostics were run instead.

Screenshots: `/tmp/yads-input-group-{Light,Dark}-{width}.png`,
`/tmp/yads-input-group-consumer-{light,dark}-{width}.png`, and
`/tmp/yads-input-group-storybook-{story}-{theme}-{width}.png`. The 320px light page,
320px dark consumer, 320px light textarea story and 1440px dark page were visually
inspected as well as measured. Storybook buttons wrap rather than overflow.

## Verification limits and discoveries

Build warnings about large Storybook chunks and Vite ignoring use client in a
non-RSC consumer are informational. Initial checks exposed test assertions using
innerText (which normalizes newline output); assertions now use textContent when
checking exact multiline submission. The actual submitted value was correct.
Early fresh installs caught the filename import mapping issue above; adapters
fixed the real consumer build without adding component dependencies or changing
Input/Textarea APIs.

The install command and resource links are pinned to the build's Git HEAD. Build
again after committing, then rerun the gates to check the candidate revision.
Tests verify the **current local candidate payload**, not the unpublished GitHub
revision. Public GitHub-pinned installation/source links can only be verified
after publication; no push, PR, merge or issue close is part of this work.
Storybook is local/separately built, not a configured hosted service. Browser
verification uses installed Google Chrome, not Firefox/WebKit or assistive
technology. Independent read-only review remains the delivery gate.
