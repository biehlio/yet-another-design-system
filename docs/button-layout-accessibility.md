# Button zoom, text resizing and spacing — #79

**Both independent reviews approved; clean committed implementation checks passed.**
Final parent acceptance is pending; [#79](https://github.com/biehlio/yet-another-design-system/issues/79)
remains open until explicit acceptance and closure.
The overall bounded Chrome audit in #77 remains **incomplete**, including the
later focus-obscuration and contrast work. No later-ticket implementation is
included here. Documentation parity means equivalent reference-documentation
coverage/usability, not identical styling, API equivalence or accessibility acceptance.

## Committed final candidate

Tested implementation **A**: `c58e6215a919294f7ba1ed47700686a72a30cc82`, on
`fix/button-accessibility-audit`. Before committing, the complete 258-file diff
matched the independently reviewed binary diff byte-for-byte (SHA-256
`e6f932dadc429664a0a1bc30cf35cdea51350fdede117c83f5d1a6200fcd774c`). All reviewed
file contents/modes are preserved in A. No product/test/configuration changes
followed review; optional settings-reader deduplication was intentionally omitted.

All **14 final clean-A commands passed serially once** with clean source/index
before and after every command, no behavioral failure or retry-to-green. These
include release build (lint/typecheck/local/release tests/export/registry), all
24 real-zoom/text/spacing layouts, two fresh actual CLI consumer installations
and standalone builds, shared choices, Button/Switch regressions, 20 scoped axe
scans (zero violations/incompletes), homepage contracts, release check and visible
Chrome Settings corroboration. Exact outputs, environment, command times and
revision assertions are in the [committed-final evidence index](evidence/button-layout-79/committed-final/README.md).
Release/install/source metadata pins **A**, not the baseline or a later evidence commit.

Parent authorized **evidence-only B** for these durable outputs and this report,
with no runtime/test/dependency/configuration edits and no claim B was built.
Use `git log -- docs/evidence/button-layout-79/committed-final/README.md` to locate B;
its exact docs-only paths and non-documentation tree/mode parity to A are retained
in that directory. Both independent [review summaries and limitations](evidence/button-layout-79/committed-final/reviews.md)
are durable. Required #79 slice verification is resolved; parent final acceptance
remains a separate gate. Overall #77 remains incomplete.

The final process inspection found no owned Chrome/consumer preview processes;
all flows closed their owned resources. A packaging-only collector assertion
initially matched its own inspection shell; parent approved correcting that
external filter, and `committed-final/cleanup.json` records the false positive
and executable/ancestor-aware result. No behavioral check was rerun, no test was
weakened, and no unrelated process was stopped. No merge, push, PR, parent edit
or later-ticket work occurred.

## Original provisional provenance and scope

The remainder records the reviewed precommit investigation and provisional runs.
Its unchanged-HEAD/no-commit statements describe that earlier stage only; the
clean-A results and subsequent evidence-only B above supersede final provenance.

- Worktree: `yads-component-worktrees/button-accessibility-audit`, branch
  `fix/button-accessibility-audit`. Initial source and index were clean.
- Fixed starting baseline and unchanged HEAD:
  `b777cbd6b8fa0994fc03a6779dd88415bfd45ba0` (not moving master).
  The baseline is saved in `evidence/button-layout-79/base-sha.txt` and
  `/tmp/yads-a11y-ticket-79/base-sha.txt`.
- #78 is closed with explicit maintainer acceptance of its two-axis reviews and
  final evidence. Its accepted comment and the dependency API response are
  retained with this ticket's [issue](evidence/button-layout-79/issue.json),
  [parent](evidence/button-layout-79/parent.json),
  [blocker](evidence/button-layout-79/blockers.json) and
  [dependency](evidence/button-layout-79/dependencies.json) snapshots.
  #79 was unassigned and was claimed with `gh issue edit 79 --add-assignee @me`.
- All candidate results are **provisional working-tree results**, not clean-HEAD
  or final-commit results. Six changed code/config/test files are identified by
  the [tested-code manifest](evidence/button-layout-79/tested-code-manifest.json),
  SHA-256 `d86a748a8e5f9ebcd302c15f8386929ee50f8eb24aeaba69b1c6562b569adae0`.
  The [complete tested code diff](evidence/button-layout-79/tested-code.diff.json)
  is JSON-encoded to preserve exact patch bytes without treating patch-context
  whitespace as new source whitespace. Its decoded `diff` string has SHA-256 `96b2b062980e41da7ece082cf2a4b591be1819dcd9e4cb8dc7de4be941673f4e`.
  Later report/evidence additions do not change those six files or runtime code.
- Release/install/source metadata still pins HEAD, as existing plumbing does.
  `release:check` confirms that pin, **not** that the uncommitted candidate equals
  clean HEAD. The registry tests build/install the actual local candidate payload.
  No early commit was needed; no commit, stage, merge, push, PR or deployment was
  performed. Neither parent #77 nor another ticket was edited/commented/closed.
- macOS arm64; Node 24.10.0, pnpm 10.30.3, Next 16.4.6,
  Playwright Core 1.65.2, installed Google Chrome 158.0.8127.108 (headless,
  following the existing browser-test convention),
  actual shadcn CLI 4.23.1, axe-core 4.14.1. Checks ran December 9, 2026 UTC.

## Verified defect and red → green

At Chrome's default text size **32px instead of 16px**, shared desktop sidebar
labels on Button's page were clipped by their horizontally hidden ancestor.
For “Dropdown Menu”, the rendered text's right edge was **282.40625px** while
its link ended at **208px**. The original rendered assertion failed, and the
[red screenshot](evidence/button-layout-79/red/text-resize-sidebar.png) shows
missing text, not merely an overflow metric. This is an in-scope shared-docs
Resize Text (WCAG 1.4.4) defect.

The smallest correction is in `src/components/ui/sidebar.tsx`: allow the label's
flex item to shrink, wrap at spaces and break an otherwise too-long word.
No Button primitive/API, menu/name/focus handler, theme or breakpoint changes.
The same rendered assertion then passed; see
[red output](evidence/button-layout-79/logs/red.json),
[green output](evidence/button-layout-79/logs/green.json) and
[green screenshot](evidence/button-layout-79/green/text-resize-sidebar.png).
The retained regression in `tests/button-layout-smoke.mjs` exercises this in
both themes at the built-page seam. The initial red build used unchanged
baseline product source; the failing browser test itself was newly added.

Harness investigations are not hidden as product findings: the first zoom
capability attempt used an isolated context (Chrome settings requires a
persistent profile); `End` did not horizontally scroll a code region (the
check now uses `ArrowRight`); adding the matrix invalidated a first-button theme
probe (now scoped to the original copied example); and a previous consumer
fragment survived reload (each case now navigates to the fragment-free URL).
All outputs are retained under `logs/`. Earlier API screenshots captured the
empty middle of a tall table row; final captures frame its first row and verify
keyboard scrolling all the way to the final columns. No assertion was weakened.

## Actual Chrome zoom procedure (not emulation)

`tests/helpers/button-layout.mjs` drives **Chrome's own Appearance settings** in
an isolated, disposable persistent profile:

1. Launch installed Chrome headless with `viewport: null`, native browser window
   bounds `1280×1000`, and no device-metrics or page-scale override. Open `chrome://settings/appearance`.
2. In that privileged Settings page call
   `chrome.settingsPrivate.setDefaultZoom(1 / 2 / 4)`; read it back with
   `getDefaultZoom`. These APIs set/get the browser's default page zoom factor;
   the [Chromium API definition](evidence/button-layout-79/chromium-settings-private.idl.txt)
   documents those semantics. Navigate the tested page after setting the value.
3. Independently assert fixed **outerWidth 1280**, innerWidth **1280 / 640 / 320**,
   DPR **1 / 2 / 4**, and `visualViewport.scale === 1`.
   Root font stays **16px**, and Button font stays **14px**, at all three zooms.
   This is actual 100/200/400% browser zoom, not a resized viewport, root-font
   override, screenshot scaling or pinch/page-scale emulation.
4. Retain Chrome Settings screenshots and per-case JSON readbacks/metrics for
   both showcase and consumer. Chrome reports 400% as `3.9999999999999996`.
   A supplementary serial Settings check reloads Appearance, asserts the visible
   Page zoom selection (100/200/400%), and captures that actual control. Without
   reload the existing Settings dropdown stays visually stale after a private-API
   write, even though readback and page zoom already change. See
   `settings-*-zoom-control.png` and `logs/settings-controls.json` in the evidence
   root. The 32px text preference is displayed as “Custom”, not a preset label.
5. Capture physical viewport images using unclipped CDP `Page.captureScreenshot`.
   Playwright's regular screenshot clipping retains its initial DPR and cropped
   the zoomed image in exploration; those cropped probes are not final evidence.
6. Close the owned Chrome/profile and server. Never change a user's Chrome profile.

For separate **text resizing**, keep browser zoom at 100% and use Chrome's
`webkit.webprefs.default_font_size` preference: 16 → **32**, read back with
`getPref`. The rendered root font becomes 32px and Button text **14 → 28px**.
This is text-size preference evidence, explicitly separate from browser zoom.

## Exercised matrix and outcomes

Each boundary ran the following six cases in explicit **light and dark** themes
(**12 showcase + 12 independently installed consumer layouts**):

| Case | Browser zoom | Chrome text preference | Spacing |
| --- | --- | --- | --- |
| Normal | 100% | 16px | Authored |
| Zoom 200 | 200% | 16px | Authored |
| Zoom 400 / narrow reflow | 400% (320 CSS px wide) | 16px | Authored |
| Text 200 | 100% | 32px | Authored |
| Spacing | 100% | 16px | WCAG values below |
| Zoom 400 + spacing | 400% | 16px | WCAG values below |

Spacing changes **only** line-height `1.5`, paragraph end margin `2em`, letter
spacing `.12em`, and word spacing `.16em`, with `!important`. Computed paragraph
ratios are verified as **1.5 / 2 / .12 / .16**. No size, overflow, display or
other corrective property is injected. The combined zoom/spacing case is
additional coverage, not a substitute for the spacing-only check.

The showcase checks visible control text against rendered control rectangles,
choice names/selection/actual restored focus, editable labels/reset, responsive
section disclosure, full source expansion/copy, loading duplicate suppression
and completion, and operable local code/API scrolling. Screenshots include
opening, controls, completed status, and table at left/right positions.

The **existing** registry fixture now retains the parent audit's six supported
variants (`default`, `secondary`, `outline`, `ghost`, `link`, `destructive`) ×
four sizes (`sm`, `default`, `lg`, `icon`), plus copied examples, native action
versus submit counts, disabled/loading controls, and enabled/disabled/pending
composed links. All 24 matrix buttons receive Enter/Space in each layout.
Checks also cover icon names/decorative SVG, native disabled Tab skipping,
loading name/focus/activation suppression, completion and link navigation.
No site stylesheet or Tailwind is present. Candidate payload, installed fixture,
styles, dependencies and lockfile are retained in `installed/`.

With supervisor approval, `YADS_BUTTON_LAYOUT_EVIDENCE` selects an **ordinary
“Publish changes” label** for this representative layout run. The default
escaping probe (quotes/markup/backslash/template syntax/U+2028) and all its
original assertions run separately in a second fresh installation. Its long,
unbreakable adversarial label is **not claimed as passed reflow**, nor as coverage
of arbitrary consumer CSS/content. No supported representative content is
hidden, removed or excluded. This extends the existing fixture, not a dedicated
new fixture or component test API.

All 24 layout case checks passed provisionally. Document width is a secondary
oracle, not the only one. Selected screenshots were inspected directly: the
sidebar red/green, light 400% spacing controls and rightmost API columns, dark
400% completed loading status, and installed light 400% spacing native/link/form
content. These support readability/operability, not contrast or comprehensive
focus-obscuration conclusions.

### Local scrolling and exceptions

The API table preserves four related columns (property/type/default/description)
and wraps cell prose. At 400% it is locally scrollable, not page-wide overflow:
270px region / 608px table, or 633px with spacing. Repeated real ArrowRight
reaches the right edge; final screenshots expose both first and final columns.
This genuinely two-dimensional table is not removed or incorrectly failed just
because it scrolls. The exception applies to the table, not surrounding prose.

Formatted JSX samples preserve indentation/nesting and complete copyable source.
Their local region accepts keyboard scrolling; copy verifies the full module
remains available. The W3C Reflow guidance discusses meaningful code indentation;
this bounded result retains that formatted-code presentation rather than treating
all intentional local scrolling as failure or giving every scroll region a
blanket exception. Narrative and controls remain in the page's single horizontal
extent. See the retained [Reflow guidance](evidence/button-layout-79/reflow.txt).

## Original provisional serial validation and durable artifacts

[Exact commands, environment switches and code identity](evidence/button-layout-79/commands.jsonl)
and **full output** in [logs/](evidence/button-layout-79/logs/) identify the last
candidate runs. All 13 final candidate commands and the supplementary visible
Settings-control check passed, without failures in that final sequence:

- `pnpm release:build`: lint, strict typecheck, 6 local + 5 release tests,
  Next production export, 33 registry builds and revision-pin verification.
- New showcase layout matrix; fresh ordinary-label layout consumer; separate
  default escaping consumer. Both consumers install via actual shadcn@4.23.1
  and pass standalone TypeScript, Vite production and Next/RSC production builds.
- Shared choices: 27 rendered page consumers / 50 choices, both themes.
- Existing Button docs/page/gallery/link flows, and shared-shell Switch page flow.
- Existing scoped playground axe regression: 20 scans, **zero violations and
  zero incomplete results**; full individual JSON/screenshots retained in `axe/`.
  These are the existing scoped naming checks, not whole-page contrast results.
- Homepage contracts: 18 tests including isolated no-out preview targeting.
- `pnpm release:check`: local candidate metadata pins unchanged HEAD as disclosed.

[Evidence index](evidence/button-layout-79/README.md) links per-case settings,
metrics, rendered trees/screenshots, red/green, standards and source payload.
The command runner source is retained; all checks used one serial lane and
closed their owned browser/server flow before the next command. The consumer
preview uses an owned process group, explicitly terminated and awaited.
[Final process inspection](evidence/button-layout-79/logs/cleanup-inspection.json)
found no matching test-owned processes. No unrelated process was stopped.
No new unrelated component defect was verified. Tracked and new-file whitespace
checks pass with an empty index; `source-validation.json` records the result.
An initial check flagged blank context lines inside the retained patch artifact,
not product whitespace. That output is preserved in `logs/diff-check-initial.json`;
JSON-encoding the exact patch bytes resolved it without a whitespace waiver.

Applicable standards are root `AGENTS.md`, `CONTEXT.md`, `docs/agents/*`, README
verification/release guidance, Button documentation/parity record, release
safety instructions, formatting/lint/strict TypeScript configuration, and the
/implement, /tdd (including tests/mocking), accessibility and code-review skill
contracts. [Exact standards sources](evidence/button-layout-79/standards-sources.txt)
and W3C Resize Text/Reflow/Text Spacing guidance are retained. No ADR directory
exists. No LSP extension tool was available; TypeScript AST inspection identified
the sidebar exports and direct file inspection localized the rendered defect.
The design-taste skill was read; this is a minimal accessibility layout correction,
not a landing-page redesign or authorization to add its design scaffolding.

## Reproduce / remaining limits

```sh
pnpm release:build
pnpm test:button:layout /tmp/yads-a11y-ticket-79/rerun-showcase
# Existing consumer requires a fresh owned out/ server URL:
YADS_BUTTON_LAYOUT_EVIDENCE=/tmp/yads-a11y-ticket-79/rerun-consumer \
  node tests/button-registry-consumer.mjs <owned-built-showcase-url>
# Separate run, no layout environment switch: original escaping contract.
node tests/button-registry-consumer.mjs <owned-built-showcase-url>
```

The retained `run-owned.mjs.txt` demonstrates a kernel-allocated server with
`finally` cleanup; use that procedure rather than an old development server.

Review bundle: `/tmp/yads-a11y-ticket-79/review/` contains complete binary-inclusive
diff, file/commit lists, fixed baseline/HEAD, issue/parent/blockers, baseline
standards, source snapshots and evidence paths for file-only reviewers.
At that provisional stage, independent Standards and Spec review and parent
acceptance were still required. Both axes have since approved the unchanged
candidate; clean-A checks and review records are linked above. Final parent
acceptance remains pending. Nothing here closes #79 or accepts the overall audit.

This is a bounded Chrome result, not WCAG certification or full conformance.
Comprehensive focus obscuration, original whole-page API/code contrast unknowns,
and subsequent audit work remain incomplete. Real screen readers, other browsers,
native Windows High Contrast, OS magnification, arbitrary consumer combinations,
production deployment and published GitHub delivery were **not verified**.
DOM/status/name checks do not establish actual spoken announcements. No required
zoom setting was emulated or waived; no unavailable check is relabeled passed.
