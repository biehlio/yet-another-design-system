# Switch documentation parity: integrated verification (#36)

Scope: #26's YADS documentation coverage/usability, not HeroUI API or visual
parity. Code candidate: `742a59a10a898e1555d9291d31f19ae7a4626301`, based on
integrated `ed2c19a1fb671dc716282e8ff2ea3cda6b6be6e1`. No Switch implementation,
public API, stylesheet/palette, shared shell, Button, Card or landing changes.
This record supersedes the #32-only completion record; focused evidence remains
in [playground](switch-documentation.md), [gallery](switch-gallery-documentation.md),
[forms](switch-forms.md) and [reset](switch-reset.md).

## Reader journey and test seams

Introduction/resources → controlled playground → installation → state/label/
ownership/group/customization recipes → native submission/required/reset/external
forms → accessibility → API/types/defaults/limits. All 18 existing/new anchors
are stable, linked and included in desktop/mobile navigation. Detailed playground
defaults moved to the reference; the default live switch fits within the opening
320×900 viewport. No sizes, variants, thumb/group API or children/asChild recipe
was introduced.

Approved public seams: rendered documentation, focused Storybook interactions and
actual clipboard modules in a fresh registry consumer. The reference test first
failed on the missing Switch props region (`/tmp/yads-36-reference-red.log`).
Targeted page/typecheck/lint checks and the expanded installed consumer passed
before committing. The complete candidate suite below is the final integration
gate, not inferred from source inspection.

`switch-page-smoke` now checks every TOC target, desktop keyboard links, backward/
forward history across every section, passive active tracking, fragment reloads,
all mobile keyboard destinations, Escape/focus, pinned resources, API/limits,
contained long text/code and keyboard-scrollable tables. Both themes run at
1440/1024/768/390/320. Real form journeys run together at 390px, including native
submission/omission, required invalid/valid focus/feedback, both reset owners,
external validation/submission/reset, ID references and playground isolation.
Existing scoped playground checks still cover configuration/copy/expand/reset.

`switch-registry-consumer` now copies all 13 gallery/form modules **plus** configured,
disabled and blank/whitespace playground modules through the actual collapsed
frame clipboard. All mount together, with two copies of every gallery/form recipe.
The existing shared `withFreshRegistry` performs real shadcn@4.23.1 local delivery,
dependency/artifact checks, TypeScript, Vite and Next/RSC production builds. Browser
checks cover unique IDs/references, repeated-instance state/label/form isolation,
real FormData/validation/reset, gallery ownership, customization and scoped geometry/
palettes without site CSS. Focused consumers remain independent regression gates.

## Exact final commands

Owned loopback servers: exported `out` at `http://127.0.0.1:51361`,
`storybook-static` at `http://127.0.0.1:51362`, and a **separate development React**
Next server at `http://127.0.0.1:51363`. All commands run in this worktree.
**Result: all 38 final commands passed**, on the committed/rebuilt code candidate.
Storybook exercised 34 stories in both themes; local launcher checks passed 6/6.
The normal and explicit minimum-1.3.3 reset consumers both passed. Production
static export and Storybook builds, every consumer build and the separate dev
hydration checks passed. Only existing non-blocking install/build advisories
(ignored esbuild scripts, Vite client directives and Storybook chunk sizes) were
reported. The exhaustive suite ran once; no runtime/source changes followed it.

```sh
pnpm install --frozen-lockfile
pnpm typecheck
pnpm lint
pnpm build
pnpm build-storybook
# Static servers: python3 -m http.server PORT --bind 127.0.0.1 --directory DIRECTORY
# Development: node_modules/.bin/next dev --hostname 127.0.0.1 --port 51363
DOCS_URL=http://127.0.0.1:51361
STORYBOOK_URL=http://127.0.0.1:51362
DEV_URL=http://127.0.0.1:51363
for test in switch-docs-smoke switch-page-smoke switch-smoke switch-gallery-smoke switch-forms-smoke switch-reset-smoke; do
  node "tests/$test.mjs" "$DOCS_URL"
done
for test in switch-registry-consumer switch-gallery-registry-consumer switch-forms-registry-consumer switch-reset-registry-consumer; do
  node "tests/$test.mjs" "$DOCS_URL"
done
RADIX_SWITCH_VERSION=1.3.3 node tests/switch-reset-registry-consumer.mjs "$DOCS_URL"
for test in storybook-smoke switch-gallery-storybook switch-forms-storybook switch-reset-storybook button-gallery-storybook button-links-storybook; do
  node "tests/$test.mjs" "$STORYBOOK_URL"
done
for test in button-page-smoke button-docs-smoke button-gallery-smoke button-links-smoke button-registry-consumer button-gallery-registry-consumer button-links-registry-consumer landing-smoke light-theme dark-theme; do
  node "tests/$test.mjs" "$DOCS_URL"
done
node tests/demo-smoke.mjs "$DOCS_URL" "$STORYBOOK_URL"
pnpm test:theme "$DEV_URL"
pnpm test:theme "$DEV_URL/switch/"
pnpm test:theme "$DEV_URL/button/"
pnpm test:local
git diff --check
```

Logs: `/tmp/yads-36-suite.tsv` records each expanded command/result;
`/tmp/yads-36-final-<test-or-build-name>.log` contains individual output;
`/tmp/yads-36-suite-run.log` contains the combined summary. Earlier targeted logs:
`/tmp/yads-36-reference-green.log`, `/tmp/yads-36-integrated-consumer-targeted.log`,
`/tmp/yads-36-typecheck-targeted.log`, `/tmp/yads-36-lint-targeted.log`.

After the evidence-only documentation commit, `pnpm build` refreshes the displayed
revision to that final HEAD (log `/tmp/yads-36-final-pin-build.log`). A direct
Playwright clipboard/resource check compares the install selector and all three
resource links to `git rev-parse HEAD`; `/tmp/yads-36-final-pin-check.log` records
the result. The full runtime gate above belongs to the unchanged code candidate,
not a claim of remote delivery. Owned docs/Storybook/dev servers are stopped;
Next dev's generated AGENTS block is restored, with no AGENTS diff. No files are
left staged.

## Screenshots and review

Reproducible captures generated by the commands above:

- `/tmp/yads-switch-page-opening-{light,dark}-{1440,1024,768,390,320}.png`
- `/tmp/yads-switch-page-{light,dark}-{1440,1024,768,390,320}.png`
- `/tmp/yads-switch-reference-{light,dark}-{1440,1024,768,390,320}.png`
- `/tmp/yads-switch-consumer-{light,dark}-{1280,390,320}.png`
- Gallery, forms, reset and Storybook detail captures retain the filenames in
  their focused verification records linked above.

Visually reviewed final opening light/320 and dark/390; API dark/320 and light/1440;
controlled-reset documentation dark/320; and repeated reset/external consumer dark/320.
Additional manual viewport captures `/tmp/yads-36-api-reading-desktop.png` and
`/tmp/yads-36-api-reading-mobile.png` show the reference opening and horizontally
scrolled description column. Inspection identified overly narrow description cells
in the initial table; Switch-only column widths now keep prose readable within
horizontal table scrolling, without altering shared Button styles. Headings, focus,
labels and form results wrap without document overflow. Consumer surroundings are
intentionally unstyled: only Switch carries its scoped dark palette.

## Remaining boundaries

- Local candidate delivery is **not** remote GitHub delivery. No revision was
  pushed, no remote install/resource availability verified, and no tracker,
  deployment, master merge or other worktree changed. After publication the parent
  must rebuild and verify the exact displayed full SHA with
  `pnpm test:switch:registry "$DOCS_URL" "biehlio/yet-another-design-system/switch#FULL_PUBLISHED_40_CHARACTER_SHA"`
  and check its three revision-pinned resource URLs. Storybook is honestly a setup
  link; no hosted instance is claimed.
- Registry range remains `@radix-ui/react-switch@^1.3.3`; repository resolution is
  1.4.1. Reset/external recipes have tested minimum 1.3.3 evidence, not certification
  of every intervening/future version. #35's negative 1.3.2 boundary and upstream
  canceled-reset 1.4.1 evidence remain in `switch-reset.md`; no unasked repair.
- Normal uncanceled resets only; controlled parents must accept requests.
  Stable mounted form owners/IDs only: missing/dynamically replaced owners or
  changing associations are not supported recipes. Browser evidence is Chrome,
  not a cross-browser or screen-reader audit.
- Self-review against AGENTS/CONTEXT, #26 and #36 found no scope/standards blockers.
  Independent final review and public pinned installation remain parent-owned.

## Final acceptance: independent bbb36f6 validation and harness cleanup

This section supersedes the earlier pending-publication/review status above.
Independent clone evidence in
`/tmp/yads-switch-final-validation-bbb36f6/REPORT.md` verifies **38/38 integration
gates** for `bbb36f62ab123fcd23bd17283b54ce551b54975a`, including real public
GitHub-selector delivery of all 13 clipboard gallery/form modules, the exact
rendered `pnpm dlx shadcn@4.23.1 add` command in a separate fresh fixture,
byte-identical installed Switch/CSS artifacts, and HTTP 200 for all three rendered
revision-pinned resource links. The full suite and public-delivery evidence belong
to **bbb36f6**, not the subsequent cleanup revision; product code is unchanged.
Independent Spec review reported **0 issues**. The Standards P2 duplicated fixture
scaffolding finding is now fixed by `tests/helpers/switch-consumer-scaffold.mjs`:
only the four common Vite/Next file writes moved; clipboard collection,
`examples.tsx` composition, assertions and fresh-registry lifecycle remain intact.

Cleanup validation passed against the validator-owned, already-built bbb36f6 docs
at `http://127.0.0.1:60029` (read-only use; no rebuild or server shutdown):

```sh
pnpm lint
for file in tests/helpers/switch-consumer-scaffold.mjs tests/switch-{forms-,gallery-,reset-,}registry-consumer.mjs; do
  node --check "$file"
done
for test in switch-registry-consumer switch-gallery-registry-consumer switch-forms-registry-consumer switch-reset-registry-consumer; do
  node "tests/$test.mjs" http://127.0.0.1:60029
done
RADIX_SWITCH_VERSION=1.3.3 node tests/switch-reset-registry-consumer.mjs http://127.0.0.1:60029
git diff --check
```

All four local fresh consumers and the explicit 1.3.3 reset consumer passed real
shadcn installation, TypeScript/Vite/Next-RSC builds and their unchanged browser
assertions. A temporary byte-comparison probe also passed all 16 comparisons of
the helper's generated files against the four original scaffold writers. Logs:
`/tmp/yads-switch-cleanup-lint.log`,
`/tmp/yads-switch-cleanup-switch-*-registry-consumer.log` and
`/tmp/yads-switch-cleanup-reset-floor.log`. Consumer-owned preview processes were
stopped by the existing cleanup lifecycle. The prior full 38-gate suite was not
rerun for this test-harness-only extraction. The **final HEAD public pin remains
parent-owned and must be rechecked**; this cleanup does not claim its revision is
published or its rendered install/resource pins have passed public validation.
