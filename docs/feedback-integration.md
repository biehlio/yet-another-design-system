# Alert, Badge and Skeleton integration

## Scope and merge recipe

Integration branch: `chore/alert-badge-skeleton-integration`, starting at
`52a444687b6e29171b604034b1cda8d20eece6bd`.
Merge these durable owner commits in order, with `git merge --no-ff`:

1. Alert: `c31377b1e979e8e3f68eed96b1a120ffebb4e28c`.
2. Badge: `6c3df188a7693580040c7c05e9e616530326420c`.
3. Skeleton: `b1e920208b7e8e6241a3850bdb9b022974feb0fb`.

Resolve shared wiring additively: retain every registry item and catalog entry,
all showcase imports and route-map entries, the install component's item-type
and standalone-sample exclusions, and every package script (including release
scripts). Preserve both appended README sections. No owner implementation,
example, reference, story, test or fixture changes belong in this integration.
The lockfile and dependency declarations are unchanged from the base; there is
no lockfile conflict. Badge's registry consumer pins Slot separately from the
site's existing compatible Slot declaration.

Actual content conflicts occurred in `package.json`, `registry.json`,
`src/app/[[...slug]]/page.tsx`, `src/components/showcase-install.tsx` and (on the
Skeleton merge) `README.md`; the catalog merged additively. The final shared
wiring is checked against the base and all three owner trees, not merely against
the presence of the three new names.

## Reproduction and evidence

Use Node 24 and pnpm 10.30.3. Install with `pnpm install --frozen-lockfile` in
this worktree's own node_modules directory; do not symlink another worktree.
After committing this document, run on that exact report-bearing HEAD:

- `pnpm lint`, `pnpm typecheck`, `pnpm build`, `pnpm build-storybook`,
  `pnpm audit --prod`.
- `pnpm test:alert`, `pnpm test:alert:registry`, `pnpm test:alert:storybook`.
- `pnpm test:badge`, `pnpm test:badge:registry`, `pnpm test:badge:storybook`.
- `pnpm test:skeleton`, `pnpm test:skeleton:registry`,
  `pnpm test:skeleton:storybook`.
- `pnpm test:input`, `pnpm test:field`, `pnpm test:progress`.
- `node --test tests/release.test.mjs`.
- Existing `node tests/demo-smoke.mjs` and
  `node tests/storybook-smoke.mjs` cover Card; supply their expected base URLs
  using owned static servers on kernel-allocated loopback ports.

Run browser suites serially to avoid global clipboard interference. New suites
already use port 0 and finally-block browser/server cleanup. For older suites,
close only their own wrapper servers; never kill unrelated listeners.

Exact HEAD, commands, exit codes, full logs, structural/byte-identity checks and
final tree status are recorded outside the repository at
`/tmp/yads-feedback-reviews/manifest.json`. This location avoids self-referential
report-commit hashes. The manifest is authoritative for actual outcomes; this
document specifies the recipe, not advance claims of passing tests.

## Limits and acceptance

Fresh read-only source reviews and parent acceptance are required. Source bugs
must be fixed on the owning component branch, reviewed there, then merged into
this integration and affected gates rerun; do not fork implementations here.
Do not edit master or owner branches, push, create PRs, close issues or publish a
release. DOM/browser accessibility assertions are not physical screen-reader
verification. Local shadcn delivery tests do not verify unpublished GitHub URLs.
See each component's verification document for its supported behavior and limits.
