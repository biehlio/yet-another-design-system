# Button bounded Chrome audit — #81

**Clean committed-candidate verification complete; independent Standards and Spec
approved. Separate parent acceptance is required and is recorded in
[#81](https://github.com/biehlio/yet-another-design-system/issues/81).**
No command exit or Lighthouse score independently accepts the audit. Parent
[#77](https://github.com/biehlio/yet-another-design-system/issues/77) was not
edited/commented/closed. No general WCAG conformance, certification or
legal-compliance claim is made.

## Final committed candidate and evidence

- Fixed baseline: **`6d5573f3ab6ecace0f4b89abd899d677a8e9c72a`**.
- Clean tested implementation **A: `be43731607b64a00aa7be02e699daeebe809e1d3`**,
  branch `fix/button-accessibility-audit`. All **4,142 reviewed changed paths,
  blobs and modes** match A exactly. Complete reviewed diff SHA-256:
  `4091b58327a9fae95282e2e63a634d1ce80ea6573fa3ebd89ca21a02a76c7399`.
  [Canonical proof](evidence/button-audit-81/committed-final/reviewed-identity.json).
- All **23 appropriate final commands passed once serially at clean A**, clean
  before/after every command, with no failure, retry or tested-code change during
  the sequence. Release build includes lint, strict typecheck, six local/five
  release tests, production export and 33 registry items. Button docs/page,
  gallery, links, shared-shell Switch, shared choices, naming axe, four fresh
  consumers (including separate unchanged escaping-label coverage), landing
  contracts/history, Storybook build/core/gallery/links and final release pin
  check pass. [Exact commands](evidence/button-audit-81/committed-final/commands.jsonl)
  and [complete logs](evidence/button-audit-81/committed-final/logs/).
- This report's follow-up commit **B is documentation/evidence only**. Builds,
  release/source/install pins and browser outcomes identify **A, not a built B**.
  B is discoverable in the branch log by its `docs(button): record clean committed
  audit validation (#81)` subject. All non-documentation objects/modes are
  preserved; [runtime parity](evidence/button-audit-81/committed-final/runtime-tree-parity.json).
  Earlier provisional results remain attributed to their actual manifests below.
- [Final coverage inventory](evidence/button-audit-81/committed-final/coverage.json)
  and [per-case summary](evidence/button-audit-81/committed-final/summary.json):
  28 whole-showcase + 20 consumer axe scans, eight Lighthouse snapshots, 20 scoped
  naming scans, 24 layout/text/spacing cases, 16 sequential-focus layouts and
  individual rendered measurements for all original 25 contrast unknowns/theme.
  Six variants × four sizes and representative native/loading/form/icon/link
  cases pass in explicit light/dark; installed targets measure at least 40×36px.
- Actual Chrome 200%/400% browser zoom is corroborated by **visible Settings
  controls, preference readbacks and dimensions/DPR/unchanged fonts**, not
  viewport/root-font/page-scale substitution. Separate font preference 16→32
  and exact four-property spacing checks pass on both public seams. The capture
  mapping invariant passes at actual 200%/400% and separate emulated 320px.
- All original API/code contrast nodes have individual final rendered outcomes:
  light minimum **16.02:1**, dark **15.10:1**, no unresolved nodes. Tested normal,
  hover and focus contrast also passes; lowest tested text **4.73:1**. Painted
  focus evidence and actual background layers are retained, not inferred solely
  from styles. Raw axe incompletes remain raw, not renamed automated passes.
- **Raw whole-page findings are preserved with qualified dispositions.** The
  independent Spec review explicitly accepts the node-specific Copy-target
  applicability conclusion: simultaneous replay/geometry at scrollY 7227 shows
  the reported strip offscreen/covered, zero Copy hits in 1,040 clipped samples.
  This is neither a zero-area size pass nor a sticky-overlay waiver. Separate
  sequential keyboard visibility and restored-state wheel/coordinate-copy
  recovery preserve completion/loading/fragment. Menu ACT focus-redirection
  evidence also remains separate from raw automated flags. Final raw findings,
  events, trees, geometry and screenshots reproduce the reviewed classifications;
  no required unresolved outcome or verified in-scope defect remains.
- Both supplied independent reviews found **no required fixes**; neither reviewer
  ran commands or granted overall audit acceptance.
  [Verbatim reviews and protocol authorization](evidence/button-audit-81/committed-final/reviews.md).
  Separate parent acceptance/issue closure must follow these technical checks;
  consult #81 for that later decision, not provisional historical status text.
- Only test-owned resources were closed/awaited; supplementary
  [process inspection](evidence/button-audit-81/committed-final/cleanup.json) found
  no matching owned process. No unrelated process was stopped. No merge, push,
  PR, deployment or parent modification occurred. The A/B handoff verifies a
  clean worktree/index and no staged files.

The existing production-built showcase and actual pinned shadcn@4.23.1 fresh
standalone consumer remain the seams. Installed payload/source/config/lock and
TypeScript/Vite/Next-RSC build manifests are retained, without the site stylesheet.
This is **local unpublished payload verification**, not published GitHub delivery.
[Final evidence/reproduction index](evidence/button-audit-81/committed-final/README.md).

Real screen readers/spoken announcements, other browsers/mobile platforms,
native Windows High Contrast/OS magnification, arbitrary consumer overrides and
exhaustive permutations, deployment and published delivery remain **unverified**.
Programmatic status/tree evidence is not speech; documentation parity still
means reference-documentation coverage/usability, not visual/API equivalence or
accessibility acceptance. No platform exclusion was used to waive a required
Chrome check. Capture correction/failure history and superseded raster disclosure
below are preserved, not silently replaced by the final green sequence.

## Historical provisional evidence (before A)

The remaining sections retain the precommit report and its original review-gate
language as history. Their pending-review statements describe that earlier time,
not the subsequent independent approvals and clean-A verification above. Historical
`candidate/` and `target-revision/` paths are not relabeled clean-A results; final
results are exclusively under `committed-final/`.

### Candidate and accepted prerequisites

- Worktree: `button-accessibility-audit`; branch `fix/button-accessibility-audit`.
  Starting source/index were clean. Fixed baseline and unchanged HEAD:
  **`6d5573f3ab6ecace0f4b89abd899d677a8e9c72a`**, not moving master.
  [Baseline](evidence/button-audit-81/base-sha.txt).
- #78, #79 and #80 were CLOSED with explicit maintainer acceptance before this
  work began. Their complete [issue/comment snapshots](evidence/button-audit-81/blockers.json)
  retain accepted implementation/evidence revisions and limitations. Unassigned
  #81 was claimed with `gh issue edit 81 --add-assignee @me`.
- These are **provisional working-tree results**, not clean final-commit passes.
  The earlier **23 corrected-final commands** used non-documentation manifest
  **`b6b020335e2d9ec5e546489f38dd9465a296fa5cb2a4e1b93523568ca8b66ac4`**.
  Their [manifest](evidence/button-audit-81/tested-code-manifest.json) and
  [code diff](evidence/button-audit-81/tested-code.diff.json) are preserved, not
  relabeled as runs of the subsequently corrected target-investigation tests.
  The review correction began from that preceding dirty, unstaged working tree,
  not a clean checkout; HEAD and the real index remain unchanged. It changes
  only two test helpers and uses manifest
  **`822772e3f479926d3fb39eef0fa095cec9c39d03a1de2fc9bbeedef8ddefb6b7`**.
  [Current manifest/diff, comparison and results](evidence/button-audit-81/target-revision/summary.json)
  identify the four serial `target-revision-*` commands: release build (including
  lint, types and all local/release tests), whole showcase audit, fresh standalone
  consumer (including layout/focus/audits), and release check. All passed once
  after the correction. Prior unaffected checks remain attributed to their actual
  earlier identity; product source is identical throughout. All
  [commands](evidence/button-audit-81/commands.jsonl) and complete
  [stdout/stderr](evidence/button-audit-81/logs/) retain failures and source times.
- **No product source changed.** The entire `src` tree equals accepted #80
  implementation `f37f469d5ca56b9e36f1d5d529f2908e045c7952`, which incorporates
  #78's naming and #79's wrapping correction. [Tree proof](evidence/button-audit-81/integrated-source.json).
  Shared naming, deferred focus restoration, sidebar wrapping, disclosure blur
  behavior and the destination heading indicator are rechecked together.
- Changes are browser tests, capture/measurement reliability, two package-script
  entry points, and this durable evidence/report. No Button public API, primitive,
  stylesheet, dedicated shared-control fixture or internal product test API was
  added or changed. Existing production-built showcase and real fresh installed
  consumer are the two testing boundaries.
- Release/install/source metadata identifies baseline HEAD, **not uncommitted
  test changes**. [Export and installed-build hashes](evidence/button-audit-81/build-artifacts.json)
  identify the actual artifacts. The local consumer installs the actual candidate
  payload with real **shadcn@4.23.1**, independently installs dependencies and
  passes TypeScript, Vite production and Next/RSC production builds. This does
  **not** verify published GitHub delivery or deployment.
- Environment: macOS arm64, Node 24.10.0, pnpm 10.30.3, Next 16.4.6,
  Playwright Core 1.65.2, installed headless Google Chrome **158.0.8127.108**,
  axe-core **4.14.1**, Lighthouse **13.7.0**. [Environment](evidence/button-audit-81/environment.json).

## Coverage inventory

[Machine-readable inventory](evidence/button-audit-81/coverage.json) maps the
parent requirements to criteria, source procedures, evidence and outcomes.
Paths below are relative to `docs/evidence/button-audit-81/candidate/`.

| Required check / relevant criterion | Procedure and retained outcome |
| --- | --- |
| Field + visible value names, object labels, initial/change/reset/disabled; 2.5.3, 4.1.2 | Existing shared-choice suite: **27 rendered pages / 50 choices**, both themes; real checked menu selection and restored trigger focus. Button icon-only naming remains independent. `naming-axe/`: **20 scoped scans**, zero violations/incompletes. Full affected page and Storybook regressions also pass. |
| Six variants / four sizes and native state semantics; 4.1.2 | Fresh existing consumer retains **24 matrix buttons**, copied examples, disabled/loading/form/icon cases and enabled/disabled/pending composed anchors, in explicit light/dark. `consumer-layout/`, `consumer-focus/`, standalone installation/build logs. |
| Single Enter/Space action, explicit button/submit counts, disabled Tab skipping; 2.1.1, 2.1.2 | Existing consumer native contract plus sequential transitions: action increments clicks but not submissions; explicit submit increments both once; busy suppresses both; native disabled and disabled links are skipped. Native loading HTML content remains supported. |
| Loading name, busy/disabled state, duplicate suppression, focus/width retention, completion; 4.1.2, 4.1.3 | Showcase and installed lifecycle checks, actual pending/completed status and focus transitions; reduced-motion spinner has no active animation. Programmatic status exposure is tested, **not spoken announcements**. |
| Link semantics and meaningful icon-only names; 4.1.2 | Enabled anchor remains a native link; unavailable/pending href and activation contracts, handler composition, restoration and navigation pass. Decorative SVG does not contribute a false name. Separate escaping-label install preserves unchanged adversarial source-copy coverage. |
| Actual 200% browser zoom and 400% reflow; 1.4.4, 1.4.10 | Both seams, both themes, Chrome Appearance preferences, visible Settings control + readback + dimensions/DPR/unchanged fonts. `showcase-layout/`, `consumer-layout/`, focus environments and corrected `capture/`. **Not viewport/page-scale emulation.** |
| Separate 200% text resizing; 1.4.4 | Chrome default font preference **16 → 32**, browser zoom 100%; root 32px, Button 28px. Sidebar text and controls readable/operable in each theme. |
| Exact four-property spacing; 1.4.12 | Only line-height 1.5, paragraph margin 2em, letter spacing .12em, word spacing .16em, all verified computationally. Both seams/themes, standalone spacing and supplementary actual 400% + spacing. **24 layout cases total** include normal/zoom/text/spacing. |
| Reflow exceptions and local scrolling; 1.4.10 | Real ArrowRight scrolling reveals first/final API columns; complete code remains expandable/copyable. Two-dimensional table exception is specific, not blanket permission for prose/control overflow. Formatted code retains meaningful indentation; no content removed. |
| Sequential focus, visible indicators, sticky regions; 2.4.7, 2.4.11 | Both themes × desktop/narrow/actual200/actual400, **16 focus layouts**. Showcase: 148 controls desktop, 99 otherwise; consumer: 40 each. Full order/geometry/hit tests/screenshots and return to first control; no sampled entirely obscured keyboard control or trap. Destination heading paints a real indicator. Partial clipping is recorded, not confused with stronger AAA expectations. |
| Original API/code contrast unknowns; 1.4.3 | `contrast/`: original **21 API + four installation paragraph/inline-code nodes per theme**, mapped by content/prop/column, scrolled and measured. All 25 per theme pass; light **16.02:1**, dark **15.10:1**, no unmapped/unresolved outcome. Raw axe incompletes remain raw, not automated passes. |
| Normal/hover/focus, icons and focus-ring contrast; 1.4.3, 1.4.11 | Six variants × three states × two themes, both seams, actual background layers and painted pixels. Lowest tested normal-sized text **4.73:1**, installed light destructive hover. Ring minima: showcase light/dark **16.43/13.58**, consumer **16.89/16.17**. Action icon passes 3:1. Disabled contrast exemption applied; active loading is not automatically exempted. |
| Representative target size; 2.5.8 | Installed matrix dimensions at least **40×36 CSS px**; geometry retained in focus records and layout assertions. Inline text links/native untouched controls have applicable exceptions, not an across-the-board 44px requirement. The original sticky-target finding is now reproduced with synchronized geometry/hit tests and a node-specific applicability disposition below, not a sticky-overlay waiver. |
| Whole-page axe, both themes/widths/dynamic states | **28 showcase + 20 consumer scans** with `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`. Complete individual reports, trees, screenshots and per-node outcomes. Consumer: zero violations/incompletes. Showcase: raw flags and separate rendered procedures below; **not an axe-clean claim**. |
| Lighthouse supporting evidence | **Eight snapshots**, both seams × light/dark × 1440/390. Explicit themes preserved in snapshot mode. All individual audits inspected: no failed/error audits, label/name audit passes, score 100. Ten manual audit prompts remain distinguished from automated passes and are addressed only to the extent of the bounded procedures above. Score is not an acceptance gate. |
| Appropriate final regressions and release | All 23 corrected final commands pass serially once: release lint/strict typecheck, six local/five release tests, export/33 registry items; full Button docs/page/gallery/links, shared-shell Switch, three ordinary fresh installs plus separate escaping consumer, landing contracts/history, Storybook build/core/gallery/links, final release pin check. Full results retained. Unrelated CMS/all-component audits are not claimed. |

The actual matrix is bounded, not exhaustive: six supported variants
`default`, `secondary`, `outline`, `ghost`, `link`, `destructive`; four sizes
`sm`, `default`, `lg`, `icon`; representative ordinary **Publish changes** label
for layout and a separate unchanged adversarial escaping-label installation.
The adversarial unbreakable string is **not** claimed as passed reflow.
Showcase background light `#eeeee2`, dark `#181916`; consumer body light
`#eeeede`, dark `#0c0a09`; per-state composed layers are retained, not assumed
from those base colors alone. Arbitrary consumer CSS/content/backgrounds are not
covered.

## Individual whole-page findings and qualified dispositions

### Open modal menu: raw `aria-hidden-focus` flags

The new whole-page scan, unlike the prior scoped playground scan, reports
background skip/nav/main ancestors while the Variant menu is open, and leaves
both Radix focus guards incomplete. These raw outputs are **preserved**, not
excluded, hidden or renamed axe passes. Four final menu-open contexts retain
**one rule violation each** (three background nodes desktop, two narrow), plus
two guard incompletes each. The narrow menu scans also retain two resource-link
contrast unknowns each. No claim of real screen-reader behavior follows.

Current [W3C ACT 6cfa84](https://www.w3.org/WAI/standards-guidelines/act/rules/6cfa84/)
requires no inclusive descendant to be both focusable and in sequential navigation.
Its **Focusable** exception excludes elements losing focus automatically within
one second; Passed Example 4 explicitly covers focus sentinels. The one-second
limit is an ACT testing convention, **not a WCAG timing requirement**.

`showcase-audit/axe/*-menu-open/menu-focus.json` retains every flagged ancestor,
related target and attempted descendant, focusin/focusout events with times,
synchronous/microtask/settled active elements, and 18 actual keyboard steps.
There are **175 probes per desktop context / 172 per narrow context**. All
attempts end in the visible menu synchronously (at most a few milliseconds),
remain there after microtasks/render, and Tab/Shift+Tab/Arrow input never reaches
hidden background. Escape restores the meaningful trigger through the real
async restoration and clears hidden focusables. This is an **evidence-based ACT
exception disposition**, not a claim that using a trap library proves correctness.
Independent Spec review must explicitly assess the disposition.

For narrow resource-link contrast unknowns, actual Escape dismissal exposes the
same background text, without content/color changes; rendered measurement then
passes. The changed measurement context is recorded per node. An overlapped
background node is not silently omitted from the raw scan.

### Static-loading Copy target: synchronized original-state resolution

The first Spec review rejected the earlier recoverability-only evidence as
**partial required verification**, not an established WCAG failure. That earlier
record remains under `candidate/showcase-audit/`; it is superseded for this
finding by [target-revision/summary.json](evidence/button-audit-81/target-revision/summary.json)
and `target-revision/showcase-audit/axe/*-390-completed/target-investigation.json`.
No product source or navigation styling was changed.

In **both themes**, the whole-page scan and a separate target-size-only replay
reproduce the **same** raw **40×15.8px / 16.8px** finding. Before/after geometry
and all during-replay animation-frame samples retain **scrollY 7227**, with no
intervening keyboard or scroll input. All rectangles are CSS pixels:

| Region | Horizontal bounds | Vertical bounds |
| --- | --- | --- |
| Viewport | 0–390 | 0–1000 |
| Authored Copy box | 309–349 | **−14.8125–25.1875** |
| Sticky nav | 24–366 | **0–44** |
| Summary target | 25–365 | **1–43** |
| Viewport-clipped Copy box | 309–349 | **0–25.1875** |

The tool's 15.8px equals the mathematical strip **above the summary**:
`1 − (−14.8125) = 15.8125`, rounded to one decimal. Almost all of that strip is
**above the viewport**; its remaining 0–1px lies within the navigation. It is
not 15.8px of exposed Copy space. The entire viewport-clipped Copy box lies
inside the nav. Hit-testing **all 1,040 one-CSS-pixel cell centers**, including
fractional edge cells, finds **zero Copy hits**; every hit belongs to the summary.
The full row/owner matrix, rectangles, targeted raw replay and original screenshot
are retained. This resolves the apparent earlier geometry discrepancy: **the raw
finding and fully occluded geometry are simultaneous**, not two later states.
The exact `16.8` offset data is also reproduced, not treated as measured clearance
between two exposed targets.

**Proposed definite node disposition: no exposed pointer region in this recorded
state; the reported offscreen strip is not a target-size measurement.**
[WCAG's target definition](https://www.w3.org/TR/WCAG22/#dfn-target) is a region
of the **display** accepting pointer action; overlapping areas are excluded.
There is no such Copy region here to classify as a 40×15.8 target. This is
**not a size pass for a zero-hit state**, and does **not** invoke or extend the
interaction-created-overlay exception to sticky navigation. The primary source
and relevant axe implementation are retained in `target-revision/standards/`.
This node-specific applicability conclusion requires explicit independent Spec
acceptance; a command exit cannot provide it.

Operability is tested **separately**, without using later recovery as proof of
the original size: real Shift+Tab from completed-save focus reaches Copy at
**scrollY 7177**, with **40×31px sampled exposed extent**, a painted 2px outline,
20/25 visible focus hit points and no entirely obscured keyboard focus. Screenshots
in both themes show the indicator below the sticky bar. Then real Tab restores
save focus and the test restores **the identical original geometry at 7227**.
An ordinary **−240px wheel** input alone reveals **40×40px** at **6987**; an actual
coordinate pointer click (no locator auto-scroll) copies the correct complete
static-loading module. Completion remains **one saved request**, `aria-busy`
remains absent, and the URL fragment remains unchanged. Full source/status values
and before/after state are retained.

Limits: the cell grid is finite sampling, corroborated by rectangular containment;
it does not prove arbitrary subpixel shapes, every scroll position or other
sticky overlaps. AA focus-not-entirely-obscured is not the stronger AAA requirement.
If review rejects this applicability proof, obtain qualified assistance or fix
any then-verified in-scope defect; do not waive a required unknown.

**Independent review remains a gate. The earlier menu classification was accepted
by the supplied first Spec review; the new target disposition needs re-review.
The bounded audit remains incomplete pending that review and parent acceptance.**

## Capture reliability correction and failure history

The first final sequence stopped at the existing contrast check. Its raw CDP
capture was **500×913** despite an emulated CSS viewport **320×1000**. The old
raster code inferred scale as `image.width / innerWidth` = **1.5625**, and one
node correctly failed the glyph-pixel assertion. Other samples could accidentally
hit unrelated ink; those are **not reliable corroboration**. The full failed run
and images remain in `investigation/failed-unbounded-contrast/` and
`logs/final-contrast.json`. Earlier #79/#80 unbounded screenshot/raster evidence
is historical and **not reused as current proof**; affected visual/contrast
conclusions are revalidated by the corrected full sequence here. This is not a
newly demonstrated product contrast failure.

With supervisor approval, a bounded test-harness correction now records CDP
layout/CSS/visual viewport metrics, browser zoom, device pixel ratio, explicit
DIP clip bounds and actual PNG dimensions alongside **every** helper capture.
CSS bounds × actual browser zoom become CDP DIP bounds; `clip.scale` stays 1.
Raster coordinates use independently recorded DPR, not screenshot width alone.
Assertions reject mismatched width/height; no threshold was relaxed.

`tests/button-capture-smoke.mjs` exercises the real built page at actual 200/400%
Chrome zoom and separate emulated 320px. It verifies Settings/metrics, explicit
capture dimensions, independently positioned literal `#121212` Default-button
fill, and actual glyph/background pixels. The first explicit-bound attempt
failed deterministically at genuine 200%: CSS coordinates were incorrectly used
where CDP expects DIPs, yielding a blank image. Correcting that coordinate mapping
makes the same live invariant test pass; full contrast then passes too.

The **natural old-helper failure did not reproduce deterministically**: an isolated
unchanged-helper run with an added 1:1 assertion passed. That run is retained as
`investigation/unchanged-helper-isolated-pass/`, **not mislabeled a product red or
proof of old reliability**. The preserved actual failure, deterministic new
invariants and first explicit-attempt red/corrected green are the evidence for
this reliability slice. There was no invented product failure or retry-to-green.

Other retained exploratory failures are explicit: initial whole-page menu flags;
then narrow menu-overlap contrast unknowns; then the sticky-target flag; an
ambiguous status query matching two statuses; and pnpm-symlink resolution of
Lighthouse dependencies. The query now matches the actual completion text and
module resolution uses the real entry path. An external capture probe attempted
unsupported `setViewportSize(null)` and was corrected by case ordering; its
initial source/output are retained. All preceding command logs remain. Only the
**23 `corrected-final-*` commands**, at one frozen identity, form the final
provisional regression sequence at its recorded identity; all passed once without
further source edits during that sequence.

The required target-evidence correction retains a live **red evidence gate**:
the original-state exposed-size assertion failed even though later recovery
worked (`logs/target-evidence-red.json`). This is a missing-evidence red, **not a
newly verified product failure**. Synchronized replay/hit-testing replaces the
unsupported assumption with the node-specific proof above. The first new focus
assertion mistakenly required a box-shadow although the existing focus treatment
is a painted outline; its failure and screenshot are retained
(`logs/target-evidence-green.json`). The assertion now uses the existing
outline-or-shadow contract; no focus requirement or product styling was weakened.
The corrected live audit passed, followed by a rebuilt export and the four
`target-revision-*` affected final checks. Original probe, red, unsuccessful first
attempt and corrected green artifacts remain under `target-revision/investigation/`.
No result was overwritten or retried under the same label.

## Reproduction, standards and resources

```sh
pnpm release:build
# Install external audit tooling in an isolated directory; retained lock available:
mkdir -p /tmp/yads-button-audit-tools
printf '{"private":true,"type":"module","dependencies":{"lighthouse":"13.7.0"}}\n' \
  > /tmp/yads-button-audit-tools/package.json
pnpm --dir /tmp/yads-button-audit-tools install --ignore-scripts
export YADS_LIGHTHOUSE_MODULE=/tmp/yads-button-audit-tools/node_modules/lighthouse/core/index.js
pnpm test:button:capture /tmp/button-capture
pnpm test:button:audit /tmp/button-showcase-audit
pnpm test:button:focus /tmp/button-focus
pnpm test:button:contrast /tmp/button-contrast
pnpm test:button:layout /tmp/button-layout
# Fresh consumer needs an owned production-export server URL, not an old dev server:
YADS_BUTTON_LAYOUT_EVIDENCE=/tmp/button-consumer-layout \
YADS_BUTTON_FOCUS_EVIDENCE=/tmp/button-consumer-focus \
YADS_BUTTON_AUDIT_EVIDENCE=/tmp/button-consumer-audit \
node tests/button-registry-consumer.mjs <owned-built-showcase-url>
```

[Full evidence index](evidence/button-audit-81/README.md) links exact commands,
source/lock/payload snapshots, outcomes, source pixels/metadata and serial owned
server wrappers. Reconstruct archived consumer files by removing only the final
`.txt` suffix. No site stylesheet or Tailwind is present in the main consumer.
Lighthouse uses a new owned Chrome **after** the previous Playwright browser
closes, snapshotting explicit themes without reload loss. All flows run serially;
test-owned servers/browsers/consumer process groups close in `finally` and are
awaited. [Cleanup inspection](evidence/button-audit-81/cleanup.json) found no
matching owned processes. No unrelated process was stopped.

Applicable standards: `AGENTS.md`, `CONTEXT.md`, `docs/agents/*`, README, Button
verification/parity, Cloudflare release/provenance guidance, strict TypeScript,
ESLint/format configuration; `/implement`, `/tdd` including tests/mocking,
accessibility/WCAG, and two-axis code-review skill (including heuristic Fowler
smells). Baseline copies and full skill text are retained in
[standards](evidence/button-audit-81/standards-sources.txt). No ADR directory or
available LSP provider/tool exists; targeted TypeScript AST/direct source
inspection is retained. Design-taste was read; no UI redesign was performed.
**Documentation parity** remains equivalent reference-documentation coverage and
usability, not visual/API equivalence or accessibility acceptance.

Review bundle: `/tmp/yads-a11y-ticket-81/review/`, complete diff including all new
files, fixed baseline/HEAD, issue/parent/blockers, standards, full logs and source
handles for file-only reviewers. Source/index remain uncommitted/unstaged. No
merge, push, PR, deployment, parent edit/comment/closure or issue closure occurred.
The supplied first Standards review approved; its first Spec review required the
target-evidence correction above. Updated independent review and separate parent
acceptance remain required.

## Explicit exclusions

Real VoiceOver/NVDA/JAWS/TalkBack operation and spoken announcements; other
browsers/mobile platforms; native Windows High Contrast and OS magnification;
arbitrary consumer overrides/integrations/content/backgrounds; exhaustive
permutations; production deployment and published GitHub installation are **not
verified**. Programmatic name/state/status/tree evidence does not verify speech.
Viewport emulation is labeled separately from genuine zoom. No unrelated verified
component defect was found or remediated. No aggregate score, isolated fix or
documentation-parity result substitutes for bounded accessibility acceptance.
