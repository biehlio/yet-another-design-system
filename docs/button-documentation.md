# Button documentation development

Issue #20 supplies the opening playground and preview/source frame for the
Button documentation-parity work in #19. Loading belongs to #22; no loading
control or Button API changes are included here.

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
`tests/fixtures/button-registry`, copies two **actual clipboard snippets** from
the collapsed documentation source, builds the current local `registry.json`
with the pinned shadcn CLI, serves that payload over loopback, and runs the real
`shadcn add` command in the fresh consumer. It verifies dependency installation,
`yads-button` and CSS targets, TypeScript, a production build, escaped text and
accessible icon-only names, disabled/full-width/size output, scoped styling and
font in both themes. It deliberately uses neither Tailwind nor site styles.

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
  Source IDs use `useId`, so multiple frames do not collide.
- `src/components/button-playground.tsx` exports `ButtonPlayground`. Its defaults,
  option state, preview and generated source are colocated. A loading worker
  should extend all four together, then extend rendered-page, Storybook play and
  fresh-consumer assertions. Reset uses the defaults object. Existing defaults
  are secondary/default, “Add item”, no icon, enabled and intrinsic width.
- Icon size forces icon-only output; otherwise placement is none/start/end/only.
  Icon-only names use the entered label, falling back to “Add item” for blank
  labels. `jsxString` generates safe JSX string expressions; do not interpolate
  raw user labels into markup or attributes. Icons are dependency-free inline
  SVG with `aria-hidden`. Full width uses inline style so copied code needs no
  utility CSS.
- `ButtonShowcase` remains a server component and composes the client playground
  with installation. `ShowcaseInstall` accepts an optional snippet: Button omits
  it because its source lives in the frame; Card and Switch still pass theirs
  and retain their existing rendering and copy behavior.
