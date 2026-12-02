# Switch #32 verification

Candidate starts at `d00b839` on `feat/switch-documentation-parity`, based on the
palette-audited master `538f431`. This record covers #32 only, not all of #26.

## Evidence

- `pnpm install --frozen-lockfile`: passed in the integration worktree. No
  dependency or lockfile changes. pnpm reported its existing ignored-build-script
  warning for esbuild; both production builds succeeded.
- `pnpm typecheck`, `pnpm lint`, `pnpm build`, `pnpm build-storybook`: passed.
  Storybook's existing chunk-size advisory is non-blocking.
- Every runtime command listed in `switch-documentation.md` passed: 20 scripts,
  including six local launcher tests, the complete Button journeys/registries,
  Card/landing/demo, hydration, both palette audits, and 34 Storybook stories
  exercised in both themes with their play functions.
- New browser tests were red before implementation: opening Checked control
  absent; short final installation anchor unable to align/activate; playground
  Storybook story absent; fresh consumer unable to resolve installed yads-switch
  before the helper supported Switch. Each passed after its slice.
- Fresh Switch test copied the actual collapsed modules via clipboard, installed
  the local registry through real shadcn@4.23.1, verified Radix/clsx and delivered
  TSX/CSS, compiled TypeScript, built Vite and Next/RSC, and rendered repeated
  controlled modules without site CSS. Unique control/description IDs, arbitrary
  text, blank labels, label positions, disabled tab skipping, scoped colors,
  44×24 geometry, thumb travel, focus and reduced motion passed.
- Screenshot locations and reproduction commands are in
  `switch-documentation.md`. Opening desktop/mobile documentation and installed
  consumer captures were inspected. One transient Chrome screenshot-process
  termination was resolved by rerunning the same navigation test; subsequent
  runs passed unchanged.

Self-review against AGENTS/domain guidance and #32 found no blocking standards or
spec issues. Public Switch implementation/API/CSS, registry manifest, palettes,
Button anchors/content and Card were not changed. The shell extraction retains
Button behavior; only a short final section's minimum height was added for
reliable navigation. Independent acceptance review is still required.

## Deliberately unverified

Nothing was pushed, merged, deployed or changed in the tracker. The local registry
consumer proves candidate delivery, **not** delivery of an unpublished GitHub SHA.
Rebuild after committing so installation/resources identify the feature revision.
After publication, rerun the supported full GitHub selector consumer option against
the displayed revision and check resource URLs. Native-form/gallery/reference
coverage belongs to later tickets and is not claimed here.
