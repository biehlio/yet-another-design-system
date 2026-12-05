# Navigation and disclosure integration (#71, #72, #73)

## Accepted sources and individual master integration

The starting master was `e7b31d0e0c9d8b24d53e97ca38b3b68d345e9f40`.
The accepted component sources are:

| Component | Owning source |
| --- | --- |
| Breadcrumb (#71) | `2990b2b685a05ea8d2c682462e657871bfaf7778` |
| Collapsible (#73) | `5408386872524d48057112340a749a498f18aaa3` |
| Pagination (#72) | `d95af55f32440ba822b5e2d86cc1731c96966882` |

The parent merged Breadcrumb into local master at
`edca141579374e6610db0cd7c7ac54fcbc8ad05f`. Integration originally merged
Collapsible `3485a1c` with `--no-ff` at `f258261`, then merged mastered Breadcrumb
at `7645c76`. The original Collapsible author corrected native `color-scheme`
inheritance at explicit light boundaries and added the nested native-input
regression in `5408386`; integration merged that source at
`b7b9ed7b9c33447d8741c005f2d62428572dc237`. The parent accepted Stage1 and
fast-forwarded local master to that commit before the Pagination merge.

The final component merge is `3513f2a5a1464413aadfb5c6952fa5dfb14af48a`:

```sh
# On chore/navigation-disclosure-integration, starting at accepted b7b9ed7:
git merge --no-ff d95af55f32440ba822b5e2d86cc1731c96966882
# Resolve only shared additive seams, then commit the merge.
# Commit this durable integration record before building and validating.
```

The report-bearing candidate is identified by the full `revision` in the final
external evidence manifest, not by a pre-report build. The parent owns final
review, master advancement and the one push after all three ports are accepted.
This work does not push, create a PR, close issues or modify component branches.

## Conflict resolution and preservation contract

Both sides' registry items, catalog entries, route imports/map entries, install
item types/guidance, package scripts and homepage purposes are retained. Shared
homepage assertions use the combined inventory, not either port's standalone
count. Existing search, URL/history, release contracts and shared documentation
shell implementations are unchanged. There are 30 installable products, with:

- Layout & content (7): Avatar, Badge, Breadcrumb, Card, Pagination, Separator,
  Table.
- Tabs & accordions (3): Accordion, Collapsible, Tabs.
- Forms (12), Actions (2), Dialogs & popups (5), Feedback (4).

Colors remains a separate token resource. Category overlap never duplicates a
result. Exact memberships and search intersections remain independently tested;
history labels derive their counts from metadata, as accepted with Breadcrumb.

Component-owned source, CSS, examples, reference/section definitions, stories,
fixtures and component tests must remain byte-identical to the owning source
above. Shared-only resolutions are not permission to change primitive behavior.
All pre-existing tracked contributions outside the named shared seams remain
unchanged from the starting master. Pagination adds no dependencies, and the
final lockfile must remain byte-identical to accepted Stage1; never regenerate it
merely to integrate the ports.

## Exact-candidate validation recipe

Use Node 24, pnpm 10.30.3, Google Chrome and this worktree's own node_modules;
never symlink another checkout's installation. Commit all candidate files before
building, because install commands and source/resource links pin the build's HEAD.
Run browser suites serially: browser clipboard access is shared. Tests must serve
owned artifacts on kernel-assigned loopback ports and close browsers/servers in
finally blocks; never reuse or kill unrelated listeners.

```sh
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm build
pnpm build-storybook
pnpm audit --prod
pnpm test:breadcrumb
pnpm test:breadcrumb:registry
pnpm test:breadcrumb:storybook
pnpm test:collapsible
pnpm test:collapsible:registry
pnpm test:collapsible:storybook
pnpm test:pagination
pnpm test:pagination:registry
pnpm test:pagination:storybook
pnpm test:landing
pnpm test:landing:target
pnpm test:input
pnpm test:accordion
pnpm test:release
pnpm release:check
```

Also build every registry payload with `pnpm exec shadcn build --output` pointing
to an external evidence directory. Audit source-owner blob identity, preservation
of all source package scripts/dependencies and registry/catalog entries, all
registry file/dependency closure, all 30 homepage products/routes/install pins,
lockfile identity and a clean index/tree. The fresh consumer suites separately
prove real local shadcn CLI installation, isolated TypeScript/Vite builds and
behavior without Tailwind, site CSS, resets or providers.

Serve `out` using `tests/helpers/input-static-server.mjs` and run
`pnpm test:switch <owned-url>` (the same Switch gate used by release verification)
and `pnpm test:theme <owned-url>` serially before closing that owned server.
Theme checks on the production export prove stored/system theme selection and
switchability without browser errors, not development React hydration diagnostics.
The component/landing suites exercise shared desktop/mobile navigation, section
focus, fragment links, reloads, theme selection, search and history. Capture and
inspect all three documentation playgrounds and the homepage in light/dark at
320px, in addition to the suites' wider responsive captures.

## Evidence and limits

Final report-bearing-HEAD evidence lives outside Git at:
`/tmp/yads-navigation-disclosure-evidence/integration/final/`.
`manifest.json` records the exact full revision, commands, start/end times, exit
codes and log hashes. Captures, capture hashes, ownership/closure checks and
manual inspection notes accompany it. Stage1 evidence remains in the sibling
`stage1/` directory; its preliminary single-component runs are explicitly
archived separately and are not final-candidate validation.

The external manifest/logs are the authority for actual outcomes, including
security-audit findings; dependency findings are not silently fixed by widening
this integration or regenerating the lock. No hosted deployment, unpublished
GitHub-pinned registry delivery, production promotion or physical assistive
technology session is established by local checks. Full `release:verify` is not
claimed: it additionally requires published GitHub resource URLs and a hosted
release marker. Local release tests/checks and the owned-preview Switch path are
covered instead. Release's legacy launch-item check remains Button/Card/Switch;
all 30 export install pins and registry items are audited independently.

Scoped dark themes depend on native CSS `@scope`; Chrome validation does not
establish other engines' support. Existing Storybook bundle-size and isolated
Vite non-RSC `use client` warnings may be informational. Final acceptance still
requires the parent's review of the exact report-bearing candidate.
