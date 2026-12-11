# Button focus and contrast — #80

**Both independent reviews approved; clean committed-revision checks passed.
Parent final acceptance pending; not yet accepted or closed.**
See [clean-commit evidence](evidence/button-focus-80/committed-final/README.md).
The overall bounded Chrome audit in #77 remains **incomplete**. No #81 work,
merge, push, PR, deployment or parent-issue edit is included. Documentation parity
is equivalent reference-documentation coverage/usability, not identical styling,
API equivalence or accessibility acceptance.

## Provenance

- Worktree/branch: `button-accessibility-audit`, `fix/button-accessibility-audit`.
  Starting source/index were clean. Fixed baseline (the unchanged HEAD during
  the original provisional work):
  **`3af9c00df1e9e8244614ea4b539bc41aebabbfd3`**, not moving master.
- Clean tested implementation A is
  **`f37f469d5ca56b9e36f1d5d529f2908e045c7952`**. All 1,139 reviewed paths,
  contents and modes were preserved exactly before committing; both independent
  reviews approved with no required fixes. A later approved evidence-only B adds
  final logs/report, not runtime changes. Checks/release pins identify **A**, not B.
  See [review/provenance record](evidence/button-focus-80/committed-final/reviews.md)
  and the clean-commit evidence index for manifests and tree-parity proof.
- #79 and #78 were closed with explicit maintainer acceptance before work began.
  [Issue/dependency snapshots](evidence/button-focus-80/blockers.json) retain that
  evidence. Unassigned #80 was claimed with `gh issue edit 80 --add-assignee @me`.
- The original candidate checks below are **provisional working-tree results**,
  not clean-commit results. Separate clean-A results are retained in `committed-final/`. Eight code/config/test paths have manifest identity (SHA-256)
  **`48bd4c547929917253410d49742435aec7ee3ba7c436d3920132191113649925`**.
  [Manifest](evidence/button-focus-80/tested-code-manifest.json) and
  [complete JSON-encoded code diff](evidence/button-focus-80/tested-code.diff.json)
  identify their exact bytes. Later report/evidence additions do not alter them.
- Release/install/source metadata pins HEAD, **not** the uncommitted correction.
  The local actual-CLI consumer installs the actual candidate registry payload;
  no published GitHub installation is claimed. No early commit was necessary.
- macOS arm64, Node 24.10.0, pnpm 10.30.3, Next 16.4.6, Playwright Core 1.65.2,
  installed Chrome **158.0.8127.108** (headless), axe-core 4.14.1, actual
  shadcn CLI 4.23.1. Checks ran December 9, 2026 UTC.
  [Environment](evidence/button-focus-80/environment.json) retains the details.

## Two real red → green slices

### Sticky disclosure covers the next focused link

At the built Button page, light theme, 390px: Tab to **On this page**, Enter,
Tab through its 17 links, then Tab again. Focus reaches the **Button** heading
link, but the still-open sticky popup entirely covers the control: **0/25**
hit-tested points are visible. Its external blue ring edge is not the component.
The rendered regression failed before the correction; its
[red screenshot/geometry](evidence/button-focus-80/red/occlusion/sections-tab-exit.png)
and [failure log](evidence/button-focus-80/logs/sections-red.json) are retained.

The minimal shared `PageNavigation` correction closes the native disclosure when
focus leaves it, **not** when focus moves between its descendants. Selection and
Escape remain supported. The same sequential flow now shows the heading link,
with its indicator; see [green](evidence/button-focus-80/showcase/Light-narrow/sections-tab-exit.png).
No Button primitive/API change or dedicated fixture was introduced.

**Normative qualification:** this is an approved, reproduced keyboard usability
correction, **not an unconditional WCAG 2.4.11 failure claim**. W3C's
[primary guidance](evidence/button-focus-80/standards/focus-not-obscured-minimum.json)
includes Note 2 for user-opened persistent disclosures that can be revealed without
moving focus, and distinguishes conventionally non-persistent dropdowns. The
intended interaction here is a compact section-navigation popup for immediate
selection/dismissal; native `details` alone does not settle its persistence class.
The supervisor approved retaining the correction with this qualification;
[direction](evidence/button-focus-80/scope-decision.json) is not acceptance.

A serial [baseline-product replay](evidence/button-focus-80/replay-baseline.json)
restored both product files to pinned HEAD, asserted **all `src/` matched baseline**,
built, and inspected the original flow. Focus stayed on Button: Escape outside
`details` did not close it; ArrowUp at scrollY 0 could not reveal it; repeated
ArrowDown (scrollY 40–320) and PageDown moved it offscreen without revealing it;
Home/PageUp returned to covered focus. All sampled states remained 0/25 visible.
[Every key, rectangle, popup state and screenshot](evidence/button-focus-80/baseline-reveal/results.json)
is retained. No working no-focus-movement reveal was verified by that procedure.
The original interaction's normative classification remains review-qualified,
not silently treated as an exception or a pass. **The corrected tested flow needs
no exception: the popup closes and the focused control is visible.** Independent
Spec review should assess this classification and the approved behavior scope.

### Keyboard-selected playground destination has no painted indicator

Keyboard selection of **Usage playground** correctly focuses its section, but
its heading is wrapped in a layout div. The shared direct-child-h2 focus selector
therefore painted no indicator. Focused and blurred viewport images were
**identical: 0 changed pixels**. The new rendered check failed first:
[red evidence](evidence/button-focus-80/red/destination/sections-destination-paint.json),
[log](evidence/button-focus-80/logs/destination-red.json).

One additional selector extends the existing indicator to that first heading
wrapper, without changing layout or preview Button styles. The same keyboard
selection now paints a visible heading outline: **960 / 3,840 / 15,360 changed
physical pixels** at 390px / actual 200% / actual 400%, respectively, in each theme.
[Focused](evidence/button-focus-80/showcase/Dark-zoom-400/sections-destination.png)
and blurred references plus paint counts are retained per layout. Blurring is
used only after recording the real keyboard-arrived focus to obtain a comparison
image; no programmatic focus is substituted for the traversal. This independently
reproduces and corrects the WCAG **2.4.7 Focus Visible** gap.

## Sequential focus verification

The two existing public seams remain: production-built showcase and a **fresh
isolated registry-installed consumer**, with no site stylesheet or Tailwind in
the main consumer. No internal component test API or shared-control fixture.

Each seam exercised light/dark × desktop 1280px, narrow 390px, actual 200% and
actual 400% Chrome zoom: **16 focus layouts**. Actual zoom reuses accepted #79's
Chrome Appearance preference procedure, in disposable persistent profiles.
Settings readback and visible Page zoom controls agree; outer width stays 1280,
inner width becomes 1280/640/320, DPR 1/2/4, visual viewport scale stays 1, root
font stays 16px and Button font 14px. The separate 390px viewport case is explicitly
**viewport emulation, not zoom evidence**. Each case retains settings screenshots
and [environment/metrics](evidence/button-focus-80/showcase/Light-zoom-400/environment.json).

- Showcase: **148** sequential controls at desktop; **99** at each other layout.
  Consumer: **40** at each layout, including six variants × four sizes. Every
  traversal returns to its first control without a trap. Actual order, accessible
  snapshots, rectangles, scroll positions and hit-test occluders are in each
  `order.json`; representative focused screenshots cover every Button section
  and each consumer variant. No forced focus or corrective scroll is used to
  pass these traversal checks.
- Playground menu: Enter entry to checked default, ArrowDown to secondary, Enter
  selection, actual deferred trigger-focus restoration, reopen/Escape/restoration.
  Section popup: all 17 links retain focus/visibility while navigating within it;
  Tab exit, Escape, link/fragment destination and destination focus are verified.
- Loading: keyboard arrival, stable name/focus, busy state, suppressed duplicate
  Space activation and one completed save. Consumer sequential transition traces
  also cover action Enter/Space counts, loading submit suppression, native disabled
  submit skipping, disabled-link skipping, pending-link Enter suppression and
  enabled native-link Enter navigation; explicit submit counts remain correct.
- Visibility combines actual keyboard input, settled rendered hit tests and
  screenshots. Computed outline width alone is **not** the obscuration oracle.
  AA requires the component not be **entirely** obscured; partial sampling due to
  viewport/local-scroll clipping is recorded, not incorrectly failed as AAA.

## Original contrast unknowns resolved through rendered evidence

[Original audit nodes](evidence/button-focus-80/original-unknowns.json) retain the
baseline selectors, HTML and reasons. The current whole-page axe runs reproduce
**21 mobile API-table incompletes per theme** and **four post-interaction
incompletes per theme**, with zero violations. Raw tool incompletes remain in
those outputs; they are not renamed automated passes.

The API cells map by **prop name and column**, not stale selector/count gates:
variant columns 2/3/4; size, loading, asChild, disabled columns 3/4; type columns
2/3/4; className and children columns 3/4; ref columns 2/3/4. The four other
unknowns are actually the Installation import paragraph, its
`{ Button, buttonVariants }` and `@/components/ui/yads-button` inline code, and
the following Copy sample paragraph — **not four Prism syntax tokens**.

For each node, the check scrolls the real document/local table to expose text
below sticky chrome, verifies rendered hit-testing, resolves foreground and all
actual ancestor background layers, and measures WCAG relative-luminance contrast.
Screenshot pixels independently corroborate the measured background and painted
ink (allowing text antialiasing). Unsupported background effects fail rather than
become an assumed background. No content/style is hidden, deleted or excluded.

**All 25 mapped nodes per theme pass:** light **16.02:1**, dark **15.10:1**, against
4.5:1 for their normal-sized text. Per-node screenshots, colors, sizes, ratios,
painted pixel coordinates and current axe target mapping are retained in
[light outcomes](evidence/button-focus-80/contrast/Light/outcomes.json) and
[dark outcomes](evidence/button-focus-80/contrast/Dark/outcomes.json). Both
`unresolved.json` files are empty; an additional/unmapped incomplete fails the
check. Tall two-dimensional table cells retain local scrolling and their #79
reflow exception, not a blanket contrast exception. Uniform paint is checked on
visible text fragments; offscreen computed colors alone are not the evidence.

Representative six-variant **normal/hover/focus** measurements run in both themes
on both seams, plus a meaningful action icon. Lowest tested normal-sized text
contrast is **4.73:1** (installed light destructive hover). Focus indicator
contrast minima are **16.43/13.58:1** on showcase light/dark and **16.89/16.17:1**
on consumer light/dark. Focus screenshots corroborate actual painted ring pixels,
not just a CSS declaration. Action-icon contrast passes 3:1. The outline boundary
is measured; text labels identify the other actions without requiring all fills
to contrast 3:1 with their surroundings. Inactive controls have the applicable
contrast exemption, not a false failure or a claim about active loading controls.
Large-text thresholds are size/weight-based, not inferred from screenshot zoom.
No claim covers arbitrary consumer backgrounds, overrides or every permutation.

## Serial validation and resources

### Final clean committed implementation

All **17 final clean-A commands passed serially once**, with clean worktree/index
before and after each, no failures and no retry-to-green. They cover release build
(lint, strict typecheck, six local/five release tests, export and all registry
items), focus/contrast, #79 showcase layouts, fresh focus/layout and separate
escaping consumers, shared choices/naming axe, Button docs/page/gallery/links,
shared-shell Switch page, gallery/link installations, homepage and release check.
No product/test/config source changed after review. All 16 sequential focus layouts,
24 layout/text/spacing cases, both actual zoom levels and both themes passed.
Each original contrast node has an explicit passing measured outcome; raw axe
incompletes remain honestly retained, with no unresolved mapped outcome.

[Clean-A commands, complete logs, per-case evidence, installed payload, release
hashes and cleanup](evidence/button-focus-80/committed-final/README.md) are durable.
The unchanged implementation A, evidence-only B distinction is intentional;
B was not built/tested and does not replace the tested A revision pins.
All owned browsers/static servers/consumer preview groups closed; final process
inspection found no matching owned process. No unrelated process was stopped.

### Historical provisional sequence

**17 `candidate-*` commands passed serially once** against the same eight-file
identity, with no failures or retry-to-green in that sequence:

- release build: lint, strict typecheck, 6 local + 5 release tests, production
  export, 33 registry builds and HEAD-pin checks;
- new showcase focus and contrast checks; #79's 12 showcase layout/text/spacing
  cases; a fresh actual-CLI consumer with 12 layout cases and eight focus cases,
  standalone TypeScript/Vite/Next-RSC builds, native/form/link/name/target contracts;
- separate unchanged adversarial escaping consumer; gallery and link fresh consumers;
- 27 rendered shared-choice consumers / 50 choices; 20 scoped naming axe scans
  with **zero violations and zero incompletes**; Button docs/page/gallery/links,
  shared-shell Switch page, homepage contracts/browser flows and release check.

After the baseline exception replay, the candidate was restored **byte-for-byte**,
release-built again and focus/contrast rerun successfully at the identical source
identity. These three `restored-candidate-*` checks supply the retained final
showcase/contrast images. Earlier `final-*` names are **historical earlier-candidate
runs**, not final-candidate evidence. Two earlier harness errors (missing deferred
menu-focus wait and lowercase variant locator) and both genuine red results are
retained, not mislabeled product flakes. A packaging-only package-exports lookup
error and its correction are disclosed in `packaging-notes.json`.

[Exact commands/manifests/timestamps](evidence/button-focus-80/commands.jsonl) and
[complete JSON-encoded logs](evidence/button-focus-80/logs/) include all runs.
[Evidence index](evidence/button-focus-80/README.md) links installed source/payload,
primary standards and reproducible test-owned serving procedures. All flows close
their owned browser/server; detached consumer preview groups are terminated and
awaited. [Process inspection](evidence/button-focus-80/cleanup.json) found no
matching owned processes; no unrelated process was stopped. No unrelated component
defect was verified. No staging or committing was performed.

## Reproduce / limits

```sh
pnpm release:build
pnpm test:button:focus /tmp/yads-a11y-ticket-80/rerun-focus
pnpm test:button:contrast /tmp/yads-a11y-ticket-80/rerun-contrast
# Use the retained run-owned procedure for an owned out/ URL:
YADS_BUTTON_FOCUS_EVIDENCE=/tmp/yads-a11y-ticket-80/rerun-consumer \
  node tests/button-registry-consumer.mjs <owned-built-showcase-url>
```

The file-only reviewer bundle is `/tmp/yads-a11y-ticket-80/review/`: complete diff
including new files, fixed baseline/HEAD, empty commit list, issues/blockers,
standards and source/evidence handles. **Independent Standards and Spec reviews
approved the unchanged candidate; final parent acceptance remains required.**
No current executed #80 contrast node is unresolved; the historical disclosure
classification remains explicitly qualified and was approved with that limitation.
This report does not itself accept #80 or the overall audit.

Real screen readers/speech, other browsers, native Windows High Contrast,
OS magnification, arbitrary consumer integration/CSS, production and published
GitHub delivery are outside scope and **not verified**. DOM/status/tree exposure
is not proof of speech. This is not WCAG certification or general conformance.
