# Switch native forms (#34)

Part of #26; follows the shell/playground interfaces in
[`switch-documentation.md`](switch-documentation.md). #35 owns reset and external
form association; neither is demonstrated or claimed by this slice. Historical
#34 evidence below is retained; [#35's reset documentation](switch-reset.md)
supersedes the dependency-range and remaining-form-work notes.

## Implementation boundaries

- `SwitchFormExamples` adds only `switch-submission` and `switch-required` to the
  existing documentation shell. Gallery and shared helpers are unchanged.
- `SwitchSubmissionExample` reads `new FormData(event.currentTarget)` inside a real
  submit handler. Enabled checked named controls submit the default `on` or custom
  `weekly` value. Unchecked, disabled and unnamed controls contribute no entry.
- `SwitchRequiredExample` keeps browser constraint validation. In Chrome, the
  unhandled invalid event focused Radix's associated `aria-hidden` checkbox
  (`validity.valueMissing === true`), not the visible Switch. The application-level
  form `onInvalid` recipe prevents only that default tooltip/focus, reports the
  error, and focuses the visible, named/described Switch through its existing ref.
  The submit event is still blocked. `aria-invalid` only communicates the error.
- Both copied modules include client boundaries, imports and inline layout/button
  styles. Controls, descriptions, errors, forms and results use instance-unique
  `useId` IDs. Stable documentation anchors are separate.
- The installed and fresh-consumer Radix version is **1.4.1**. No wrapper defect was
  demonstrated, so the public API, scoped CSS, declared dependency range and
  registry manifest are unchanged. This is not a claim for every version allowed
  by that range. #35 must establish any reset-related support floor empirically.

## Browser evidence

Owned static servers used `http://127.0.0.1:43134` (`out`) and
`http://127.0.0.1:43135` (`storybook-static`). They are stopped after verification.

Red → green evidence (logs under `/tmp`):

- `yads-forms-red.log`: submission browser test failed against the original built
  page because the new form was absent; `yads-forms-submission-green.log` passed
  after adding the actual native submission recipe.
- `yads-forms-required-native-red.log`: the real native invalid event blocked
  submission, but the bare required control provided no local alert. The separate
  browser focus probe identified the hidden checkbox focus described above.
  `yads-forms-required-green.log` passed after the application `onInvalid` recipe.
- `yads-forms-storybook-red.log`: runner rejected the baseline Storybook build
  without the new stories. `yads-forms-storybook-green.log` passed with the focused
  submission/required plays in both themes.
- `yads-forms-consumer-red.log`: explicit copied-source negative control, with
  `onInvalid` omitted **only from the copied recipe**, compiled and built but failed
  the installed consumer's local feedback check. Restoring the complete source
  passed (`yads-forms-consumer-green.log`, repeated on the final source in
  `yads-forms-consumer-final.log`). This is a negative control, not a claim of a
  separate dependency defect. Failed scratch consumer was retained at
  `/var/folders/7g/zxgzrjpn70j3_lw4jz1t9mhc0000gn/T/yads-switch-consumer-tQlLuK`.

The fresh check uses `tests/helpers/fresh-registry.mjs` without modifying it:
actual collapsed-frame clipboard → local candidate payload → real shadcn@4.23.1 →
dependency/artifact checks → TypeScript, Vite and Next/RSC production builds →
rendered repeated modules without site CSS. It asserts real submit/invalid events,
FormData, unchecked and checked disabled-required omission, keyboard/focus,
independence, generated ID references and responsive containment. It does **not**
prove remote installation of an unpushed revision.

## Commands run successfully

```sh
pnpm install --frozen-lockfile
pnpm typecheck
pnpm lint
pnpm build
pnpm build-storybook
node tests/switch-forms-smoke.mjs http://127.0.0.1:43134
node tests/switch-forms-storybook.mjs http://127.0.0.1:43135
node tests/switch-forms-registry-consumer.mjs http://127.0.0.1:43134
node tests/switch-docs-smoke.mjs http://127.0.0.1:43134
node tests/switch-page-smoke.mjs http://127.0.0.1:43134
node tests/switch-smoke.mjs http://127.0.0.1:43134
node tests/switch-registry-consumer.mjs http://127.0.0.1:43134
node tests/storybook-smoke.mjs http://127.0.0.1:43135
node tests/button-page-smoke.mjs http://127.0.0.1:43134
node tests/button-docs-smoke.mjs http://127.0.0.1:43134
node tests/button-registry-consumer.mjs http://127.0.0.1:43134
node tests/landing-smoke.mjs http://127.0.0.1:43134
node tests/theme-hydration.mjs http://127.0.0.1:43134
node tests/light-theme.mjs http://127.0.0.1:43134
node tests/dark-theme.mjs http://127.0.0.1:43134
git diff --check
```

Relevant outputs: `yads-forms-{switch,storybook,button-palette}-regressions.log`,
`yads-forms-{existing-switch,button}-consumer.log`. Storybook reported 34 stories
in both themes. Full unrelated suites remain the integrator's gate.

Screenshots (both themes):

- `/tmp/yads-switch-forms-docs-switch-{submission,required}-{light,dark}-{1440,1024,768,390,320}.png`
- `/tmp/yads-switch-forms-storybook-{submission,required}-{light,dark}-{1280,390,320}.png`
- `/tmp/yads-switch-forms-consumer-{light,dark}-{1280,390,320}.png`

The 320px required-feedback documentation and fresh-consumer screenshots were
visually inspected. In the consumer, only Switch supplies its scoped theme; the
surrounding unstyled document intentionally has no site theme CSS.

## Remaining gates

Independent review is required. Rebuild after committing to update the displayed
revision, then have the integrator run the full suite. Remote revision-pinned
installation/resources require a published revision and are not claimed here.
Browser evidence is Chrome-only; no cross-browser or screen-reader audit is
claimed. #35 must independently verify controlled/uncontrolled reset and external
form ownership/validation/reset before adding those documentation claims.
