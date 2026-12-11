# Shared playground accessible names — #78 implementation evidence

**Status: independently reviewed and committed; final clean-commit checks pass;
parent acceptance and #78 closure pending.**
This report concerns [#78](https://github.com/biehlio/yet-another-design-system/issues/78)
only. The bounded Chrome audit in #77 is still **incomplete**. Documentation
parity means equivalent reference-documentation coverage/usability, not
accessibility acceptance, identical styling or API compatibility.

## Final committed-candidate evidence

Tested implementation commit **A**:
`8904f100d6ce226b9fd1883e6e89ef155d8c1cdb`, on `fix/button-accessibility-audit`.
It preserves all 98 reviewed file contents/modes against the fixed baseline
`e6a2d9f94ef391e0a2e4675c33dff35c66d1a4a7`; the original complete review diff's
SHA-256 is `3a3029edf601531f2fd2ca7b10957cb7622d105d0e1784ed5b2d9696ffcb447c`.
The independent Standards and Spec reviewers both approved **#78 only**, with no
required fixes. Their [summaries](evidence/button-playground-78/committed-final/reviews.md)
and [canonical reviewed-blob manifest](evidence/button-playground-78/committed-final/staged-blob-manifest.json)
are durable.

All final checks ran **serially at clean A**, with an empty index, once each:
release build (including lint/typecheck/local/release tests/production export/
registry build/revision verification), Storybook build, 27-consumer naming
regression, affected consumer/page flows, three fresh real pinned-shadcn Button
consumer contracts, affected stories, 20 axe scans and supporting Lighthouse.
Every command passed; no failed checks were retried or weakened. The 20 scoped
axe scans have zero violations **and zero incomplete results**. Lighthouse's
individual label/name audit passes; its score 100 is not a conformance claim.

[Final evidence index](evidence/button-playground-78/committed-final/README.md),
[exact commands/results](evidence/button-playground-78/committed-final/commands.jsonl),
[release log](evidence/button-playground-78/committed-final/release-build.txt),
[axe results](evidence/button-playground-78/committed-final/axe-summary.json) and
[Lighthouse results](evidence/button-playground-78/committed-final/lighthouse-summary.json)
supersede the earlier provisional validation below. Full individual audit JSON,
rendered trees, screenshots and all final command logs are retained alongside.
Owned browser/server flows were closed; no unrelated process was stopped.

This later evidence-only commit **B** changes documentation/evidence only. Its
[changed-path record](evidence/button-playground-78/committed-final/evidence-only-paths.txt)
and [non-documentation object parity](evidence/button-playground-78/committed-final/runtime-tree-parity.json)
are recorded separately. Runtime/tests/dependencies/configuration are identical
to A. The tested export/source/install metadata pins **A**, not B; no build or
browser result is attributed to B. Post-commit diff/clean/parity checks and B's
exact SHA accompany the parent acceptance request and any authorized #78 closure.
B's global staged diff-check reports whitespace in four unmodified raw command
logs only; the supervisor approved preserving those bytes, with a selective
check excluding exactly those logs. [Full output and exact exceptions](evidence/button-playground-78/committed-final/diff-check-exceptions.json)
are retained; no global B diff-check success is claimed.
No merge, push, PR, parent edit or later-ticket implementation was performed.
**The overall bounded Chrome audit remains incomplete**, with the limitations
below unchanged.

## Pre-commit scope and provenance (historical)

The remainder records the reviewed implementation process before A; statements
about provisional working-tree state refer to that earlier stage, not final HEAD.

- Worktree: `yads-component-worktrees/button-accessibility-audit`;
  branch: `fix/button-accessibility-audit`.
- Clean starting HEAD and current HEAD:
  `e6a2d9f94ef391e0a2e4675c33dff35c66d1a4a7`.
  #78 was already assigned to `biehlio`; its body and GitHub dependency API
  both reported no blockers. Parent #77 was read, not edited.
- These are **provisional working-tree results**, not clean-commit results.
  The tested code diff (tracked edits plus both new test files) has SHA-256
  `be334b6d5618395d94b746761682e607c16486fdceee89a6cd349d4c273b9d8a`.
  [Per-file SHA-256 manifest](evidence/button-playground-78/tested-code-manifest.json)
  identifies all 13 code/package/test files. This report, its evidence copies
  and the documentation cross-link were added afterward; they do not alter
  the built component, tests or registry payload.
- The local release export, install commands and source links still identify
  HEAD, because that is how existing release plumbing works. The working-tree
  build is **not** a release of that clean commit. No early candidate commit
  was necessary. No files were committed or staged, no merge/push/PR/deployment
  was performed, and neither #77 nor #79–81 was edited or closed.
- Environment: macOS arm64; Node `24.10.0`, pnpm `10.30.3`, Next `16.4.6`,
  Playwright Core `1.65.2`, installed Google Chrome `158.0.8127.108`,
  axe-core `4.14.1`, Lighthouse `13.7.0`, real shadcn CLI `4.23.1`.
  Final checks ran on December 8, 2026 local time (December 9 UTC).

## Change

`PlaygroundChoice` resolves its displayed option once and uses that same label
in its accessible name: e.g. `Variant: default`, `Icon placement: Leading`.
Object-backed choices expose human-readable labels, not values such as `start`.
The existing `label ?? value` display fallback is retained exactly. No current
production consumer supplies an unmatched value, so that fallback has no
separate rendered state reachable at the approved seams; no internal test API
or special fixture was added to manufacture one.

There is no Button primitive, public API, menu-role, event-handler, CSS or layout
change. The shared interaction helper uses field-specific semantic queries as
selection text changes, scopes radio items to the opened named menu, and still
waits until the real trigger is `document.activeElement` after dismissal. Radix
names its menu from the trigger (`aria-labelledby` takes precedence over the
content's `aria-label`); the menu helper accounts for this too. Obsolete Button,
Switch, Input and NativeSelect queries and three affected Storybook play
functions were adapted without positional or unnamed trigger clicks.

## Red → green

The agreed boundaries were the **production-built documentation pages** and
**fresh real registry-installed consumers**, not source-string or internal tests.

1. Build unchanged baseline product with `pnpm build`. Add one rendered Variant
   computed-name regression. It fails `0 !== 1`: the accessibility snapshot shows
   `button "Variant": default`, `button "Size": default` and
   `button "Icon placement": None`. See [red output](evidence/button-playground-78/red.txt)
   and the retained [initial tracer](evidence/button-playground-78/red-tracer.mjs.txt).
2. Baseline axe scans, light/dark at 1440/390 CSS pixels, independently identify
   the same three `label-content-name-mismatch` failures (WCAG 2.5.3) per scan,
   with no incomplete checks in that playground scan. See
   [baseline nodes/results](evidence/button-playground-78/axe-base.json).
3. Apply the small shared correction; rebuild. The same Variant regression
   passes. See [green output](evidence/button-playground-78/green.txt).
4. The existing Button documentation flow then fails on the obsolete exact-name
   helper query. Adapt that helper and affected queries, not the semantic
   contract. Its first adaptation also exposed the menu's computed-name
   precedence described above. The Button flow then passes. See
   [helper red](evidence/button-playground-78/helper-red.txt) and
   [helper green](evidence/button-playground-78/helper-green.txt).
5. Extend coverage incrementally to the real consumers. One new ArrowDown
   assertion initially sampled focus before Radix's deferred update; it now
   waits for actual focused radio item rather than adding a sleep. Adding audit
   tree capture initially tried to query the background region while a modal
   menu made it inaccessible; open-state capture now snapshots the menu instead.
   These harness failures and the Lighthouse dependency-setup failure are
   retained in the evidence directory, not attributed to product defects.

## Consumer inventory and behavioral verification

`tests/playground-choice-smoke.mjs` inventories **27 page consumers / 50 choices**:

| Page | Shared fields |
| --- | --- |
| Button | Variant, Size, Icon placement |
| Switch | Label position |
| Checkbox | State |
| Input, Textarea, NativeSelect, Input Group | Field state (one per page) |
| Field | Orientation |
| Radio Group | Orientation, Group state |
| Select | Select state |
| Slider | Thumbs, Orientation, Availability |
| Accordion | Expansion mode, Single collapse, Availability |
| Tabs | Orientation, Activation mode, Access tab |
| Popover | Side, Mode |
| Tooltip | Side, Hover delay |
| Badge | Variant |
| Alert | Variant, Semantics, Content |
| Progress | Value, Maximum |
| Table | Data |
| Avatar | Fallback delay, Identity |
| Skeleton | Preview state |
| Separator | Orientation, Meaning |
| Breadcrumb | Separator |
| Collapsible | Availability, Mounting |
| Toggle | Availability, Label |
| Toggle Group | Selection, Availability, Orientation, Direction |
| Aspect Ratio | Ratio, Parent width, Media fit |

All 50 choices pass initial, changed and reset **computed name** checks with
independently specified displayed labels, checked radio state, Enter/Space
opening, Escape dismissal, pointer selection and actual restored trigger focus,
in explicit light and dark themes. Object-label cases include `Chevron` versus
`›`, `Read only` versus `readOnly`, `8 items` versus `8` and `Leading` versus
`start`. Source imports and queries were inventoried with TypeScript AST/file
inspection; no extra LSP tool was available in the worker allowlist.

Button adds multiple icon-placement changes, keyboard ArrowDown/Space selection,
independent meaningful icon-only action naming/decorative SVG, disabled
`Icon placement: Icon only`, disabled pointer non-opening and Tab skipping,
then reset to enabled `Icon placement: None`, in each theme at 1440 and 390px.
Accordion's dependent disabled Single collapse trigger also retains its name.
This suite and the existing affected page suites all pass; full final results
are retained in [final affected validation](evidence/button-playground-78/final-affected-validation.txt)
and [final Button validation](evidence/button-playground-78/final-button-validation.txt).

## Final serial checks

Every command below passed. Each browser flow closed its test-owned Chrome and
loopback server(s) before the next command. A temporary serial runner provides
an ephemeral documentation URL for older suites that require one; newer suites
serve their own built artifact. Its complete source and exact allocated URLs
are retained in [runner](evidence/button-playground-78/run-serial.mjs.txt),
[command history](evidence/button-playground-78/results.jsonl) and full logs.
The command history includes earlier runs and the disclosed harness failure;
the final validation logs identify the final passing runs.

| Command / suite | Outcome |
| --- | --- |
| `pnpm install --frozen-lockfile` | Pass; existing pnpm policy skips esbuild install scripts |
| `pnpm release:build` (final run) | Lint, strict typecheck, 6 local tests, 5 release tests, Next production export, all 33 registry builds and local revision-pin check pass |
| `node --test --test-concurrency=1 tests/homepage-components.test.mjs tests/homepage-smoke-target.test.mjs` | 18 pass; unrelated CMS tests not run |
| `pnpm build-storybook` | Pass; existing Vite chunk-size warning |
| `node tests/playground-choice-smoke.mjs` | All 27 consumers / 50 choices pass in both themes |
| `node tests/button-{docs,page,gallery,links}-smoke.mjs <owned-url>` | All four existing Button flows pass |
| `node tests/button-{registry-consumer,gallery-registry-consumer,links-registry-consumer}.mjs <owned-url>` | All three fresh installations / copied-example builds / browser contracts pass |
| All existing affected consumer smoke suites | All 27 pages pass; also Switch docs/page suites; full names and output in final affected log |
| `node tests/storybook-smoke.mjs <owned-storybook-url>` | 34 stories in both themes, including updated Button/Switch play functions, pass |
| `node tests/textarea-storybook.mjs` | 11 stories, including updated Textarea play function, pass |
| `node tests/playground-choice-a11y.mjs /tmp/yads-a11y-ticket-78/axe-final` | 20 scoped axe scans; zero violations and zero incomplete results |
| Temporary `lighthouse.mjs` (source retained) | Mobile-navigation supporting audit; score 100, **individual label/name audit passes**, zero failed audits; manual checks remain manual |
| `git diff --check` | Pass; no staged files |

Fresh consumers used real **local candidate** shadcn payload installation, not
an older published GitHub revision. They copy real clipboard examples, install
actual dependencies, pass TypeScript and standalone Vite production builds;
the main Button suite also passes Next/RSC production build with server-side
`buttonVariants()`. Existing gallery comparisons (six variants/four sizes),
loading/native disabled/form behavior, link roles/disabled/pending behavior,
keyboard activation and focus, meaningful icon naming, reduced motion and
light/dark scoped styling contracts remain intact. This is not a published
GitHub install or production delivery verification. Vite's existing ignored
`use client` bundling warnings are retained; the separate Next build succeeds.

## Automated accessibility evidence and limitations

The final axe matrix is light/dark × 1440/390 × initial/changed/disabled/reset/open.
Tags are `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa`.
Scope is the actual Button usage playground, plus the portalled menu while open.
[Durable per-scan results](evidence/button-playground-78/axe-final.json) retain
all violations/incompletes, passed/inapplicable rule IDs, the three matching
label/name pass nodes and rendered accessibility trees. The open modal menu
hides background controls from accessibility inspection; its label/name rule
is inapplicable, not an additional trigger pass. Other 16 scans each have
three label/name pass nodes. Full raw axe reports remain supplementary in
`/tmp/yads-a11y-ticket-78/axe-final/`.

An earlier scan sequence left the Size field label overlapped by sticky chrome
after reset and returned `color-contrast` **incomplete**, not a verified failure.
Those eight results are retained in
[earlier scan results](evidence/button-playground-78/axe-candidate.json).
Final evidence capture scrolls the real playground into view for screenshots
between states, allowing those same nodes to be evaluated without hiding or
suppressing them; all final scoped scans have zero incompletes. This does **not**
resolve the original whole-page mobile API-table/code-token contrast unknowns,
or establish focus-not-obscured behavior through all keyboard/zoom layouts.
Those remain outside this naming ticket's verification result.

[Lighthouse individual results](evidence/button-playground-78/lighthouse-summary.json)
show `label-content-name-mismatch` score 1 with no failing elements, not just an
aggregate score of 100. Supporting Lighthouse coverage here is one default
mobile/light navigation, not the parent's full later audit matrix. Final
light/dark desktop/narrow playground screenshots are retained alongside the
JSON results; representative dark desktop and light narrow disabled captures
were visually inspected. No visual redesign is involved.

**No overall WCAG conformance or final audit acceptance is claimed.** Actual
browser zoom, text resizing/spacing, comprehensive focused-control obscuration,
original whole-page contrast unknowns, and the later audit's fresh-consumer axe
matrix are not completed by this correction. No viewport resize, root-font
change or page-scale emulation is presented as real browser zoom. No real
VoiceOver/NVDA/JAWS/TalkBack, Firefox/Safari/mobile-platform, OS high-contrast or
OS magnification result is claimed. Live-region DOM checks are not evidence of
spoken announcements. No new unrelated verified component defect was found.

## Reproduce and review

```sh
pnpm install --frozen-lockfile
pnpm release:build
pnpm test:docs:choices
pnpm test:docs:choices:a11y /tmp/yads-a11y-ticket-78/axe-rerun
# Existing Button and consumer commands require a fresh test-owned out/ server;
# use the retained serial runner or the procedure in button-documentation.md.
```

Applicable standards: root `AGENTS.md`, `CONTEXT.md`, `docs/agents/{domain,issue-tracker,triage-labels}.md`,
README verification/release instructions, `docs/button-documentation.md` and its
existing parity record; `.prettierrc`, ESLint and strict TypeScript settings.
No ADR directory is present. The /implement and /tdd skills (including tests and
mocking references) supply the confirmed-seam/red-green contract. Accessibility
skill and its WCAG reference supply WCAG 2.5.3 and evidence limitations;
[WCAG Label in Name](https://www.w3.org/WAI/WCAG22/Understanding/label-in-name.html)
and [axe rule](https://dequeuniversity.com/rules/axe/4.14/label-content-name-mismatch)
are the external criterion/rule sources. The design-taste skill was read;
layout/design changes and a redesign gate are not part of this name-only fix.
The code-review skill's Fowler smell baseline is retained with baseline standard
source copies in the review bundle, for judgement separately from hard standards.

Review bundle: `/tmp/yads-a11y-ticket-78/review/` contains `changes.diff` (including
new files), `files.txt`, `base-sha.txt`, `head-sha.txt`, `commits.txt`, `issue.json`,
`parent.json`, `blockers.json`, `standards-sources.txt`, `evidence-paths.txt`,
source snapshots and baseline standards. Reviewers need only file tools.
At that pre-commit stage, two-axis independent review remained required. Both
axes subsequently approved the unchanged candidate, as recorded above. No issue
is closed by this report; final parent acceptance remains a separate gate.

Cleanup: all owned browser/server flows finished and cleanup ran, including
owned consumer process-group cleanup. A final process inspection found no
owned showcase/consumer/audit server left running; unrelated editor TypeScript
servers were not stopped. Original fixed-path smoke screenshots were copied
under `/tmp/yads-a11y-ticket-78/screenshots/`; durable selected screenshots and
full test logs are in `docs/evidence/button-playground-78/`.
