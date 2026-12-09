# Clean committed-candidate validation — #78

Tested commit A: `8904f100d6ce226b9fd1883e6e89ef155d8c1cdb`.
Pinned ticket baseline: `e6a2d9f94ef391e0a2e4675c33dff35c66d1a4a7`.
Branch: `fix/button-accessibility-audit`. All checks ran with clean A and empty
index on December 9, 2026 UTC (December 8 local). No product/test changes followed
review. The later evidence-only commit B does not supply a second runtime build:
release/source-link/install metadata in the tested export correctly pins **A**.

## Results

- `pnpm release:build`: lint, strict typecheck, 6 local tests, 5 release tests,
  production Next export, all 33 registry builds and A-pinned release check pass.
- All 41 checks in `commands.jsonl` ran serially once and passed. No retries,
  skipped failures or source changes occurred during this committed run.
- Naming regression covers 27 page consumers / 50 shared choices in both themes,
  plus Button disabled/icon behavior at 1440/390px. All affected consumer smoke
  flows, four Button documentation flows, three fresh real shadcn@4.23.1 consumer
  installations/builds, Storybook build and affected Button/Switch/Textarea play
  assertions passed. Main consumer TypeScript/Vite and Next/RSC builds passed.
- 20 axe scans (light/dark × 1440/390 × initial/changed/disabled/reset/open): zero
  violations **and zero incomplete results**, independently inspected after the
  script completed. Each of 16 non-open scans passes all three trigger label/name
  nodes. Four modal-menu scans correctly treat the hidden background triggers as
  inapplicable. Raw individual results and rendered trees are in `axe/`.
- Lighthouse 13.7.0: score 100, label-content-name-mismatch score 1, no failed
  audits; individual/manual outcomes retained in the full JSON and summary.
- Expected existing Vite ignored `use client` and Storybook chunk-size warnings
  are retained, not suppressed. The separate Next/RSC production build passed.
- At clean A, `git diff --check`, clean status and empty index verified after
  checks. For evidence commit B, the global staged diff-check reports whitespace
  in four **raw command logs only**. The supervisor approved preserving raw bytes;
  [exact paths/reasons/full output](diff-check-exceptions.json) retain this narrow
  exception. Selective diff-check excluding only those logs passes for all code,
  config, scripts, tests, authored Markdown/JSON and other evidence. No global
  B diff-check success is claimed.

## Reproduction and resources

Each log records exact command, A revision, start/end and exit code. For suites
requiring a URL, serve only A's `out/` or `storybook-static/` on an ephemeral owned
loopback port; procedures and the original serial runner remain in the parent
report/evidence. Newer suites serve their own built artifact. Never use an old
server. Temporary wrapper source is supplementary at
`/tmp/yads-a11y-ticket-78/committed-final/run-checks.mjs`; exact commands/results
and sufficient normal invocation procedures are retained durably here.

Each flow closed its owned browser/server(s), with finally-based process-group
cleanup for owned child commands. Process snapshots before/after were inspected:
no owned Chrome, consumer/Vite/Next, Lighthouse or static server remained. An
unrelated pre-existing Chrome session was not used or stopped; no unrelated
process was stopped. Raw process snapshots stay in /tmp, not committed because
they include unrelated local process details.

## Review provenance and staging

Both independent axes approved the original candidate; see `reviews.md`.
All 98 reviewed paths/modes/blobs were compared to the supplied snapshots before
commit A. Original complete diff digest:
`3a3029edf601531f2fd2ca7b10957cb7622d105d0e1784ed5b2d9696ffcb447c`.
The original diff concatenated tracked then new files; Git's staged diff sorts
all paths. Therefore whole-diff byte equality after staging was an invalid
ordering comparison, replaced with canonical path/mode/blob checks.
Repository `core.autocrlf=input` initially normalized three CRLF pairs each in
five raw historical evidence logs. With supervisor approval, command-local
`git -c core.autocrlf=false add --renormalize` preserved exactly those reviewed
bytes. No config/content change or reset occurred. These staging assertions
preceded tests; they are not hidden failed tests or retry-to-green.

`staged-blob-manifest.json` proves reviewed A contents. `evidence-only-paths.txt`
lists A→B changes; `runtime-tree-parity.json` records identical indexed non-doc
objects before B. B changes documentation/evidence only; its post-commit
path-list, tree parity, selective diff-check (with raw-log exception above) and
clean status are verified separately and
reported with the acceptance request. No runtime tests are attributed to B.

## Acceptance boundary

#78 naming correction only: final parent acceptance/issue closure was still
pending when this evidence commit was prepared. No merge, push, PR or deployment.
Parent #77 and later tickets were not changed. Overall bounded Chrome audit is
**incomplete**: actual zoom, text resizing/spacing, comprehensive focus obscuration,
original whole-page contrast unknowns and later fresh-consumer audit matrix are
not resolved here. No resize/emulation is claimed as real browser zoom; DOM and
accessibility-tree checks do not prove screen-reader speech or WCAG conformance.
Documentation parity is a separate coverage/usability concept.
