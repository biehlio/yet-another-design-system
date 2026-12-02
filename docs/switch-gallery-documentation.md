# Switch gallery (#33)

This adds documentation parity recipes, not new Switch capabilities. Core Switch,
its audited stylesheet, shared shell/frame/registry helper, forms and existing
tests are unchanged. `SwitchGallery` is a client module, inserted immediately
after the playground. Its only integration seam is the showcase import/render
and module-scope section tuple additions. Future forms can insert their own
component/tuples without editing the gallery.

## Reader interfaces

Every section has a linked heading, focusable navigation target, Live preview
and an independent ExampleFrame containing complete consumer source:

| Anchor                     | Navigation/region name      |
| -------------------------- | --------------------------- |
| `switch-states`            | State comparison            |
| `switch-label-description` | Label and description       |
| `switch-accessible-name`   | Visually unlabeled          |
| `switch-label-position`    | Label placement             |
| `switch-controlled`        | Controlled state            |
| `switch-uncontrolled`      | Uncontrolled initialization |
| `switch-groups`            | Settings groups             |
| `switch-customization`     | Customization               |

Existing introduction, playground and installation anchors remain intact. Scope
browser locators to the named section, then its Live preview/React source.
Controls/descriptions/controlled results use generated IDs; heading anchors are
stable separately. Label placement and groups are layout composition. Controlled
state is shared with an application button and visible status. Uncontrolled
`defaultChecked` is explicitly initialization, not ongoing control.

Copied modules import the installed `yads-switch`, include `use client`, useId
and useState where necessary, and supply inline layout/CSS without Tailwind or
site styles. The customization uses className, existing color variables and a
checked-state border selector; dimensions/travel and the existing focus ring
remain unchanged. Dark colors follow the component's existing `.dark` ancestor
convention. The repeated recipe class deliberately outranks scoped defaults in
either stylesheet order. No sizing, thumb or new theming API is introduced.

## Verification performed

Approved public seams: rendered page, focused Storybook interactions and actual
copied modules in a fresh real local registry consumer. Targeted red/green
browser slices first failed for missing states, labels, ownership/groups and
customization, then passed after implementation. Logs:
`/tmp/yads-switch-gallery-red-{states,labels,ownership,customization}.log`.
The expanded layout test also exposed a real narrow-preview overflow; the
standalone recipe now constrains rows with maxWidth, and the same test passes.

Executed in this worktree (loopback ports are owned, dynamically allocated):

```sh
pnpm install --frozen-lockfile
pnpm typecheck
pnpm lint
pnpm build
pnpm build-storybook
node tests/switch-gallery-smoke.mjs http://127.0.0.1:55338
node tests/switch-gallery-storybook.mjs http://127.0.0.1:55339
node tests/switch-gallery-registry-consumer.mjs http://127.0.0.1:55338
pnpm test:switch:page http://127.0.0.1:55338
pnpm test:switch:docs http://127.0.0.1:55338
pnpm test:switch http://127.0.0.1:55338
pnpm test:button:page http://127.0.0.1:55338
node tests/button-gallery-smoke.mjs http://127.0.0.1:55338
pnpm test:button http://127.0.0.1:55338
pnpm test:landing http://127.0.0.1:55338
pnpm test:theme http://127.0.0.1:55338
node tests/light-theme.mjs http://127.0.0.1:55338
node tests/dark-theme.mjs http://127.0.0.1:55338
pnpm test:smoke http://127.0.0.1:55338 http://127.0.0.1:55339
pnpm test:storybook http://127.0.0.1:55339
```

All final checks passed. Gallery browser assertions cover all eight frames,
collapsed-copy/expanded-source equality, syntax highlighting, labels/descriptions,
stable names, keyboard activation/focus/disabled skipping, state ownership,
independent groups, unique IDs, custom colors/state selectors, unchanged
44×24 geometry/20px thumb travel, reduced motion, no style leakage and desktop/
mobile navigation. Both themes are checked at 1440/1024/768/390/320 widths.
Storybook has two gallery plays; the existing suite passed all 34 stories in both
themes, including Card and the playground.

The existing generic `withFreshRegistry` installs with real shadcn@4.23.1,
checks dependencies/artifacts and runs TypeScript, Vite and Next production
builds. All eight actual collapsed clipboard modules are mounted **twice
together**. Browser accessibility snapshots must equal the site previews before
interaction, and repeated modules must have independent IDs/labels/state.
Meaningful behavior/customization checks run without site CSS in both themes at
1440/390/320. Server-rendered Next output also contains every example.

Detailed logs: `/tmp/yads-switch-gallery-{build,storybook-build,browser,storybook,consumer}.log`.
Screenshots:

- `/tmp/yads-switch-gallery-{light,dark}-{1440,1024,768,390,320}.png`
- `/tmp/yads-switch-gallery-{storybook,consumer}-{light,dark}-{1440,390,320}.png`
- `/tmp/yads-switch-gallery-detail-{states,label,groups,custom}-{light-1440,dark-320}.png`

The detail captures were visually inspected for wrapping, comparable states,
readable labels/descriptions and unchanged presentation. Existing light/dark
palette, Button, landing/Card and shell regressions passed. Exhaustive final
integration is intentionally left to the integrator.

## Remaining publication boundary

Fresh delivery verifies the **local candidate registry**, not a published GitHub
selector or hosted resource availability. Rebuild after committing to display the
new SHA; verify final revision-pinned resources and remote delivery once that
revision is published. No forms, backend, hosted Storybook or deployment claims
are made here.
