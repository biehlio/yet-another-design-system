# Avatar documentation (#64)

Avatar is an independent Radix image/fallback composition. `/avatar/` uses the
Input-standard `DocumentationPage`, `PageNavigation` and `ExampleFrame`: resources
→ image lifecycle playground → pinned installation → decorative identity beside
text → CSS sizing/cropping → accessibility → API and limitations. The shared
shell and design are unchanged; no existing primitive was edited.

## Delivery and semantics

- `src/components/ui/avatar.tsx` exports `Avatar`, `AvatarImage`, `AvatarFallback`
  and their corresponding `*Props` types, derived from Radix. Default native
  span/img/span props, event handlers, classes/styles and real DOM refs forward.
  Each part retains Radix `asChild`; custom children must forward props/ref.
  Image and fallback refs detach/attach as their nodes unmount/mount.
- Exactly two registry files: `@ui/yads-avatar.tsx` and
  `@ui/avatar.module.css`. Complete dependencies are pinned
  `@radix-ui/react-avatar@1.3.1` and
  `@fontsource-variable/jetbrains-mono@5.3.0`; the font is imported automatically.
  No `cn`, other primitive, Tailwind, reset, global token, site CSS or provider
  is required. No parallel Table/Separator dependencies were introduced.
- YADS geometry is square: default 40px root, 14px monospaced fallback. Image and
  fallback fill the root. Images use `object-fit: cover`; consumers own dimensions
  and crop position through native className/style. The 72px customization frame
  copies its complete CSS recipe, including objectPosition.
- Standalone is light. Native CSS `@scope` supports nearest explicit nested/live
  `.dark`/`.light` and `[data-theme="dark"/"light"]` boundaries. Explicit data-theme
  wins over a conflicting class. Dark theming requires @scope (Chrome/Edge 118+,
  Safari 17.4+, Firefox 146+); older browsers keep the light base.
- Radix preloads `src`, forwarding crossOrigin/referrerPolicy to its preloader;
  only successful load mounts the DOM img. Missing/broken src shows an eligible
  fallback. Source changes recover without remounting and detach obsolete load
  listeners. Status callback is Radix state, not native load/error or progress;
  cached images can skip loading, and no initial idle callback is guaranteed.
  Native img events concern the rendered img, not failed preloads. srcSet/sizes,
  loading/decoding forward to the rendered img but do not drive the src preloader.
- Fallback delay is eligibility measured from fallback mount, not a timeout,
  image display delay or per-source retry timer. Once elapsed, it is not reset by
  source changes or changing delayMs. The playground explicitly remounts when
  changing delay or pressing Remount avatar. Reset restores the local portrait,
  zero delay and meaningful identity. No request framework, image service, group,
  overflow counter, automatic initials, size variants or focus API is added.
- Meaningful portrait alt and fallback role=img/aria-label use the same full name.
  Only one is exposed at steady state. Initial delay can leave a naming gap:
  important identity should remain in adjacent text or a separately named native
  control. The composition example hides the whole decorative Avatar, uses empty
  image alt and retains the visible name, with no duplicate announcements.
  Avatar adds no role/live region, loading announcement or Tab stop itself.
- All three collapsed frames copy full independent React modules. Playground
  source serializes the current source, delay and identity, safely including
  escaped user strings. Native buttons/input and inline layout in copied modules
  require no additional registry items. Diagnostic status text is not live.

Primary behavioral reference: https://ui.shadcn.com/docs/components/avatar
(fetched directly). Supervisor-provided shadcn MCP metadata summarized one
registry:ui file using cn and radix-ui; this was a summary, not a complete audit.
Its new-york-v4 demo composes Avatar > AvatarImage (GitHub source, @shadcn alt)
plus AvatarFallback CN; another fallback example uses ER. YADS preserves the
Radix behavior/composition, not GitHub/network correctness dependencies, rounded
geometry, group/overflow APIs or Tailwind 4 classes. Local illustrative SVG data
images and invalid image data make examples self-contained. The frontend skill
was read; its landing-page redesign workflow does not replace the shared docs
layout. No MCP or LSP extension is available in this worker's tool allowlist;
actual ESLint and `next typegen && tsc --noEmit` supply source diagnostics.

## Reproduce verification

Requires Node 24, pnpm 10.30.3, Google Chrome and registry access for the fresh
consumer. Install this worktree's own dependencies, never a node_modules symlink.

```sh
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm build
pnpm build-storybook
pnpm test:avatar
pnpm test:avatar:registry
pnpm test:avatar:storybook
pnpm test:input
pnpm test:skeleton
node --test tests/release.test.mjs
```

All gates above pass. Browser/clipboard suites run serially, use only their own
artifacts and kernel-allocated loopback listeners, and close browsers/servers in
finally blocks. No other listener is reused or killed.

- `test:avatar`: registry schema and two-file/dependency closure, source isolation,
  navigation discovery, HEAD-pinned command/clipboard/resources, all full sample
  frames, meaningful vs decorative names, delay/remount/reset, cover-cropping and
  dimensions, keyboard API table, desktop active sections/fresh fragment alignment,
  mobile destination focus/disclosure/Escape, and light/dark
  1440/1024/768/390/320px non-overflow layouts.
- `test:avatar:registry`: actual clipboard modules from all three frames plus
  error/missing/delayed/decorative and escaped-source states; real local candidate
  `shadcn@4.23.1 add` into a fresh React/Vite consumer. Checks exactly two installed
  files and only expected dependencies, runs fresh TypeScript (including expected
  type errors) and Vite production builds, without Tailwind/reset/provider/site
  CSS or manual font setup. Chrome verifies root/image/fallback refs, native props,
  image/root events, callback cleanup, Tab exclusion, independently named native
  control, inherited asChild, crop/sizing, copied examples and font loading.
  Nested/conflicting/root/live theme scopes and unrelated token isolation pass;
  light/dark 1440/390/320px layouts fit. Passing scratch consumers are removed;
  set `YADS_KEEP_CONSUMER=1` to retain them. Failures are retained.
- `test:avatar:storybook`: eleven stories in both themes with completed play
  assertions, full lifecycle/ref examples, fallback ER, delayed fallback,
  decorative identity, sizing/cropping, nested themes, playground and fixed Dark.
  All fit 1440/390/320px.
- All three suites exercise success → error/missing → loading → success, stale
  source completion cancellation and recovery, delayed fallback → image and
  error after elapsed delay, in both light/dark at desktop and 320px. Held loading
  uses a same-origin route fulfilled from in-process SVG data; no external image
  server/GitHub request is used. Tests release every held response in finally.
- Existing Input/Skeleton smoke gates pass unchanged. Release unit tests: 5 pass.

Screenshots: `/tmp/yads-avatar-{Light,Dark}-{width}.png`,
`/tmp/yads-avatar-lifecycle-{Light,Dark}-{1440,320}-{success,error,loading,delay}.png`,
`/tmp/yads-avatar-consumer-{light,dark}-{width}.png`,
`/tmp/yads-avatar-consumer-lifecycle-{light,dark}-{1440,320}-{success,error,loading,delay}.png`
and `/tmp/yads-avatar-storybook-{story}-{theme}-{width}.png`.
Desktop dark, 320px light, 320px fresh dark consumer and 320px Storybook captures
were visually inspected. The square geometry, readable controls and shared shell
remain consistent with existing docs. Consumer dark mode deliberately affects
only component scopes, not the fixture's unstyled white page.

Initial Storybook play assertions ran before the image preload completed. They
now explicitly wait for loaded attributes/status rather than assuming cached
images are synchronous; all suites pass without a component workaround.
Storybook optional MDX/bundle-size warnings, Vite ignoring `use client` in a
non-RSC consumer and pnpm ignored esbuild install scripts are informational;
both actual production builds succeed.

## Publication boundary

Commit and rebuild before verifying HEAD-pinned command/resources. The fresh
consumer verifies the current candidate registry payload, not an unpublished
GitHub revision. Public pinned resources/installation require publication and
remain unverified. No push, master merge, PR or issue closure is part of this
work. No hosted Storybook is configured; its resource honestly links to setup.
Google Chrome assertions and visual inspection are not a cross-browser or manual
screen-reader audit. @scope support is documented, not polyfilled. Independent
fresh review remains required before acceptance.
