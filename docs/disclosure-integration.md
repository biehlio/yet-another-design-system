# Accordion / Tabs / Tooltip integration rehearsal

Integration-only branch: `chore/accordion-tabs-tooltip-integration`.
Base: `8a1b0ec`. This report records coexistence verification, **not** a merge to
master or authorization to merge this branch upstream.

## Integrated inputs

- Accordion: `e9c363a6b0fe85513658db0a2a4501a0a877f26b` (`feat/accordion`, #54).
- Tabs: `e67b37a9a4eb0978f25579d9a7fbea3a8445de4d` (`feat/tabs`, #55).
- Tooltip: `a6401421bce90bd02f2beb7d189aeebdd7629ab8` (`feat/tooltip`, #56).

Source merge: `11c52f138787a9889c95c9cb8e4d59b2ec050ff7`.
The subsequent documentation commit carries this report. To avoid a
self-referential hash, `/tmp/yads-disclosure-reviews/final-head.txt` identifies
the exact report-bearing HEAD; `final-results.tsv` records that SHA, each
command and its exit code. Each final validation log also starts with the SHA.
Only the final manifest establishes gate outcomes; this command list is not
itself a claim that a gate passed.

## Merge recipe and resolutions

On a separately authorized target branch at the base, use `git merge --no-ff`
for Accordion, then Tabs, then Tooltip. Preserve both additive contributions
rather than choosing whole shared files from one side.

1. Accordion merges cleanly.
2. Tabs conflicts in `package.json`, `pnpm-lock.yaml` and
   `src/components/showcase-install.tsx`. Union the new test scripts and item
   literals. Preserve Tabs' omission of the Tailwind notice, along with Field's
   existing omission and Input Group's self-contained sample notice.
3. Tooltip conflicts in those three files plus `registry.json`,
   `src/lib/catalog.json` and `src/app/[[...slug]]/page.tsx`. Union scripts,
   dependencies, registry items, catalog entries, route imports/map entries and
   install item literals. Preserve Tooltip's specific sample notice, including
   its separate Button installation caveat, and Tabs' omitted notice.
4. Lockfile resolution must retain all three pinned direct dependencies and the
   complete union of package and snapshot entries, including inline empty
   snapshots (`: {}`). Do not deduplicate different Radix versions: Tabs' pinned
   release uses some different transitive versions from Accordion and Tooltip.
   The first local lock merge omitted inline snapshots; the first frozen install
   failed. The corrected source merge restores the complete additive union;
   its frozen install passed. Initial failure and repair logs are retained.
5. Retain the automatically merged README additions and all component-owned
   docs, examples, sources, CSS, stories, fixtures and tests unchanged.

All 59 component-owned files are byte-identical to their originating branch.
All existing and incoming package scripts/dependencies, registry records and
catalog entries are preserved. The external `check-invariants.py` verifies
these assertions. No component implementation or test was changed locally.

## Final validation recipe and evidence

Environment: Node `v24.10.0`, pnpm `10.30.3`, installed Chrome channel used by
Playwright. Dependencies are installed in this worktree with
`pnpm install --frozen-lockfile`; `node_modules` is not a symlink to another
worktree. Package-manager-managed internal links are normal.

Run the following on the report-bearing HEAD, recording exact SHA and exit code:

- `pnpm install --frozen-lockfile`
- `pnpm lint`, `pnpm typecheck`, `pnpm build`, `pnpm build-storybook`
- `pnpm audit --prod`
- `pnpm test:accordion`, `pnpm test:accordion:registry`, `pnpm test:accordion:storybook`
- `pnpm test:tabs`, `pnpm test:tabs:registry`, `pnpm test:tabs:storybook`
- `pnpm test:tooltip`, `pnpm test:tooltip:registry`, `pnpm test:tooltip:storybook`
- `pnpm test:input`, `pnpm test:select`
- Component/source preservation checks, `git diff --check`, clean working-tree
  and empty-index checks.

Logs, merge transcripts, invariant checker and exact exit-code manifest live
outside the repository at `/tmp/yads-disclosure-reviews/`. Screenshots use each
suite's `/tmp/yads-*.png` paths. The browser suites run serially to prevent
clipboard contention. Their existing helper binds `127.0.0.1` with port `0`
(kernel allocation); suites close their own browsers/listeners and remove
successful temporary registry consumers. No unrelated server is stopped.

These suites exercise built documentation, pinned install/source links,
clipboard examples, actual fresh shadcn consumers without Tailwind/site CSS,
dependency/file closure, TypeScript/Vite builds, keyboard/focus/semantics,
themes, responsive layouts and Storybook play functions. Existing Input and
Select smoke suites provide shared-shell regression coverage.

## Limits and acceptance

No master/component-branch edits, pushes, PRs, issue closures or integration-only
component changes are authorized or made. Fresh component source reviews and
final integration acceptance are owned by the parent; gate success alone does
not replace that review. Follow-up component fixes must originate on their
owning branch and be merged here, followed by affected final-HEAD validation.

Public GitHub installation of this unpublished revision is not verified by
local registry consumers. Expected nonblocking tooling output can include
Storybook bundle-size warnings, Vite ignored `use client` directives and
pnpm's ignored esbuild build-script notice. Consult the final manifest/logs for
actual failures, audit results and any remaining limitations before acceptance.
