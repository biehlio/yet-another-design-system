# Button documentation development

Issue #20 supplies the opening playground and preview/source frame for the
Button documentation-parity work in #19. Issue #22 adds native-button loading,
its playground control, static and interactive examples, and installed-consumer
verification. It also fixes #20's blank-label accessible-name review finding.
Issue #23 adds safe direct-anchor composition and pending anchors, plus complete
copyable link examples. See `button-links.md` for its contract and verification.

## Reproduce verification

Requires Node 24, pnpm 10.30.3, installed repository dependencies, local Chrome
(the existing smoke-test convention), and npm registry access for the fresh
consumer's dependencies. Build and serve the **current candidate**, not an old
running development server:

```sh
pnpm build
python3 -m http.server 3100 --bind 127.0.0.1 --directory out
# In another terminal:
pnpm test:button http://127.0.0.1:3100
pnpm test:button:registry http://127.0.0.1:3100
pnpm typecheck
pnpm lint
pnpm build-storybook
python3 -m http.server 6106 --bind 127.0.0.1 --directory storybook-static
# In another terminal:
pnpm test:storybook http://127.0.0.1:6106
pnpm test:smoke http://127.0.0.1:3100 http://127.0.0.1:6106
pnpm test:switch http://127.0.0.1:3100
pnpm test:landing http://127.0.0.1:3100
pnpm test:theme http://127.0.0.1:3100
pnpm test:local
```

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
- `ButtonShowcase` remains a server component and composes the client playground
  with installation. `ShowcaseInstall` accepts an optional snippet: Button omits
  it because its source lives in the frame; Card and Switch still pass theirs
  and retain their existing rendering and copy behavior.
