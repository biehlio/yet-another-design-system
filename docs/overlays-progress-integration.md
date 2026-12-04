# Popover / Alert Dialog / Progress integration rehearsal

Integration-only branch: `chore/popover-alert-dialog-progress-integration`.
Base: `b4b0a195a6ad2255f217ba23af3c2bace4555b97` (`master` at start).
This records coexistence verification, not authorization to merge upstream.

## Inputs and merge recipe

Merge these durable heads, in order, with `git merge --no-ff` on a separately
authorized target branch at the base:

1. Popover `724a87412141bc217f8320bdcf7ccf626282b8f7` (`feat/popover`, #57).
   This merge is clean. Preserve its parent-approved nearest-theme CSS changes
   to existing Button, Field and Input as component-owned implementation.
2. Alert Dialog `b91bf6652d0f45c1303f4f9ea263fe038c9006ab`
   (`feat/alert-dialog`, #58). Resolve conflicts in `registry.json` and
   `src/components/showcase-install.tsx` by retaining both registry items, both
   item-type literals, and both component-specific sample/install caveats.
3. Progress `9038346441c8d09545f3b486e8a1227b35f3be6f`
   (`feat/progress`, #59). Resolve conflicts in `package.json`, `pnpm-lock.yaml`,
   `registry.json`, `src/app/[[...slug]]/page.tsx`, and
   `src/components/showcase-install.tsx` additively. Keep both Popover and Progress
   direct dependencies/importer records, every registry item, route import/map
   entry and install item literal. Preserve Progress's omission of the generic
   Tailwind notice, plus all previous sample-specific caveats.

Source merge: `cce9a2e`. The automatically merged README, catalog, test scripts,
lock package/snapshot records and other shared additions retain all three
contributions. Do not replace whole shared files with one component's version.
Do not regenerate/update dependency versions. The full additive lock union
passes a frozen install; inline empty snapshots must also be preserved.

All 60 component-owned changed files are byte-identical to their originating
heads, including the existing Button/Field/Input CSS owned by Popover. No
component implementation, test, story, example or fixture is changed locally.
The external `check-invariants.py` checks byte preservation, complete shared
scripts/dependency/registry/catalog preservation, lock package/snapshot union,
worktree-local `node_modules`, empty index and clean working tree.

## Final-HEAD verification and evidence

The subsequent documentation commit carries this report. To avoid a
self-referential commit hash, `/tmp/yads-overlays-progress-reviews/final-head.txt`
identifies the exact report-bearing HEAD. `final-results.tsv` records that SHA,
each actual command and exit code; each command log starts with the same SHA.
Only that manifest and logs establish gate outcomes. Preliminary logs are not
final-HEAD evidence. All evidence tools and logs remain outside the repository.

Environment: Node `v24.10.0`, pnpm `10.30.3`, installed Chrome channel through
Playwright. This worktree owns its frozen install; its `node_modules` is not a
symlink to another worktree (package-manager internal links are normal).

Required final-HEAD recipe:

- `pnpm install --frozen-lockfile`, `pnpm lint`, `pnpm typecheck`, `pnpm build`,
  `pnpm build-storybook`, `pnpm audit --prod`.
- All nine `test:{popover,alert-dialog,progress}` smoke, `:registry` and
  `:storybook` scripts.
- Input and Field smoke/registry/Storybook suites; Button docs/page/registry,
  gallery and link smoke/registry/Storybook regressions.
- Existing Dialog, Tooltip and Slider smoke suites.
- External composed Alert Dialog consumer probe: explicit light island under
  `html.dark`, nested dark, live class updates, standalone Input/Field/Button
  colors and portaled controls, with no Tailwind/reset/site stylesheet.
- Preservation checks, `git diff --check`, clean branch and empty index.

Browser suites run serially to avoid shared clipboard contention. Existing
static helpers bind `127.0.0.1` on port `0`; older Button consumer helpers reserve
an ephemeral port before launching their own strict-port Vite preview. Wrappers
also use port `0`. Each test/wrapper closes only its own browser, listener and
spawned preview; no unrelated listener is stopped. Successful temporary
consumers are removed unless deliberately retained for diagnostics. Screenshots
use the suites' `/tmp/yads-*.png` paths.

## Limits and acceptance

Popover's nearest-theme CSS adjustments use CSS `@scope` in **Button, Field and
Input**, not a generic overlay/theme rewrite. Browsers without `@scope` support
can ignore these dark-theme rules (falling back to their local light defaults);
nearest-theme/dark behavior in those browsers is not verified or guaranteed.
Chrome-only browser gates do not establish Firefox/Safari/version-matrix
coverage. Alert Dialog follows nearest explicit `.light`/`.dark` classes;
its implementation does not promise Popover's additional `data-theme` support.

Local fresh shadcn consumers verify the candidate registry, not public GitHub
installation of this unpublished integration head. Build warnings may include
Storybook bundle sizes, Vite ignored `use client` directives and pnpm's ignored
esbuild build scripts; actual warnings/failures and audit results belong to the
exact-HEAD manifest/logs, not assumptions in this recipe.

Fresh concurrent read-only reviews and parent acceptance are required; gate
success alone does not replace them. Report actual component issues to the
parent. Any reviewed follow-up fix must originate on its owning component
branch, be merged here, preserve component byte identity, and rerun affected
final-HEAD gates. No master/component-branch edits, pushes, PRs, subagents or
issue closures are authorized as part of this integration.
