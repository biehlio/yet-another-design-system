# Switch reset and external ownership (#35)

Part of #26, following [native forms](switch-forms.md) and the
[documentation interfaces](switch-documentation.md). No Switch implementation,
props, scoped CSS, palette, form library or backend changes.

## Integration anchors

`SwitchFormExamples` appends three sections; `switch-showcase.tsx` adds matching
module-scope navigation tuples. Existing gallery, submission and required targets
are preserved.

| Anchor | Region / navigation label | Complete copied module |
| --- | --- | --- |
| `switch-reset-uncontrolled` | Uncontrolled reset | `switch-uncontrolled-reset-example.tsx` |
| `switch-reset-controlled` | Controlled reset | `switch-controlled-reset-example.tsx` |
| `switch-external-form` | External form association | `switch-external-form-example.tsx` |

Every module includes its client boundary, imports, generated IDs and inline layout
styles. The two reset examples each start with one on and one off setting. Reset
is a native `type="reset"` action. Controlled parents accept Radix's initial-state
requests through `onCheckedChange`; the form's `onReset` updates only its result
message. A fixed `checked` prop ignoring changes is not a working reset recipe.
Results read real `new FormData(event.currentTarget)` in the submit handler.

The external switch is a sibling of its stable, mounted form, not a descendant.
The form ID is generated with `useId`. Native required validation still blocks
submission. **Invalid events follow DOM ancestry**, not form ownership: a handler
only on the owner form did not receive the external checkbox's invalid event.
The application recipe puts `onInvalid` on their common container, suppressing the
hidden checkbox tooltip/focus in favor of local feedback and the visible Switch.
This does not bypass constraint validation.

## Dependency floor and limits

Package and registry now declare `@radix-ui/react-switch@^1.3.3`; the repository
lock still resolves **1.4.1**. This is a tested minimum, not an arbitrary pin:

- Inspected released npm artifacts: 1.3.2 lacks the reset listener; 1.3.3 adds it.
- Actual clipboard modules installed through real local shadcn delivery built with
  TypeScript/Vite/Next on 1.3.2, but the browser failed when reset did not restore
  `aria-checked` (`/tmp/yads-reset-floor-1.3.2-red.log`).
- The same copied-module browser checks passed on exact **1.3.3**, including both
  ownership modes, parent output, FormData and external validation/reset
  (`/tmp/yads-reset-floor-1.3.3-green.log`).
- After changing the manifest, explicit versioned shadcn/pnpm add bypassed the
  prepare-time override and installed 1.4.1; the version assertion caught this
  before any false floor claim. The test now installs the boundary version
  explicitly **after** normal registry installation and repeats TypeScript,
  Vite and Next builds before browser checks. Final 1.3.3 passes:
  `/tmp/yads-reset-final-floor-consumer.log`. The final explicit 1.3.2 control
  still fails reset (`/tmp/yads-reset-final-floor-1.3.2-red.log`).
- Normal candidate delivery on **1.4.1** also passes:
  `/tmp/yads-reset-final-consumer.log`.

Only **normal uncanceled resets** and stable mounted form ownership are documented.
A real canceled-reset probe on 1.4.1 changed both initially toggled controls back
to their initial states despite `event.defaultPrevented === true`. Parent output
and actual FormData followed that unwanted reset too
(`/tmp/yads-reset-canceled-probe.log`). The upstream listener does not check
cancellation. No wrapper repair or supported canceled-reset claim is made.
Missing/dynamically replaced owners and changing form association are not tested
recipes. Neither every intervening version nor future versions are certified.

## Verification

Agreed public seams: rendered documentation, focused Storybook plays, actual copied
modules in a fresh installed consumer. Red/green evidence:

- `/tmp/yads-reset-red.log`: missing uncontrolled reset region failed before implementation.
- `/tmp/yads-reset-external-invalid-red.log`: real invalid submission was blocked,
  but form-only feedback was absent; common-container handling fixes it.
- `/tmp/yads-reset-storybook-red.log`: focused stories absent before implementation.
- `/tmp/yads-reset-final-browser.log`, `/tmp/yads-reset-storybook-green.log`: final
  rendered and focused plays pass in both themes.

The shared browser assertions verify visible `aria-checked`, controlled parent
output and actual FormData **before** and through real submissions after resets.
They cover initial on/off, reset-already-initial, repeated change/reset cycles,
external required blocking/focus, custom submission and reset omission. Fresh
consumer verification mounts each actual collapsed clipboard module twice,
changes a neighboring copy while resetting the first, tests label/form/reset
isolation and unique ID references, and checks server-rendered Next output. It
reuses unmodified `withFreshRegistry`, real shadcn@4.23.1, and no site CSS.

Commands (owned docs server `http://127.0.0.1:50069`, Storybook
`http://127.0.0.1:50559`; stop only their recorded PIDs after validation):

```sh
pnpm install --frozen-lockfile
pnpm typecheck
pnpm lint
pnpm build
pnpm build-storybook
pnpm test:switch:reset http://127.0.0.1:50069
pnpm test:switch:reset:storybook http://127.0.0.1:50559
pnpm test:switch:reset:registry http://127.0.0.1:50069
RADIX_SWITCH_VERSION=1.3.3 pnpm test:switch:reset:registry http://127.0.0.1:50069
# Negative dependency control: expected failure restoring aria-checked.
RADIX_SWITCH_VERSION=1.3.2 pnpm test:switch:reset:registry http://127.0.0.1:50069
```

Relevant regression commands use `node tests/<name>.mjs` with those same URLs:
`switch-forms-smoke`, `switch-forms-storybook`, `switch-forms-registry-consumer`,
`switch-docs-smoke`, `switch-page-smoke`, `switch-smoke`, `switch-gallery-smoke`,
`storybook-smoke`, `button-page-smoke`, `button-docs-smoke`, `light-theme`,
`dark-theme`, `theme-hydration`. Logs:
`/tmp/yads-reset-{switch,button-palette}-regressions.log`,
`/tmp/yads-reset-{existing-forms-consumer,all-storybook,checks}.log`.

Screenshots:

- `/tmp/yads-switch-reset-docs-{switch-reset-uncontrolled,switch-reset-controlled,switch-external-form}-{light,dark}-{1440,1024,768,390,320}.png`
- `/tmp/yads-switch-reset-storybook-{uncontrolled-reset,controlled-reset,external-form}-{light,dark}-{1280,390,320}.png`
- `/tmp/yads-switch-reset-consumer-{light,dark}-{1280,390,320}.png`

The 320px controlled/external documentation and repeated consumer screenshots
were visually inspected for wrapping, state/output and readable controls. Only
Switch supplies scoped dark styling in the consumer; its surrounding document
intentionally has no site/theme CSS.

## Remaining gates

Self-review against #35 and repository conventions found no blockers; independent
review and exhaustive final integration remain the integrator's gate.
Chrome-only evidence, not a cross-browser or screen-reader audit. Rebuild after
committing to display the final revision. Local candidate delivery is **not** proof
of remote installation of an unpublished revision or published resource URLs;
verify those once published. No push, merge, tracker or deployment work here.
