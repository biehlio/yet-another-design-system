# Native Select documentation

Native Select ([#46](https://github.com/biehlio/yet-another-design-system/issues/46))
uses Input's implementation/delivery standard, not a page redesign. The dedicated
`/native-select/` page uses `DocumentationPage`, shared `PageNavigation`,
`ExampleFrame`, `PlaygroundChoice` and YADS Label/Button. Shared-file edits only
add a registry item, catalog/route entry, install-item union member and three
package scripts. No existing primitive or Textarea is modified.

## Primitive and reference

- `NativeSelectProps` is exactly `React.SelectHTMLAttributes<HTMLSelectElement>`.
  The component forwards the real select ref, consumer className/style, values,
  events and native attributes. Consumers compose native `option`/`optgroup`.
  There are no field wrappers, validation APIs, custom size variants or Radix
  dependencies. Numeric `size` and `multiple` keep native semantics.
- Registry targets are `@ui/yads-native-select.tsx` and
  `@ui/native-select.module.css`. The sole automatic dependency is
  `@fontsource-variable/jetbrains-mono@5.3.0`. The primitive imports its own font
  and scoped CSS, requiring no Tailwind, reset, global variables or site CSS.
  Light is default; a containing `.dark` selects dark colors.
- A local SVG background draws the decorative single-select chevron: no DOM
  element, accessible-tree entry or click interception. It is omitted for
  multiple/size > 1 listboxes. Forced-colors restores the native browser arrow,
  including in dark containers. The option popup stays browser/OS-owned; no
  pixel-identical OS rendering is promised.
- The supervisor inspected current shadcn MCP **metadata and actual source** plus
  demo/groups/disabled/invalid examples (`new-york-v4`). Actual source imports
  cn/lucide despite incomplete metadata and overrides native size with a string
  variant. YADS intentionally does neither. No TW4 utilities were copied.

## Documentation and samples

The controlled status playground demonstrates enabled, disabled and explicitly
invalid presentation; reset restores `todo`. Native external labels focus the
select. Helper/error text is authored outside the primitive, connected through
`aria-describedby`; the controlled required-role example starts invalid and
checks browser validity on change. Validation timing remains application-owned.

Other complete examples cover disabled options/groups, an uncontrolled required
priority form with FormData/reset, numeric size/multiple with `getAll`, and a
CSS border recipe that preserves focus/invalid/theme styling. Each of the six
collapsed frames copies a full React module, installed YADS imports, basic
Tailwind layout and a client boundary. The recipe includes its CSS. Label and
Button companion installs are explicit and revision-pinned. Accessibility and
API sections describe actual native defaults, external form association, native
keyboard behavior and platform-dependent multiple selection.

## Reproduce verification

Requires Node 24, pnpm 10.30.3, Google Chrome and npm registry access. Install
**this worktree's own dependencies**, never another worktree's node_modules.

```sh
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm build
pnpm build-storybook
pnpm test:native-select
pnpm test:native-select:storybook
pnpm test:native-select:registry
pnpm test:input
pnpm test:input:storybook
pnpm test:input:registry
pnpm test:local
```

All commands above passed. Tests serve only their own built artifacts on
kernel-allocated `127.0.0.1` ports, print their URLs, and close their own servers
in `finally`. They do not reuse/kill foreign listeners. Fresh passing fixtures
are removed; use `YADS_KEEP_CONSUMER=1` to retain them.

- **Docs:** registry schema/targets/font/source isolation; catalog discovery;
  pinned install command/clipboard equality; resource paths; complete copied
  modules, expansion/collapse; external label focus/keyboard focus ring;
  controlled selection and disabled/invalid states; connected help/error text;
  disabled options/groups; required constraint failure; uncontrolled native
  form submission/reset; numeric size/multiple/getAll/reset; desktop active
  reading links/fresh fragments; mobile disclosure/destination focus/Escape;
  keyboard-scrollable API table. Light/dark 1440/1024/768/390/320 layouts have no
  page overflow or browser errors.
- **Storybook:** all ten stories in both toolbar themes, completed play functions,
  fixed Dark reference, scoped colors and 1440/390/320 layouts. Stories cover
  controlled status, disabled, invalid, keyboard/ref, groups, help/error, form,
  native size/multiple and the playground.
- **Fresh consumer:** builds the actual local registry and performs a real pinned
  shadcn 4.23.1 add. Asserts exactly two installed files and only React/React DOM
  plus pinned font dependencies. First runs TypeScript and a Vite production
  build **with no Tailwind/reset/theme variables/site CSS**. Browser checks
  forwarded ref/events/native attrs/class/style, disabled Tab skipping/exclusion
  from FormData, required validity/onInvalid, external form submission/reset,
  single numeric-size listbox arrow-key navigation, multiple repeated entries,
  disabled options/groups, light/dark/font/focus, forced-colors and mobile widths.
  Then copies **actual clipboard modules** from all six frames plus changed
  selection and both playground states, installs imported companions, adds only
  consumer Tailwind utilities (preflight disabled), and repeats TypeScript and
  production builds with copied-example interaction/style/layout assertions.

Additional existing regressions passed against this worktree's production
artifact: 43 documentation clipboard samples typecheck; landing-page live demo,
navigation and catalog discovery; stored/system theme switching without browser
errors. The theme test was run against production, not development React's
hydration-warning mode. Reproduce these URL-taking tests without foreign ports:

```sh
node --input-type=module <<'JS'
import { serveNativeSelectArtifact } from './tests/helpers/native-select-static-server.mjs';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
const run = promisify(execFile);
const server = await serveNativeSelectArtifact('out');
try {
  for (const test of ['documentation-samples-smoke', 'landing-smoke', 'theme-hydration']) {
    const result = await run('node', [`tests/${test}.mjs`, server.url], { timeout: 180000 });
    console.log(result.stdout, result.stderr);
  }
} finally { await server.close(); }
JS
```

Initial red checks: stories/examples failed typecheck before their modules
existed; docs suite failed before the registry item existed. The fresh-consumer
forced-colors assertion exposed a real dark-selector specificity issue, fixed
in scoped CSS before the full suite passed. During harness bring-up, docs tests
needed native closed-popup optgroup locators, a form-scoped status locator and
explicit helper reset between themes. A regression invocation initially omitted
its required URL; a synchronous subprocess retry blocked its in-process server.
The asynchronous command above resolves both, and all those regressions passed.

## Visual evidence and boundaries

Screenshots use component-specific names:

- `/tmp/yads-native-select-{Light,Dark}-{width}.png` (full documentation page)
- `/tmp/yads-native-select-viewport-{light,dark}-{width}.png` (documentation viewport)
- `/tmp/yads-native-select-storybook-{story}-{theme}-{width}.png`
- `/tmp/yads-native-select-standalone-{light,dark}-{width}.png`
- `/tmp/yads-native-select-consumer-{light,dark}-{width}.png`

Actual browser desktop light/dark and 390/320 mobile documentation viewports,
listbox example, Storybook dark reference, and independent consumer screenshots
were visually inspected. Layouts remain square/monospaced with visible focus and
no horizontal page overflow. Bare consumers intentionally do not theme their
surrounding page: select styles remain independently scoped.

No active LSP tool is exposed to this worker. Automatic editor diagnostics on
source writes reported clean after implementation; actual ESLint and
`next typegen && tsc --noEmit` passed. This is not a claim that an unavailable
active LSP diagnostic sweep ran.

Install commands and source links use the build's Git HEAD; rebuild after
committing for the final revision. The fresh consumer verifies the current local
registry payload, not an unpublished GitHub revision. Hosted install/source
resolution cannot be verified until publication. No push, PR, merge or issue
closure is authorized here. Browser-owned popups were checked with local Chrome;
other browser/OS native popup rendering and touch gestures are not exhaustively
validated. Storybook bundle-size warnings and Vite ignoring `use client` in a
non-RSC fixture are informational.
