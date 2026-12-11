# #79 clean committed implementation validation

**All required #79 slice checks passed; parent final acceptance pending.**
Overall #77 remains **audit incomplete**; comprehensive focus-obscuration and
whole-page contrast outcomes are not established by this slice.

## Exact provenance

- Fixed baseline: `b777cbd6b8fa0994fc03a6779dd88415bfd45ba0`.
- Tested implementation A: `c58e6215a919294f7ba1ed47700686a72a30cc82` on
  `fix/button-accessibility-audit`. Every command began and ended with a clean
  worktree/index at A. `release.json` and release/install/source metadata pin A.
- A preserves all 258 reviewed candidate file contents/modes; see
  `precommit-verification.json`, `reviewed-blob-manifest.json` and `reviews.md`.
- This directory and final report status are added afterward in a parent-approved
  **evidence-only B**, not a built/tested B. Identify B with
  `git log -- docs/evidence/button-layout-79/committed-final/README.md`.
  `evidence-only-paths.txt` and `runtime-tree-parity.json` enumerate B's docs-only
  additions and prove unchanged non-documentation objects/modes relative to A.
- Earlier evidence one directory above remains explicitly provisional; it is not
  substituted for these clean-A results. No runtime code changed after review.

## Final serial outcomes

`commands.jsonl` gives exact arguments, switches, UTC times, exit status, actual
HEAD and clean-start/end assertions. All **14 commands passed once**, with no
behavioral failure or retry-to-green:

1. Release build: lint, strict typecheck, six local and five release tests,
   Next production export, 33 registry builds and exact A pin verification.
2. Showcase: 12 layouts in light/dark, actual 100/200/400% Chrome browser zoom,
   separate 200% Chrome text preference and exact WCAG spacing conditions.
3. Fresh ordinary-label registry consumer: actual shadcn@4.23.1 installation,
   independent TypeScript/Vite/Next-RSC builds, 12 layouts; six variants × four
   sizes and representative native/loading/link/form behavior.
4. Separate fresh default escaping-label consumer, with original contracts and
   standalone builds. Its adversarial unbreakable label is not a reflow pass.
5. Shared choices: 27 built-page consumers / 50 choices in both themes.
6–9. Button documentation, full page, gallery and composed links regressions.
10. Shared-shell Switch full page regression.
11. Scoped naming axe: 20 scans, zero violations **and zero incomplete results**.
12. Homepage contracts: 18 tests, including isolated preview/no-local-out flow.
13. Release check: exact A revision pin confirmed.
14. Chrome Settings visible Page zoom 100/200/400% assertions, plus 32px text
    preference readback (displayed as Custom), screenshots retained.

`logs/*.json` contains complete output encoded as JSON to preserve upstream bytes
without whitespace exceptions. `run-committed-check.py.txt` refuses an existing
output filename, verifies exact A and a clean tree, and records each exit status.
The owned-server runner closes its server before the next flow. Each test closes
its browser; the consumer preview's process group is terminated and awaited.
`cleanup.json` confirms no owned executable remains. No unrelated process stopped.
A disclosed packaging-only process-inspection false positive did not rerun tests.

## Artifacts and reproduction

- `showcase/` and `consumer/`: 24 per-layout `result.json` files, real preference
  readbacks, independent dimensions/DPR/fonts, rendered trees and screenshots.
- Root `settings-*.png`: actual Chrome Settings controls after reload. Root font
  is unchanged under browser zoom, unlike the separately verified text preference.
- `installed/`: actual fresh installed main, stylesheet, dependency/lock snapshot
  and candidate Button registry payload; no site stylesheet or Tailwind.
- `axe/`: individual scoped rule results/screenshots, not whole-page contrast.
- `reviews.md`: both independent axis conclusions, limits and authorization.
- Runner/settings sources retained as `.txt`; existing production-built showcase
  and registry-consumer tests remain the public seams, not a new internal API.

Reproduce using the commands in `commands.jsonl`, adapting evidence output paths
and the absolute owned-server runner import to the current checkout. Do not reuse
an unrelated development server. See the main report for the exact real-zoom,
text-preference, four-property spacing and table/code local-scrolling procedures.

macOS arm64, Node 24.10.0, pnpm 10.30.3, Next 16.4.6, Playwright Core 1.65.2,
Google Chrome headless 158.0.8127.108, shadcn 4.23.1 and axe-core 4.14.1;
final checks December 9, 2026 UTC.

Selected final images were inspected: light 200% text sidebar, light 400% spacing
controls/API final columns, installed light 400% spacing native/link/form controls,
and visible Chrome 400% Settings control. These confirm the specific layout
observations, not comprehensive focus-obscuration/contrast or speech behavior.

Real screen readers, other browsers, native Windows High Contrast, OS magnification,
arbitrary consumer CSS/content, production deployment and published GitHub delivery
remain unverified. DOM exposure does not verify spoken announcements. This is not
WCAG certification/conformance or documentation-parity acceptance. No parent edit,
merge, push or PR occurred; no later-ticket implementation is included.
