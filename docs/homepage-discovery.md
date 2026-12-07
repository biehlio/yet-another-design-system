# Homepage component discovery

The homepage lists all installable component products in A–Z order, with their
catalog names, short purposes and existing documentation links. Colors remains a
separate design-token resource. Pagination belongs to Layout & content with the
purpose “Navigate between pages of results.” Aspect Ratio belongs only to Layout & content with the purpose “Reserve a width-based frame for media.” Toggle and Toggle Group belong only to Actions. The hero, notification demo and
documentation sidebar retain their existing behavior; this taxonomy affects only
the homepage.

## Categories and search

| Label | URL category | Membership count |
| --- | --- | ---: |
| All | `all` (default, omitted on writes) | Derived from catalog (currently 33) |
| Forms | `forms` | 12 |
| Actions | `actions` | 4 |
| Layout & content | `layout-content` | 8 |
| Tabs & accordions | `tabs-accordions` | 3 |
| Dialogs & popups | `dialogs-popups` | 5 |
| Feedback | `feedback` | 4 |

Only one category is selected. Button overlaps Forms/Actions, Dropdown Menu
Actions/Dialogs & popups, and Badge Layout & content/Feedback. Counts therefore
do not sum to the total. Counts are derived from the catalog and membership metadata, not duplicated in UI code. Results never duplicate a component. Collapsible joins Accordion
and Tabs in Tabs & accordions: it reveals one independent section rather than
coordinating a group. Breadcrumb belongs to Layout & content for authored page hierarchies.

Search is a case-insensitive substring match against each exact name or purpose,
within the selected category. Matching trims surrounding whitespace; the input
retains what was typed. Whitespace-only input acts as no search. There is no fuzzy
matching, hidden keyword taxonomy, backend or runtime catalog service.

Category chips keep their membership counts; a separate polite, atomic status
shows the matching count. Only that count is live, not the result links or an echo
of the query. Same-count changes leave the status text unchanged. Search,
category selection and reset retain focus on their controls. Clear filters is
always present, including after empty results, so reset does not remove the
focused control. These are native filtering buttons with stable labels and
`aria-pressed`, not tabs.

## URL and history policy

`/?category=forms&q=input#components` opens the two matching Input links. State
is read client-side after hydration of the static export; the exported HTML
itself contains the complete default directory.

- `category` uses the identifiers above. `q` stores the raw input, including case,
  surrounding whitespace and encoded characters.
- Writes omit default All and an exactly empty query. Whitespace-only queries
  remain represented so reload preserves the input.
- An actual category change pushes one history entry. Selecting All retains the
  query. Selecting the active category is a no-op.
- Typing replaces the current entry, including after Back, without truncating
  Forward or adding an entry per character. There is no Apply step.
- Clear filters resets category and query and pushes one entry when either
  changes. Reset at the default state is a no-op.
- Back/Forward restores both controls and results from the destination URL, with
  no write-back loop or automatic control-focus change.
- Writes preserve the pathname, fragment, unrelated parameter values and repeated
  unrelated parameters, plus existing `history.state`. `URLSearchParams` may
  normalize query encoding, such as spaces becoming `+`.
- Each owned parameter falls back independently: an unknown category becomes
  All; a missing, duplicated or malformed owned value uses its default. Broken
  percent/UTF-8 escapes are malformed, not literal no-match queries. A valid query
  remains intact when the category is invalid, and vice versa. Legitimate
  no-match text remains an intentional empty result. Invalid URL text is not
  rewritten until a state-changing action or necessary anchor correction.

### Fragments

On initial entry/reload or actual **changed-fragment** navigation, a known
component anchor takes priority only if the filters would exclude its target.
Both filters then reset using `replaceState`, preserving unrelated parameters and
the fragment without creating another history entry. The target is scrolled
into view after rendering. Compatible component anchors retain the filters.
Percent-encoded component fragments are supported; malformed fragments are safe.

An existing fragment does not repeatedly reset ordinary typing or category
changes. Same-hash Back/Forward restores filters without re-revealing the old
anchor. When history navigation actually changes the fragment to an excluded
component, anchor priority applies. `#components`, unknown fragments and malformed
fragments do not reset filters. Fragment navigation adds no unrelated control
focus jump; normal discovery actions do not automatically move into results.

Documentation destinations remain ordinary links to their existing routes, such
as `/input/`, and survive reload independently of homepage state.

## Source and coverage

- `src/lib/catalog.json`: authoritative names, slugs and unchanged sidebar groups.
- `src/lib/homepage-components.ts`: homepage purposes/membership, A–Z derivation,
  search, strict owned-parameter parsing, URL writing and anchor policy. Catalog
  drift, missing purposes, invalid slugs/categories and duplicates fail explicitly
  rather than silently hiding products.
- `src/components/component-directory.tsx`: local controls, navigation-only URL
  restoration and push/replace behavior. No state-to-URL effect runs on typing or
  history restoration.
- `src/components/landing-page.module.css`: existing square cards and visible
  wrapping controls, including 320px layouts in both themes.
- `tests/homepage-components.test.mjs`: catalog/registry coverage, all names and
  purposes, category/search intersections, URL round-trips, malformed/duplicate
  parameters and anchor priority.
- `tests/landing-smoke.mjs`: complete inventory and taxonomy, matching/reset/status,
  keyboard/focus, demo/sidebar, all catalog destinations/reloads/pins and responsive
  production-browser assertions.
- `tests/homepage-history-smoke.mjs`: shared URLs/reloads, encoding and invalid
  state, exact Back/Forward sequences, history-length invariants, no-op actions,
  replacing after Back without losing Forward, focus, unrelated parameters and
  mixed fragment/filter navigation. Assertions await state/navigation, not sleeps.
- `scripts/test-landing.mjs`: forwards optional preview URL/SHA to both browser
  suites, not the metadata unit tests, and propagates each failure.
- `tests/helpers/homepage-smoke-target.mjs`: selects either the explicit HTTP(S)
  preview or an owned local artifact, reports its actual hash and checks optional
  exact command pins. Explicit target failures never fall back to local `out/`.
- `tests/homepage-smoke-target.test.mjs`: CLI/pin contracts and a distinct owned
  preview exercised through pnpm in an isolated fixture with no local `out/`.

## Reproduce verification

Use Node 24, pnpm 10.30.3 and Google Chrome. Install this checkout's own dependencies;
never link another checkout's `node_modules`. After committing a candidate, rebuild
and rerun the gates so documentation command pins match the exact tested HEAD:

```sh
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm build
pnpm build-storybook
pnpm test:landing
pnpm test:landing:target
pnpm test:input
pnpm test:input:registry
pnpm test:input:storybook
pnpm test:release
pnpm release:check
```

`test:landing` runs both production-browser suites plus metadata unit tests. With
no arguments, its owned servers bind kernel-assigned `127.0.0.1` ports, report
artifact paths/revision/HTML hash, and close in `finally`; command pins must match
checkout HEAD. The Input fixtures follow the same ownership rule.

`pnpm test:landing <preview-url> [expected-sha]` instead runs **both** browser suites
against the supplied HTTP(S) preview without requiring or serving local `out/`.
The optional full SHA requires exact documentation command pins; when omitted,
preview commands must still have full-SHA pins, but need not match local HEAD.
The metadata unit tests receive neither argument. `release:verify` supplies its
validated expected revision. Invalid URLs, non-HTTP(S) schemes, failed targets
and assertion failures are errors, never a reason to inspect local output.

After building, `test:landing:target` proves this through the pnpm entry point
using a distinct copied preview and an isolated fixture without `out/`; it also
checks strict SHA mismatch and invalid/404 target failures.
Shared-shell regressions are `test:button:page`, `test:switch:page`,
`test:docs:samples` and `test:theme`, each supplied the URL of an owned static
`out/` server and cleaned up by its caller. No existing listener is reused or killed.

Exact command exit codes, artifact hashes and inspected screenshots are recorded
outside the repository in `/tmp/yads-homepage-discovery-evidence/`. Original
baseline and prior-slice evidence are retained; final captures use `final-` names.
Final screenshots cover directory, search and empty states at 1440px/320px in light
and dark themes; default layout assertions also cover 1024px/768px/390px.

Local checks establish static export behavior and current registry-consumer
payloads, not deployment or unpublished GitHub-pinned delivery. Browser semantics
are not physical assistive-technology verification. Theme regression uses the
production export, not development React diagnostics. Actual ESLint and
`next typegen && tsc --noEmit` supplement source diagnostics; no standalone LSP
session is assumed. Node's typeless-ESM test warning, Storybook chunk-size warning
and Vite's ignored `use client` warnings are informational and retained in logs.
