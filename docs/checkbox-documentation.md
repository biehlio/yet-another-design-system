# Checkbox documentation and verification

Tracking: [#28](https://github.com/biehlio/yet-another-design-system/issues/28).
Checkbox is standalone: Radix Checkbox Root/Indicator, a forwarded button ref,
inline decorative check/dash SVG and a scoped CSS module. The registry installs
`@ui/yads-checkbox.tsx` and `@ui/checkbox.module.css` with
`@radix-ui/react-checkbox` and `clsx`; it does not install the Radix umbrella,
a Label/Input registry item, global theme, font or icon dependency. Checkbox owns
its semantic button and indicator, so public CheckboxProps omit unsupported
`asChild`, `children` and `dangerouslySetInnerHTML`; labels belong outside the
component. Unsupported runtime composition/content values cannot replace the
owned root or indicator.

## Documentation contract

The `/checkbox/` route uses the shared `DocumentationPage` shell and
`documentation-page.module.css`, as do Button and Switch. Its header has
revision-matched Storybook setup, implementation and stylesheet resources. No hosted Storybook
is implied. The opening controlled playground supports all three states,
disabled and reset. Every ExampleFrame copies a **complete** installed-path
consumer module, including imports, state, native labels and recipe CSS, even
when its displayed excerpt is collapsed.

The selected examples are an indeterminate select-all group, a native form with
required/defaultChecked and both disabled states, and className customization.
Accessibility/API sections explain native labels, Space versus Enter, mixed
semantics, ref types, defaults, native attributes and form behavior. Desktop
reading-position tracking and the mobile section disclosure share the same
heading fragments and keyboard/focus behavior as Button's navigation. Static
`checkbox-sections.ts` data supplies the shared `PageNavigation` through
`DocumentationPage`; Checkbox has no duplicate navigation implementation. Its
page/title/section anchors and section order are preserved; this migration does
not change the shared shell, Button or Switch.

The parent inspected Checkbox and examples through shadcn MCP. The current
first-party `https://ui.shadcn.com/r/styles/new-york-v4/checkbox.json` was also
inspected: Root/Indicator and labeled checked/disabled examples inform this
implementation, not its unrelated global utility/theme setup. The existing
individual `@radix-ui/react-*` dependency convention is preserved.

## Reproduce

Requires pnpm 10.30.3, Node 24, Google Chrome and npm registry access for the
fresh consumer. Install a separate local node_modules; do not symlink another
checkout's dependencies. Build the current candidate and use owned free loopback
ports (Python port 0 prints an allocated port). Run browser commands **serially**
when sharing the machine with other workers; do not kill other listeners.

```sh
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm build
pnpm build-storybook
python3 -u -m http.server 0 --bind 127.0.0.1 --directory out
# In a second terminal, use the URL printed above:
pnpm test:checkbox http://127.0.0.1:58363
pnpm test:checkbox:registry http://127.0.0.1:58363
# Start the second owned server in another terminal:
python3 -u -m http.server 0 --bind 127.0.0.1 --directory storybook-static
# Substitute that server's printed URL:
pnpm test:checkbox:storybook http://127.0.0.1:58362
# Additive shared-file regression checks against the same current builds:
pnpm test:button:page http://127.0.0.1:58363
pnpm test:switch http://127.0.0.1:58363
pnpm test:landing http://127.0.0.1:58363
pnpm test:smoke http://127.0.0.1:58363 http://127.0.0.1:58362
```

The shown ports are this worktree's verification ports, not fixed service
requirements. Stop only the servers you started afterward. The package scripts
are exact aliases for `node tests/checkbox-smoke.mjs`,
`node tests/checkbox-registry-consumer.mjs`, and
`node tests/checkbox-storybook.mjs`, respectively, with the same URL arguments.
Builds need no CMS credentials. Changes receive inline source diagnostics where
available and full ESLint/TypeScript checks; there is no separate LSP command in
the worker's tool allowlist.

### Evidence each test produces

- **Page:** schema/dependencies/targets, catalog route, revision-pinned command
  and clipboard, all four complete collapsed source modules, playground state
  synchronization/reset, native label activation, Space and non-activating Enter,
  focus ring, disabled values and skipped tab stops, required validation,
  FormData omission/value rules, uncontrolled nested-form reset, mixed select-all,
  customization and isolated colors. Resources, fresh fragments, responsive
  section links and disclosure focus/Escape are checked. Screenshots:
  `/tmp/yads-checkbox-{light,dark}-{1440,1024,768,390,320}.png`.
- **Registry:** a disposable Vite consumer, no Tailwind or site styles; captures
  the page's actual collapsed clipboard modules plus generated mixed/disabled
  source; builds the local registry with pinned shadcn 4.23.1 and runs its real
  add command over an ephemeral loopback URL. Asserts installed files,
  dependencies and client directive, then runs tsc and a Vite production build.
  `tests/checkbox-props.typecheck.tsx` checks the normal Root props/ref and rejects
  asChild/children/dangerouslySetInnerHTML with @ts-expect-error in both local and
  installed modules; runtime bypass coverage confirms the owned root/indicator.
  Chrome checks the same outcomes plus ref.focus(), default value `on`, controlled
  form reset and explicit external-form submission. Screenshots:
  `/tmp/yads-checkbox-consumer-{light,dark}-{1280,390,320}.png`.
  Failed consumers are retained; `YADS_KEEP_CONSUMER=1` retains passing ones.
- **Storybook:** all 12 Checkbox stories in both themes, waiting for every play
  assertion to finish; checks no overflow at 1280/390/320 and captures checked,
  select-all and form stories to `/tmp/yads-checkbox-storybook-*.png`.

The consumer verifies the **local candidate payload**, not GitHub delivery of an
unpublished commit. Public install/source links must be rechecked after the
revision is published. Vite warns that RSC `use client` directives are ignored
in its client-only bundle; the installed module retains the directive and the
showcase's Next production build validates the component in an RSC app.

## Verified upstream limitation

With tested `@radix-ui/react-checkbox` **1.4.1**, an explicit `form` id associates
the internal input for submission, but the trigger outside that form is not
associated. Consequently, native reset does **not** restore the uncontrolled
external root's checked state. The consumer deliberately reproduces this
limitation rather than claiming support or adding an imperative upstream patch.
Prefer nesting Checkbox inside the form (the documented example and verified
reset path), or use controlled checked state and restore it in the form's
onReset. This limitation also appears in the page API reference. Mixed values
are not submitted and do not satisfy required; disabled checked values are
excluded. User state changes use onCheckedChange, not a native input onChange.
