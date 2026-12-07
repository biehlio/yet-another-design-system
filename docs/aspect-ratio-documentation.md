# Aspect Ratio (#76)

Aspect Ratio wraps Radix Aspect Ratio 1.2.1 without decorative styling. Its only
layout-specific prop is `ratio` (width / height), defaulting to 1. Callers must
supply a positive finite number; zero, negative, NaN and Infinity are unsupported,
not clamped or validated by the primitive. The documentation validates custom
input before passing it. Very small positive ratios can produce very tall frames.

## Delivery and documentation contract

The independent registry item installs **one file**, `yads-aspect-ratio.tsx`,
and `@radix-ui/react-aspect-ratio@1.2.1`. React is the consumer’s prerequisite.
No stylesheet, font, other YADS component, utility, Tailwind, reset, theme provider,
Next Image, network media service or responsive-media framework is required.
A layout-only frame has no typography or color policy: consumer children inherit
consumer typography and theme. No surface, radius, cropping or overflow clipping
is added. YADS square geometry therefore needs no decorative CSS dependency.

Radix renders a relative outer div, width:100%, padding-bottom:100/ratio%, and
an absolute inner div with zero inset. The external parent supplies usable width;
height alone does not establish it. The wrapper reserves height and naturally
updates on ratio or parent width changes. Native props/events, classes, styles
and the forwarded ref target **the inner div**, not the sizing wrapper. Radix
writes positioning/insets after consumer style. Use an external width/maxWidth
and min-width:0 where appropriate in flex/grid; do not size the inner ref target
with width, height, margins or position overrides. `asChild` replaces only the
inner element with one prop/ref-forwarding child and keeps the wrapper. The
public ref type remains HTMLDivElement, not polymorphic inference.

The Input-standard DocumentationPage / ExampleFrame / navigation / API shell
contains:

- A real ratio/parent-width/media-fit playground, including positive custom
  numbers and explicit invalid-edit retention. Reset restores 16:9, full width
  capped at 480px and contain. Compact is 240px capped at 100%. Copy preserves
  the rendered state, not invalid draft input.
- Default square and decorative media, a local Save chart pressed-state button,
  and custom 7:5 asChild/ref/native-prop composition. Four complete clipboard
  React modules include client boundaries, self-contained fixtures and ordinary
  layout/media CSS. They run without site styles, even when copied collapsed.
- Pinned source, Storybook setup and install command. No hosted Storybook or
  component stylesheet is claimed. Resource/command pins use the build Git HEAD.
- Consumer-owned meaningful vs empty alt text, ordinary video/caption/controls
  guidance, keyboard/focus, bounded content/zoom/overflow limits and accurate
  wrapper/ref/native API documentation.

The chart is a deterministic local SVG calibration fixture, not a network image
or an invented photograph. Contain preserves the entire image; cover deliberately
crops by consumer request. No simulated video playback is shown. Interactive
content toggles local state only. Aspect Ratio adds no semantics, keyboard
behavior, form integration or focus stop. Media semantics remain consumer-owned.
Fixed ratios are not suitable for unbounded text; use natural flow when needed.

Catalog, route, sidebar, install and homepage discovery include Aspect Ratio.
Only Layout & content gains membership and its purpose, “Reserve a width-based
frame for media.” Other category memberships/search/history remain unchanged;
UI counts derive from catalog metadata. Homepage regression expectations include
Aspect Ratio without hard-coding the overall count.

## Serial verification

Use Node 24, pnpm 10.30.3 and Google Chrome. Install this worktree’s dependencies.
Commit before final builds so resources identify the exact checked HEAD. Do not
overlap builds/tests or reuse existing browser/server listeners.

```sh
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm build
pnpm build-storybook
pnpm test:aspect-ratio
pnpm test:aspect-ratio:registry
pnpm test:aspect-ratio:storybook
pnpm test:landing
pnpm test:landing:target
pnpm test:input
pnpm test:input:registry
pnpm test:input:storybook
pnpm test:avatar
pnpm test:avatar:registry
pnpm test:avatar:storybook
pnpm test:release
pnpm release:check
```

- Smoke checks registry schema/file closure/isolation, exact HEAD installation
  and resources/clipboard, complete modules, accessible media, default/square/
  wide/portrait/custom dimensions (within 1px), dynamic ratio/parent resizing,
  invalid-edit retention, consumer contain/cover, Enter/Space child interaction,
  visible unclipped focus, API tables, section navigation/active link/fragments
  and light/dark 1440/1024/768/390/320px layouts.
- Fresh registry consumer copies **actual clipboard modules**, all 16 preset /
  width / fit configurations, custom 1.25 and invalid-retained 1.25. Real pinned
  shadcn add installs the local payload into an isolated configured fixture.
  Dependency and file sets are exact. Fresh TypeScript includes expected errors,
  followed by Vite production build with no Tailwind/reset/site CSS/font/provider.
  Browser checks object and callback refs/cleanup, asChild/native props/events,
  actual inner vs outer targets, dimensions/dynamic changes/resizing, native
  child focus/interaction, loaded images and consumer-owned light/dark styles.
- Storybook covers 11 stories in both themes: default, square, wide, portrait,
  custom, dynamic, decorative media, interactive content, composition, playground
  and dark. Play assertions exercise dynamic dimensions, keyboard/pressed state
  and refs; browser tests measure every width and verify unclipped focus.

Each test owns one browser and one kernel-allocated loopback server, closed in
finally. Registry testing multiplexes docs/registry/consumer roots through its
single listener. Passing scratch consumers are removed unless
`YADS_KEEP_CONSUMER=1`; failures are retained. Evidence/logs and inspected captures
are in `/tmp/yads-aspect-ratio-evidence/`. Reviewer artifacts are file-only in
`/tmp/yads-aspect-ratio-review/`. Active TypeScript language-service diagnostics
supplement actual ESLint/typecheck when extension LSP access is unavailable;
no extension LSP sweep is claimed.

## Boundaries

Local tests verify the candidate registry payload and built pins, not delivery
of an unpublished GitHub revision or hosted deployment. Chrome-only browser
coverage does not establish cross-engine or physical assistive-technology
verification. Legacy release:check targets Button/Card/Switch; Aspect Ratio adds
its own exact-HEAD checks and landing covers all catalog destinations. Storybook
bundle-size and Vite ignored-use-client warnings are informational. Final actual
command results, hashes and visual observations are kept externally rather than
invented as documentation claims. No master merge, push, PR or issue closure is
part of worker delivery.
