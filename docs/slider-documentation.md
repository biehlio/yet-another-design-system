# Slider documentation

Slider is tracked in [#44](https://github.com/biehlio/yet-another-design-system/issues/44)
(open pending independent supervisor acceptance), implemented on `feat/slider`
against master `64d481b`. Input is the concrete delivery guideline; the existing
DocumentationPage, PageNavigation, ExampleFrame, PlaygroundChoice, Button and
Label are reused. No unrelated component or page redesign is included.

## Component and delivery

- `src/components/ui/slider.tsx` is a thin, direct `@radix-ui/react-slider`
  composition. `SliderProps` preserves Root span props/events/ref/className/style
  except children/asChild because the composition owns its children. No field
  wrapper, validation, tooltip or nonlinear scale API is added.
- One thumb is rendered per `value`/`defaultValue` entry; absent arrays explicitly
  default to `[min]`, not shadcn's surprising implicit `[min, max]`. Explicit empty
  arrays remain empty. Controlled consumers own their arrays. Initial values must
  be ordered, in bounds and step-aligned; min < max and step > 0.
- `thumbLabels?: string[]` is the sole extra API, approved by the supervisor.
  Explicit entries suppress inherited aria-labelledby as well as aria-label.
  Otherwise single-thumb root naming is inherited. Ranges use distinct fallback
  Minimum/Maximum, larger arrays Value N, and single uses Value. Supply nonempty,
  contextual, localized names. Root ARIA is preserved; aria-describedby,
  aria-invalid and aria-valuetext also reach every thumb. No error state is inferred.
- Registry installs exactly `@ui/yads-slider.tsx` and `@ui/slider.module.css`.
  Explicit dependencies are `@radix-ui/react-slider@^1.6.1` (tested/locked 1.6.1)
  and `@fontsource-variable/jetbrains-mono@5.3.0`. No cn, site CSS, reset,
  Tailwind, theme provider or companion primitive is required by Slider.
- Scoped square track/thumb CSS provides light defaults, containing `.dark`,
  a 44px root interaction area, extended thumb hit targets, 2px focus-visible
  outlines and a default 12rem vertical height. Root inline style/custom classes
  remain available; the copyable fill recipe retains both-theme contrast/focus.

Shadcn MCP investigation was supplied by the supervisor because this worker's
allowlist has no MCP extension: actual new-york-v4 slider source, demo and
field-slider were inspected, not just registry metadata. Source derives thumbs
from arrays or `[min,max]`; demo uses `[50]`; controlled field example uses
`[200,800]` with visible feedback but only a root aria-label. YADS intentionally
uses the approved `[min]` default and actual per-thumb naming. TW4/rounded styles
and the umbrella radix-ui dependency were not copied into this TW3 repo.

## Important verified Radix behavior

These are observations of 1.6.1, not permanent promises about future versions:

- Disabled prevents pointer/touch/key changes and removes thumbs from Tab, **but
  named disabled sliders still serialize**. BubbleInputs do not receive disabled.
  Both single and repeated range entries are included in FormData. Preserve Radix
  behavior rather than modifying hidden DOM or stripping name. Applications can
  filter serialization or conditionally omit the slider when exclusion is needed.
  Unnamed sliders do not serialize (also tested).
- One thumb serializes `name=value`; ranges serialize repeated `name[]=value`.
  External `form` association works. Native form reset restores initial arrays
  for uncontrolled sliders and reports changed controlled values through
  onValueChange (the consumer must accept/reset its state). Actual thumb state
  and FormData after reset are checked, not just displayed feedback.
- Arrows change one step; Page Up/Down and Shift+arrows change ten steps, subject
  to bounds/gaps. Home addresses the first thumb; End addresses the last even
  when another thumb has focus. preserveThumbOrder constrains to neighbors;
  default false allows crossing and sorts values. Names refer to sorted index.
- Required/readOnly/native text-input constraint semantics are not supported.
  aria-invalid conveys only application-authored state, without built-in styling
  or validation. The range example shows a simulated save failure, not a validator.

## Documentation and samples

`/slider/` is discoverable through the additive catalog route. Shared section
navigation covers introduction/resources → controlled volume/range/orientation/
disabled playground → pinned installation → range/help/error → uncontrolled
form/reset → complete customization recipe → accessibility → accurate API.
Visible feedback is present in each example; external titles/descriptions name
and describe the actual thumbs. The form shows disabled serialization explicitly.

All four collapsed frames copy full consumer React modules, using installed
`@/components/ui/yads-slider`, client boundaries, and basic Tailwind layout.
The form's Button companion has an explicit separate revision-pinned install
command. No Label install is needed for samples: slider titles are spans with
ARIA, not label htmlFor aimed at a non-labelable span. Ordinary playground
controls use existing YADS UI and have visible labels.

## Reproduce verification

Requires Node 24, pnpm 10.30.3, Google Chrome and npm registry access. This
worktree installed its own dependencies with a frozen lockfile, never a symlink.

```sh
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm build
pnpm build-storybook
pnpm test:slider:interactions
pnpm test:slider
pnpm test:slider:registry
pnpm test:slider:storybook
pnpm test:input
pnpm test:input:registry
pnpm test:input:storybook
```

All commands above passed. Browser harnesses allocate kernel-selected loopback
ports and close only their own servers/browsers in finally blocks; they never
reuse or kill foreign listeners. Scratch artifacts use `yads-slider-` prefixes.

- `slider:interactions`: public production-built standalone Slider, no Tailwind
  or site CSS. Computed names/defaults/empty arrays, root ref/class/style,
  controlled change/commit, arrows/Home/End/Page/Shift, bounds/fractional steps,
  mouse track/drag, real Chromium touch drag/release and disabled touch, minimum
  range gap/pointer ordering, crossing defaults, vertical pointer/keyboard,
  RTL/inverted, disabled Tab/pointer/key exclusion, named single/range/disabled
  FormData, unnamed exclusion, native uncontrolled/controlled/external-form reset.
- `slider`: registry schema/dependencies/targets/source isolation; discovered page,
  revision-pinned command/clipboard/resources; actual playground/feedback and
  source copying/expand-collapse; range help/error descriptions; form submission/
  reset; keyboard-scrollable API table; desktop/mobile section focus, active link,
  disclosure/Escape/fresh fragment; light/dark 1440/1024/768/390/320 no overflow.
- `slider:registry`: actual collapsed clipboard modules plus adjusted/range/
  vertical/disabled playground source → real local `shadcn@4.23.1 build/add` into
  a fresh consumer. Checks exact installed files/dependencies and font pin.
  **First runs fresh tsc/Vite production build and the interaction/touch contract
  without any stylesheet, Tailwind or reset.** Then installs explicitly imported
  Button and basic consumer Tailwind utilities (preflight disabled), compiles all
  actual samples and repeats interactions, copied sample behavior, customization,
  focus/font/theme checks and light/dark 1440/390/320 no overflow. Passing scratch
  consumers are removed; set `YADS_KEEP_CONSUMER=1` to retain them.
- `slider:storybook`: nine stories (single, range, disabled, vertical, root-ref/
  keyboard, native form, help/error, playground, fixed Dark) in both themes, all
  play assertions and console errors checked, 1440/390/320 no overflow. Args
  updates are awaited because Storybook changes arrive asynchronously.
- All three existing Input suites passed unchanged, including the real-install
  fresh consumer and nine both-theme stories.

Additional existing shared regressions passed: 43 complete clipboard samples
(typechecked) and theme hydration with saved light/dark/system on the Slider dev
route. Both require an explicit URL; initial no-argument invocations correctly
failed before testing, then were rerun with owned kernel-allocated servers:

```sh
# Run the shared built-docs regression on an owned ephemeral server:
node --input-type=module <<'JS'
import { serveInputArtifact } from './tests/helpers/input-static-server.mjs';
import { execFileSync } from 'node:child_process';
const server = await serveInputArtifact('out');
try { execFileSync('node', ['tests/documentation-samples-smoke.mjs', server.url], { stdio: 'inherit' }); }
finally { await server.close(); }
JS
# Theme regression requires development React. Allocate a loopback port with
# net.createServer().listen(0), close the reservation, launch this worktree's
# next dev --hostname 127.0.0.1 --port <allocated-port>, wait for Ready, then:
node tests/theme-hydration.mjs http://127.0.0.1:<allocated-port>/slider/
# Stop only that owned child after the test.
```

Initial red was the production interaction fixture failing to resolve the
not-yet-implemented Slider (`/tmp/yads-slider-red.log`). Subsequent failures
corrected test assumptions to observed Radix Home/End/disabled serialization,
scoped the form status selector (output also has status role), and awaited
Storybook's asynchronous Args updates; no semantic workarounds were added.

## Visual inspection and delivery boundary

Screenshots: `/tmp/yads-slider-{Light,Dark}-{width}.png`,
`/tmp/yads-slider-playground-{Light,Dark}-{width}.png`,
`/tmp/yads-slider-viewport-{light,dark}-{width}.png`,
`/tmp/yads-slider-consumer-{light,dark}-{width}.png`, and
`/tmp/yads-slider-storybook-{story}-{theme}-{width}.png`.
Browser-rendered desktop and 390/320 light/dark documentation/playground and
Storybook range states were visually inspected, alongside measured overflow.
The page retains Input's shared presentation, clear values, square geometry,
readable controls and visible outlines rather than a new page design.

Active LSP extension diagnostics are unavailable in this worker's tool allowlist;
this is not claimed as a clean LSP run. Editing tools emitted automatic source
checks; actual ESLint (zero warnings) and next typegen/tsc passed. Vite's ignored
use-client warnings in non-RSC builds and Storybook bundle-size warnings are
informational. Next dev generated a managed AGENTS.md block during the theme
regression; that test-only generated change was removed after stopping the owned
server, so no unrelated instructions are committed. Physical touch hardware and screen-reader testing were not run;
Chromium touch input was exercised, not claimed as device/assistive-tech coverage.

The install/source links are pinned to build HEAD. The fresh consumer exercises
the current local registry payload, not an unpublished GitHub revision. Public
GitHub-pinned delivery cannot be verified before publication; no push, PR, merge
or modification to master/other worktrees is authorized. The issue stays open
pending independent review. Shared-file integration points are minimal additions
to registry.json, package.json/lockfile, catalog, catch-all route and install-item
union; other component branches may require combining these additive entries.
