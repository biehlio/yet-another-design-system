# Button documentation

The Button page completes the agreed documentation-parity coverage in #19,
through the playground/frame (#20), comparisons/customization (#21), loading
(#22), direct-anchor composition (#23), and integrated navigation/reference (#24).
Card and the landing visuals are not migrated. Switch now shares the shell and
opening playground pattern (#32); see `switch-documentation.md`. This is coverage/usability
parity, not HeroUI API compatibility or a measured percentage.

The reader journey is introduction/resources → expanded usage playground →
installation → comparisons → loading → links → customization → accessibility →
API/defaults/native attributes. Every section has a direct heading link. A sticky
desktop rail tracks the reading edge; below 1280px, a compact native disclosure
provides the same links, keyboard selection, Escape and destination focus.
Responsive scroll clearance accounts for the navbar and mobile section menu.
Fresh fragments realign once after hydration/fonts settle without undoing reader
interaction. Page-specific CSS keeps the desktop demo 736px wide at the maximum
site width; code/API tables scroll locally and examples wrap on narrow screens.

Resources and installation use the build's Git revision. There is **no configured
hosted Storybook**: the explicitly labelled Storybook setup link leads to the
revision's README instructions, not an invented deployment. Source links lead to
the actual Button implementation and stylesheet. Public resource availability for
an unpublished candidate must be rechecked after publication.

See `button-gallery.md` and `button-links.md` for the installed-example contracts,
and `button-parity-verification.md` for the durable documentation-parity acceptance record.
The separate [shared playground naming correction evidence](button-playground-accessibility.md)
tracks #78's reviewed, revision-specific accessibility results. The separate
[zoom, text resizing and spacing report](button-layout-accessibility.md) records
#79's independently reviewed implementation and clean committed-revision rendered
checks, pending final parent acceptance.
The [focus and contrast implementation report](button-focus-accessibility.md)
records #80's provisional corrections, sequential keyboard evidence and resolved
contrast unknowns, pending independent review and acceptance.
Documentation parity does not establish accessibility acceptance or complete the
bounded Chrome audit.

## Reproduce verification

Requires Node 24, pnpm 10.30.3, `pnpm install --frozen-lockfile`, local Chrome
(the existing smoke-test convention), and npm registry access for the fresh
consumer's dependencies. Build and serve the **current candidate**, not an old
running development server. The ports below are examples: choose free owned
loopback ports (Python port `0` prints an allocated port) and stop your servers
afterward:

```sh
pnpm build
python3 -m http.server 3100 --bind 127.0.0.1 --directory out
# In another terminal:
pnpm test:button:page http://127.0.0.1:3100
pnpm test:button http://127.0.0.1:3100
node tests/button-gallery-smoke.mjs http://127.0.0.1:3100
node tests/button-links-smoke.mjs http://127.0.0.1:3100
pnpm test:button:registry http://127.0.0.1:3100
node tests/button-gallery-registry-consumer.mjs http://127.0.0.1:3100
node tests/button-links-registry-consumer.mjs http://127.0.0.1:3100
pnpm typecheck
pnpm lint
pnpm build-storybook
python3 -m http.server 6106 --bind 127.0.0.1 --directory storybook-static
# In another terminal:
pnpm test:storybook http://127.0.0.1:6106
node tests/button-gallery-storybook.mjs http://127.0.0.1:6106
node tests/button-links-storybook.mjs http://127.0.0.1:6106
pnpm test:smoke http://127.0.0.1:3100 http://127.0.0.1:6106
pnpm test:switch http://127.0.0.1:3100
pnpm test:landing http://127.0.0.1:3100
pnpm test:theme http://127.0.0.1:3100
pnpm test:local
```

`test:button:page` checks the complete keyboard reader journey, all heading/TOC
links, active scroll/history tracking, fresh fragment reloads after hydration,
mobile disclosure/focus/Escape, API/default/native-attribute and resource targets,
completed-status wrapping, keyboard-scrollable API tables and light/dark layouts
at 1440/1024/768/390/320px. Screenshots are
`/tmp/yads-button-page-{Light,Dark}-{width}.png` (full page),
`/tmp/yads-button-page-{opening,api}-{Light,Dark}-{width}.png`, and
`/tmp/yads-button-page-menu-{Light,Dark}-390.png`.

`test:button:registry` creates a disposable Vite consumer from
`tests/fixtures/button-registry`, copies **actual clipboard snippets** from
the collapsed documentation source, builds the current local `registry.json`
with the pinned shadcn CLI, serves that payload over loopback, and runs the real
`shadcn add` command in the fresh consumer. It verifies dependency installation,
`yads-button` and its internal module/CSS targets, TypeScript, Vite and Next/RSC
production builds, escaped text and accessible names (including blank/whitespace
labels with leading/trailing/no icons), loading lifecycle and repeat suppression,
native disabled/form behavior, enabled asChild navigation, full-width/size output,
scoped styling and font in both themes. The Next server page calls
`buttonVariants()` and renders a loading Button through the public installed
module; the shadcn fixture enables `rsc` so the CLI retains client directives.
The Vite consumer deliberately uses neither Tailwind nor site styles.

This is evidence for the **local candidate registry payload**, not proof of a
GitHub-pinned installation of unpublished code. The page retains the existing
GitHub revision installation command. That delivery path can be checked against
the feature revision only after it is published; do not substitute an older
published revision and claim it tested these docs.

Consumer scratch files are retained on failure; set `YADS_KEEP_CONSUMER=1` to
retain a passing consumer as well. Browser screenshots go to
`/tmp/yads-button-docs-*.png` and `/tmp/yads-button-consumer-*.png`.

## Integration interfaces

- `src/components/docs/example-frame.tsx` exports `ExampleFrame` with
  `preview: ReactNode`, `source: string`, and optional `controls: ReactNode`.
  Pass the **complete standalone consumer module**, including imports and all
  example dependencies, as source. The frame handles the six-line collapsed
  excerpt, TSX highlighting, keyboard expansion, full-source copying and honest
  live-region copy feedback. No Button-specific behavior lives in the frame.
- Gallery and link examples can put one frame in each labelled section. Repeated
  frame region/button names are intentional: scope queries to that section.
  Source IDs use `useId`, so multiple frames do not collide. Frame focus rules
  apply only to toolbar/controls, leaving preview components' own focus rings
  intact even while loading text is transparent.
- `src/components/button-playground.tsx` exports `ButtonPlayground`. Its defaults,
  option state, preview and generated source are colocated. Extend all four
  together with rendered-page, Storybook play and fresh-consumer assertions.
  Reset uses the defaults object. Existing defaults
  are secondary/default, “Add item”, no icon, enabled, not loading and intrinsic
  width.
- Icon size forces icon-only output; otherwise placement is none/start/end/only.
  Icon-only names use the entered label. Blank or whitespace-only labels always
  receive the fallback accessible name “Add item”, including leading/trailing
  icons and no icon. `jsxString` generates safe JSX string expressions; do not interpolate
  raw user labels into markup or attributes. Icons are dependency-free inline
  SVG with `aria-hidden`. Full width uses inline style so copied code needs no
  utility CSS.
- `src/components/button-loading-examples.tsx` exports `ButtonLoadingExamples`
  (static `#loading` and interactive `#loading-action` sections) and
  `ButtonLoadingAction` (the same demo used in Storybook). Each frame contains
  a complete consumer module. The simulated request takes 1.5 seconds; a separate
  status region announces pending/completed results without changing the button
  label. Keep these IDs when integrating gallery/navigation work.
- `loading?: boolean` defaults to `false`. Native loading buttons remain
  focusable, expose `aria-busy` and `aria-disabled`, suppress click and Enter/Space
  activation including default form submission, and keep original content in
  layout and the accessibility tree under a decorative CSS pseudo-element
  spinner. Keep content/labels unchanged during pending to retain dimensions/name.
  No content wrapper or additional HTML-forwarding sink is introduced. Explicit
  native `disabled` remains native even when combined with loading. Native
  React `dangerouslySetInnerHTML` keeps its existing caller-trusted opt-in
  semantics through native prop forwarding; this does not sanitize HTML or make
  untrusted markup safe. The consumer checks this compatibility path with a
  fixed trusted literal. Reduced motion stops the spinner. With `asChild`,
  disabled/loading link behavior requires one direct semantic `<a>` child.
  Disabled anchors omit href, expose `aria-disabled` and use `tabIndex=-1`.
  Pending anchors additionally expose `aria-busy`, retain focus and default to
  `tabIndex=0` (respecting an explicit author tabIndex); their href is temporarily
  omitted. Both suppress child and parent click/activation-key handlers.
  Explicit disabled takes precedence for tab order. Arbitrary custom children
  and nested Slot children are not guaranteed safe; use the documented direct
  anchor. Enabled Slot composition remains unchanged.
- Public `src/components/ui/button.tsx` is a server-neutral re-export. Pure CVA
  definitions live in `yads-button-variants.ts`; interactive Button and its props
  live in `yads-button-client.tsx`. Do not mark the public module `use client`:
  that breaks server-side `buttonVariants()` calls. Both internal files are
  registered with matching collision-safe names. Slot behavior lives only in
  the client implementation, preserving this boundary and loading tests.
- `ButtonShowcase` remains a server component. `ButtonComparisons` and
  `ButtonCustomization` let the integrated page place customization after links;
  `ButtonGallery` still combines all eight examples for its existing Storybook
  reference. Their IDs and section names are unchanged. `ButtonReference` is
  server-rendered; only navigation tracking/disclosure and existing demos need
  client state. No documentation platform or route migration is introduced.
- `ShowcaseInstall` accepts an optional snippet and heading: Button and Switch
  omit the snippet because their source lives in the frame and supply linked
  Installation headings. Card retains its defaults, rendering and copy behavior.
- `DocumentationPage` and `PageNavigation` now provide the minimally shared
  Button/Switch shell. Their integration contract and the parameterized fresh
  registry helper are documented in `switch-documentation.md`.
