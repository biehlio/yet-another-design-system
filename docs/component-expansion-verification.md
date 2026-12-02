# Five-component merge handoff

Verified 2026-12-02. All five implementations are committed, independently
source-reviewed, and ready for maintainer merge. Nothing was pushed, merged into
`master`, deployed or published. The original checkout's unrelated `CONTEXT.md`
changes were preserved.

## Branches

All branches started from `master` at `538f43136b340c447eda9b3f0b670692f1ebfe9c`.
Worktrees are retained in the sibling `../yads-component-worktrees/` directory.

| Component | Branch | Final feature commit | Issue |
| --- | --- | --- | --- |
| Input | `feat/input` | `d10af1713bc7d64d4bf0afad7af513c04f66481d` | [#27](https://github.com/biehlio/yet-another-design-system/issues/27) |
| Checkbox | `feat/checkbox` | `3c63e0491dafeed8444d2982d6feef2702f044cc` | [#28](https://github.com/biehlio/yet-another-design-system/issues/28) |
| Label | `feat/label` | `005191cf35bb47af3730c33a26e971a15b2df6b7` | [#29](https://github.com/biehlio/yet-another-design-system/issues/29) |
| Dialog | `feat/dialog` | `cb0ef25c70abb69010ceb20c2cac44ca95793995` | [#30](https://github.com/biehlio/yet-another-design-system/issues/30) |
| Dropdown Menu | `feat/dropdown-menu` | `a2e08faf11365b16aded9b24d34be8dc08936c7d` | [#31](https://github.com/biehlio/yet-another-design-system/issues/31) |

Each feature worktree/index is clean. `git merge-tree --write-tree master
feat/<component>` succeeded for every feature against that baseline.

**When taking all five, use `chore/component-integration`.** It contains all five
feature tips as ancestors and preserves their separate commits. Overlapping
additions to README, package scripts/dependencies/lockfile, registry, catalog,
showcase routing and install-item types are already resolved there. Merging the
features individually instead will require those additive resolutions; a clean
individual merge against the common baseline does not imply conflict-free
successive merges. No user branch was rebased or force-updated.

The combined code/test candidate verified below is
`4c977e581fcfa627567959e6d8e406be50a6c2a3`. This handoff is a later documentation-only
commit; it does not alter the tested implementation.

## Delivered scope

Every page reuses Button's actual documentation styling and source frame, with
revision-matched resources/install command, responsive section navigation,
accessibility/API references and only relevant examples:

- Input: controlled labeled email, helper/error association, native form/reset,
  and scoped customization.
- Checkbox: controlled states, indeterminate select-all, forms/disabled states,
  and customization.
- Label: native control association, required/helper text, and customization;
  no artificial playground or input-state API.
- Dialog: editable information example and controlled reversible local action;
  no AlertDialog substitution or fake backend success.
- Dropdown Menu: actions/export submenu, checkbox/radio preferences, and scoped
  palette customization.

Each is an independent registry primitive with scoped CSS and declared direct
dependencies. None requires another unmerged feature branch. Dialog examples
explicitly use the separately released Button. The notification landing demo
remains the existing Button/Card/Switch composition, not a new registry item.
The registry has eight unique components; the catalog has those eight plus Colors.

## Review and corrections

Fresh read-only reviewers inspected each feature against the baseline. Final
source reviews have no unresolved findings. A separate review inspected the
shared integration resolutions; its stale starter-catalog README finding was
corrected.

- Dialog Content inherited unsupported `asChild`/`forceMount` behavior. These
  props are now excluded and discarded at runtime, documented accurately and
  covered by negative type/runtime tests. Installed Next/RSC verification was
  added.
- Dropdown SubTrigger/CheckboxItem/RadioItem inherited an `asChild` multi-child
  crash. Slot-safe composition preserves caller elements, decorations, events
  and refs; the direct Slot dependency and installed regressions are included.
- Checkbox explicitly owns its root/indicator. Unsupported `asChild`, children
  and `dangerouslySetInnerHTML` are excluded, guarded and type/runtime tested.
- The combined Switch regression exposed a test race with Radix's asynchronous
  menu-close focus restoration. A focused reproduction failed when Space reached
  the theme trigger instead of Switch. The test now waits for expected trigger
  focus restoration before deliberately moving focus. Six focused repetitions
  and the complete Switch suite passed; Switch implementation/appearance did
  not change.

## Validation evidence

Each feature worker ran lint, TypeScript, production and Storybook builds,
focused page/Storybook browser suites, and a real shadcn CLI installation into a
fresh consumer using the actual copied modules. Component-specific reproduction
commands and boundaries are recorded in:

- [Input](input-documentation.md)
- [Checkbox](checkbox-documentation.md)
- [Label](label-documentation.md)
- [Dialog](dialog-documentation.md)
- [Dropdown Menu](dropdown-menu-documentation.md)

The supervisor then executed the following against the combined candidate:

```sh
pnpm install --frozen-lockfile --ignore-scripts
pnpm typecheck
pnpm lint
pnpm test:local
pnpm build
pnpm build-storybook
pnpm exec shadcn build --output <temporary-registry-directory>

# Serve out/ and storybook-static/ on separate ephemeral loopback ports.
pnpm test:input
pnpm test:label
pnpm test:checkbox <showcase-url>
node tests/dialog-smoke.mjs <showcase-url>
pnpm test:dropdown-menu <showcase-url>
pnpm test:button:page <showcase-url>
pnpm test:button <showcase-url>
pnpm test:switch <showcase-url>
pnpm test:landing <showcase-url>
pnpm test:smoke <showcase-url> <storybook-url>
pnpm test:storybook <storybook-url>
pnpm test:input:storybook
pnpm test:label:storybook
pnpm test:checkbox:storybook <storybook-url>
node tests/dialog-storybook.mjs <storybook-url>
pnpm test:dropdown-menu:storybook <storybook-url>
node tests/button-gallery-storybook.mjs <storybook-url>
node tests/button-links-storybook.mjs <storybook-url>
```

All passed. This includes all nine catalog routes, the 32 core stories in both
themes, the five new Storybook suites, source/command copying, keyboard/state
semantics, section navigation and narrow layouts. Twenty additional viewport
captures covered each new page in light/dark at 1440 and 390px, with one H1 per
page and no document overflow. Representative desktop/mobile captures were
visually inspected. Local evidence is retained under
`/tmp/yads-component-reviews/integration-logs/` and `viewport-shots/`.

Active LSP probes were run on integration edits. Some servers report clean only
through push notifications; stale pre-resolution diagnostics were cross-checked
against current source, refreshed project types, and successful full tsc/ESLint
runs rather than treating an empty cache as proof.

After the operator reported memory pressure, heavy builds and Chrome validation
used one supervisor-granted slot. The final combined run was fully sequential,
with one Chrome instance at a time. All owned browsers and temporary servers
were closed; no unrelated listeners/browser sessions were killed.

## Remaining release boundaries

- Fresh consumers verified local candidate registry payloads, not unpublished
  GitHub-pinned feature selectors. Verify published install/source URLs after
  authorized publication and rebuild from the chosen release revision.
- Checkbox's tested Radix 1.4.1 explicit external-form reset limitation is
  documented. Nested-form reset is supported/tested; no imperative workaround
  or unsupported external-reset example was added.
- Real screen-reader output and physical-device/software-keyboard coverage
  remain manual follow-ups, not claimed automation results.
- No hosted Storybook, Figma parity, production release or traffic change is
  claimed. Preserve unrelated working-tree edits before any maintainer merge.
