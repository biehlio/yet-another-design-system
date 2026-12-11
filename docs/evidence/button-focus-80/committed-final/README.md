# #80 clean committed implementation validation

**Both independent review axes approved; all required #80 slice checks passed.
Parent final acceptance pending.** Overall #77 remains **audit incomplete**; this
is not the remaining #81 final-audit work or general WCAG conformance.

## Exact revision and tree

- Fixed baseline: `3af9c00df1e9e8244614ea4b539bc41aebabbfd3`.
- Tested implementation A: **`f37f469d5ca56b9e36f1d5d529f2908e045c7952`**,
  branch `fix/button-accessibility-audit`. Every command began and ended with clean
  worktree/index at A. Export, release/install/source pins identify A.
- All 1,139 reviewed file contents/modes/paths are identical in A. Full binary diff
  SHA-256 was `7f14fc43869610addd479b6d12bf5f6edca62361228bfd32293b4f81b12287e4`.
  See `reviewed-files.json`, `review-bundle.json`, `precommit-verification.json`
  and `reviews.md`. Optional Standards cleanup was not applied after review.
- This directory and the updated report are committed afterward in approved
  **evidence-only B**, not a built B. Find B using
  `git log -- docs/evidence/button-focus-80/committed-final/README.md`.
  `evidence-only-paths.txt` and `runtime-tree-parity.json` prove docs-only changes
  and identical non-documentation objects/modes. Do not relabel clean-A results B.
- Earlier evidence one directory above is historical provisional working-tree
  evidence. It retains both original red results and the qualified original
  disclosure classification. No source or test changed after review.

## Final serial outcomes

All **17 commands passed once**, serially, with no failures or retry-to-green.
`commands.jsonl` records arguments, UTC times, exit statuses, HEAD and clean
worktree/index before/after. Full stdout/stderr is JSON-encoded in `logs/`.

1. `pnpm release:build`: lint, strict typecheck, six local/five release tests,
   production export, all 33 registry items, exact A pin check.
2. Showcase sequential focus: light/dark × desktop 1280px, viewport 390px, actual
   Chrome 200% and 400% zoom. 148 controls at desktop, 99 otherwise; no entirely
   obscured sampled control, no trap. Menu selection/exit, disclosure traversal,
   heading destination painted indicator, loading focus/name/state are verified.
3. Contrast: all original 25 mapped nodes per theme resolved (light 16.02:1,
   dark 15.10:1); no unresolved outcomes. Raw whole-page axe incompletes remain
   21 initial/four dynamic nodes per theme; zero violations. Measurements resolve
   those unknowns, not an inaccurate claim of an axe-only automated pass.
4. #79 showcase regression: 12 layout/text-size/exact-four-property-spacing cases.
5. Fresh real shadcn@4.23.1 consumer: standalone TypeScript/Vite/Next-RSC builds,
   six variants × four sizes, 12 layout cases, eight sequential focus layouts,
   representative normal/hover/focus/icon contrast and native/loading/link/form
   contracts without site stylesheet or Tailwind.
6. Separate fresh consumer: unchanged adversarial escaping-label contract and
   standalone builds; no claim that its unbreakable text passes reflow.
7. Shared choices: 27 rendered consumers / 50 choices, both themes.
8. Scoped naming axe: 20 scans, zero violations **and zero incompletes**.
9–13. Button docs/page/gallery/links and shared-shell Switch page regressions.
14–15. Fresh gallery/link registry consumers and standalone builds.
16. Homepage contracts and browser/history flows, exact A artifact.
17. `pnpm release:check`: exact A export revision pins.

Actual browser zoom is set through Chrome Appearance preferences, verified after
Settings reload by the selected 200%/400% control, preference readback, fixed outer
width 1280, inner width 640/320, DPR 2/4, visual viewport scale 1, unchanged root
16px and Button 14px. **390px is explicitly viewport emulation, not zoom.**
Each focus case retains its Settings screenshot and `environment.json`.

`summary.json` indexes focus counts, partial sampling, painted destination pixel
counts, per-theme original contrast outcomes, naming scans and layout cases.
Partial viewport/local-scroll clipping is not incorrectly treated as an AAA
failure: the AA check is not-entirely-obscured. Historical disclosure classification
remains qualified by W3C Note 2; the corrected tested flow needs no exception.
The independent 2.4.7 zero-paint red/green evidence remains one directory above.

## Durable evidence and reproduction

- `showcase/`, `consumer-focus/`: actual sequential order, focus geometry/hit tests,
  screenshots, menu/disclosure/native transitions, loading and zoom corroboration.
- `contrast/`: full raw initial/dynamic axe JSON, all mapped per-node measurements,
  raster corroboration/screenshots, explicit empty unresolved lists; variant and
  focus-ring measurements on the tested backgrounds, not arbitrary consumer CSS.
- `layout/`, `consumer-layout/`: prior-slice regressions including genuine zoom,
  separate 200% Chrome text preference, exact WCAG spacing and local table scroll.
- `naming-axe/`: complete individual scoped scans, not aggregate scores alone.
- `installed/`: fresh actual CLI payload and consumer source/config/lock snapshots.
  Consumer files have an archival `.txt` suffix only to keep root TS/lint globs
  from compiling a second app. Remove only that suffix to reconstruct; actual
  installed `vite.config.mjs` is included. Build-output hashes are retained.
- `build-artifacts.json`: exact A release marker and complete export hashes.
- `procedures/`: exact external serial runner, owned-server wrapper and collector
  source, archived as text. `run-committed.py.txt` refuses log overwrites and
  validates clean A before/after every command. These are not internal test APIs.

Reproduce commands from `commands.jsonl`, adapting evidence destinations and the
owned-wrapper import to the current checkout. Build the exact source revision
first. Never borrow an unrelated server. Existing tests own and close their
browsers/static servers; consumer preview groups are terminated and awaited.
`cleanup.json` found no matching owned processes. No unrelated process stopped.
No later-ticket code, issue edits, merge, push, PR or deployment was performed.

macOS arm64, Node 24.10.0, pnpm 10.30.3, Next 16.4.6, Playwright Core 1.65.2,
installed Chrome headless 158.0.8127.108, axe-core 4.14.1 and actual shadcn 4.23.1;
clean-A checks ran December 9, 2026 UTC. `manual-inspection.json` records selected
final images actually viewed, not a replacement for the full per-check evidence.

Real screen readers/speech, other browsers, native Windows High Contrast, OS
magnification, arbitrary consumer backgrounds/CSS/integrations, production and
published GitHub delivery remain outside scope/unverified. DOM/state/tree exposure
is not spoken output. Documentation parity remains distinct from accessibility
acceptance. Required remaining audit work must not be called passed by this slice.
