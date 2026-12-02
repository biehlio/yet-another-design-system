# Switch documentation integration (#32)

Historical slice record. The complete integrated reader journey and final commands/
evidence are in [Switch parity verification](switch-parity-verification.md) (#36).
The shared interfaces below remain applicable; gallery/forms/references are now
implemented, not outstanding scope.

This slice of #26 adds the controlled opening playground, installation/resources
and initial section navigation. Gallery, forms, customization and full references
remain separate tickets. The Switch wrapper, public API and audited scoped CSS
are unchanged. This is documentation parity, not HeroUI API or visual parity.

## Interfaces for later gallery/form work

- `DocumentationPage` (`src/components/docs/documentation-page.tsx`) is a server
  shell shared with Button. Pass `id`, a nonempty readonly list of `[id, label]`
  section tuples, and content. Each target needs a stable heading permalink and
  `tabIndex={-1}` for mobile destination focus. Keep the section list at module
  scope. Add future Switch sections to `switch-showcase.tsx`; preserve existing
  `switch-introduction`, `switch-playground` and `switch-installation` anchors.
  Button's anchors and content remain unchanged. Do not migrate Card.
- `PageNavigation` owns reading-edge tracking, fragment/font realignment and
  mobile dismissal/Escape/focus. `documentation-page.module.css` retains Button's
  responsive clearance, rail width and reference styles. A short final section
  gets enough height to align its anchor beneath sticky UI.
- `SwitchPlayground` owns defaults, controlled state, preview and consumer source
  together. Defaults: unchecked, enabled, “Push notifications”, “Receive updates
  about your account.”, label after the switch. Direct activation and the Checked
  checkbox update the same state; copy initializes its own controlled state to
  that current value. Reset restores all defaults. Label/description/position are
  composition controls, **not new Switch props**. Blank/whitespace labels use the
  accessible fallback “Push notifications”; blank descriptions are omitted.
- Reuse `ExampleFrame({ preview, source, controls? })` for later examples. Source
  must be a complete module with its imports, client directive where needed, and
  layout styles independent of site/Tailwind CSS. The frame handles highlighting,
  six-line excerpts, expand/collapse, full copying and honest failure feedback.
  Scope browser locators to each labelled example, then its `Live preview` or
  `React source` region; never assume a single switch/pre/status on the page.
- Copied controls/descriptions use `useId`; headings use stable documentation
  anchors separately. Generate IDs for future results/forms too. Use safe JSX
  string expressions for arbitrary text, not raw interpolation into markup.
  Repeated copied instances must remain independent. Do not add size/variant/
  thumb/group APIs. Form workers must establish real FormData, validation and
  reset behavior at the agreed browser/installed-consumer seams before claims.
- `tests/helpers/fresh-registry.mjs` exports
  `withFreshRegistry(prepare, verify, options?)`. Button defaults preserve existing
  suites; `{ item: 'switch', nextBuild: true }` checks Switch dependencies/files
  and adds an actual Next/RSC production build. `prepare(consumerPath)` writes
  clipboard modules and entry points; `verify(url, consumerPath)` checks the built
  consumer. Installation/build/server/cleanup stay centralized. It uses the
  existing minimal consumer fixture, never site CSS. Failed scratch directories
  are retained; `YADS_KEEP_CONSUMER=1` also retains successful ones.

## Verification

In this worktree: `pnpm install --frozen-lockfile`, `pnpm typecheck`, `pnpm lint`,
`pnpm build`, `pnpm build-storybook`. Serve `out` and `storybook-static` on free,
owned loopback ports (for example `python3 -m http.server 0 --bind 127.0.0.1
--directory out`), then stop only those processes. With `DOCS_URL` and
`STORYBOOK_URL` set to the actual URLs:

```sh
pnpm test:switch:docs "$DOCS_URL"
pnpm test:switch:page "$DOCS_URL"
pnpm test:switch "$DOCS_URL"
pnpm test:switch:registry "$DOCS_URL"
pnpm test:storybook "$STORYBOOK_URL"
pnpm test:button:page "$DOCS_URL"
pnpm test:button "$DOCS_URL"
pnpm test:button:registry "$DOCS_URL"
node tests/button-gallery-smoke.mjs "$DOCS_URL"
node tests/button-links-smoke.mjs "$DOCS_URL"
node tests/button-gallery-registry-consumer.mjs "$DOCS_URL"
node tests/button-links-registry-consumer.mjs "$DOCS_URL"
node tests/button-gallery-storybook.mjs "$STORYBOOK_URL"
node tests/button-links-storybook.mjs "$STORYBOOK_URL"
pnpm test:landing "$DOCS_URL"
pnpm test:theme "$DOCS_URL"
pnpm test:smoke "$DOCS_URL" "$STORYBOOK_URL"
node tests/light-theme.mjs "$DOCS_URL"
node tests/dark-theme.mjs "$DOCS_URL"
pnpm test:local
```

The new checks cover control/source/reset agreement, labels/descriptions, unusual
text and blank naming, keyboard operation/focus, disabled states, frame expansion/
copy/failure, all initial navigation targets, active tracking/history/fragments,
mobile selection/Escape/focus, and wrapping in both themes at 1440/1024/768/390/320.
Storybook runs the actual playground interactions plus existing component plays.
The fresh consumer copies collapsed source through the **actual clipboard**, then
uses real shadcn@4.23.1 delivery, dependency/artifact checks, TypeScript, Vite and
Next/RSC builds. Repeated instances verify unique IDs, independent state/labels,
blank names, both positions, disabled keyboard skipping, scoped palette/geometry,
focus and reduced motion with **no site CSS**.

Screenshots: `/tmp/yads-switch-page-{light,dark}-{width}.png`,
`/tmp/yads-switch-page-opening-{light,dark}-{width}.png`,
`/tmp/yads-switch-consumer-{light,dark}-{1280,390,320}.png`,
`/tmp/yads-switch-{light,dark}-{1440,390}.png` and
`/tmp/yads-storybook-documentation-switch-playground--default-*.png`.

## Publication gap (intentional)

The default fresh test builds and installs the **local candidate registry** over
loopback. This is not proof that an unpublished GitHub revision can be installed.
The displayed command/resources use the build's Git SHA; rebuild after committing.
After that revision is published, run the supported remote selector option:

```sh
pnpm test:switch:registry "$DOCS_URL" "biehlio/yet-another-design-system/switch#FULL_PUBLISHED_40_CHARACTER_SHA"
```

This passes the supplied selector to the real CLI instead of serving a local
payload. Use the same revision displayed by the rebuilt docs and verify the
revision-pinned resource URLs after publication. No remote delivery, hosted
Storybook, deployment, native-form completeness or full #26 completion is claimed
by this ticket.
