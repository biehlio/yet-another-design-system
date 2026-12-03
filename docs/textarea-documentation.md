# Textarea documentation and verification (#43)

## Contract

Textarea follows Input’s native-control model. `src/components/ui/textarea.tsx`
exports `Textarea` and `TextareaProps` (native
`React.TextareaHTMLAttributes<HTMLTextAreaElement>`), forwarding the actual
textarea ref and native attributes/events. Omitted rows defaults to three;
explicit rows is honored. Scoped CSS provides full width, vertical manual
resizing and internal scrolling without a fixed height or automatic growth.

Colors, typography, square shape, padding, placeholder, focus, disabled,
read-only and explicit invalid treatments match Input. Light works standalone;
a `.dark` ancestor opts into scoped dark colors. The independently installed
`textarea` registry item contains `yads-textarea.tsx` and `textarea.module.css`,
plus JetBrains Mono 5.3.0. It needs no other primitive, site stylesheet, Tailwind,
Radix, theme provider or form library.

Labels, descriptions, errors, validation timing and state ownership stay in the
application. The component adds no autosize, counter, rich-text or field-wrapper
API. `aria-invalid` styles an error; it does not create validation behavior.
Enter inserts a newline, Tab moves focus, and native forms retain browser
constraint/submission/reset semantics. Controlled owners must update their own
state on reset.

## Documentation and integration

`/textarea/` is discoverable through the catalog. It uses the existing
DocumentationPage/PageNavigation shell: introduction and revision-pinned
resources, controlled playground, installation, helper/errors, native form,
customization, accessibility and API/default references. This matches Input’s
coverage, not a HeroUI parity commitment.

The four shared ExampleFrames copy complete installed-path modules. Layout uses
basic consumer Tailwind utilities; companion YADS Label/Button items are
explicit imports, not dependencies of Textarea itself. The customization example
uses five rows and includes the CSS that disables manual resizing and changes
the border. The form demonstrates native required validation, local FormData,
uncontrolled reset and an externally associated field. It sends no request.

Switch’s Description control now uses Textarea with its three-row default;
label/description association and arbitrary multiline text remain unchanged.
Intentional native interoperability examples elsewhere are untouched.

## Reproduce

Use Node 24, pnpm 10.30.3 and Google Chrome. Fresh registry testing also needs npm
registry access. No pre-existing test server is required for the new tests.

```sh
pnpm lint
pnpm typecheck
pnpm build
pnpm build-storybook
pnpm test:textarea
pnpm test:textarea:docs
pnpm test:textarea:registry
pnpm test:textarea:storybook
```

- Native test: a real Vite/browser fixture imports the public primitive without
  site CSS. Verifies default/explicit rows, ref focus, fixed-height scrolling,
  vertical resize and overrides; native props/events, controlled/uncontrolled
  editing, required validation, FormData inclusion/exclusion, external form
  association/reset, labels/descriptions and light/dark states at
  1440/768/390/320px.
- Documentation test: discovery, controlled multiline editing, disabled/readOnly/
  invalid controls, reset, complete clipboard/expanded sample agreement, help/error
  associations, form constraints, Enter/newline behavior, external form reset,
  sizing/customization and responsive section navigation in both themes at
  1440/1024/768/390/320px.
- Registry test: copies all four real clipboard modules and additional escaped
  and disabled/readOnly/invalid states. Builds the current local registry and
  runs real shadcn 4.23.1 installation into an isolated fresh consumer. Checks
  primary file targets/dependencies before explicitly installing companion items
  and Tailwind utilities for samples. Runs TypeScript, Vite and Next/RSC builds,
  native browser contracts and actual rendered copied-module values/states.
  Next and Node types are provisioned before its build to avoid a package install
  mutating the dependency graph during compilation.
- Storybook test: all eleven Components/Textarea stories in both themes,
  including play assertions for ref/keyboard behavior, disabled/readOnly,
  helper/errors, native forms/reset, sizing and playground interactions;
  desktop/mobile overflow checks.

New tests close their own ephemeral servers in finally blocks. Native-test
scratch files and passing registry consumers are removed; failing consumers are
retained for diagnosis. `YADS_KEEP_CONSUMER=1` retains passing consumers too.
Page screenshots are `/tmp/yads-textarea-{Light,Dark}-{width}.png`.

The existing shared documentation-sample test now includes Textarea. Continue to
run Switch documentation/page checks to verify the migrated Description control.

## Verification result

All four Textarea checks pass, including eleven Storybook stories in both themes
and eight real copied modules in the installed consumer. Shared sample checks
now validate 47 clipboard modules. Existing Switch documentation, page, reset,
forms and registry checks pass with the migrated Description control. Lint,
project typechecking, static build and Storybook build also pass.

The full configured suite ran 35 test commands: 34 passed. The single failure
is the pre-existing Checkbox Forms Storybook overflow at 320px, reproduced
independently from baseline `64d481b` with its own dependency installation and
build. It is tracked separately in
[#47](https://github.com/biehlio/yet-another-design-system/issues/47); no Checkbox
code is changed by #43. Input and Textarea share a Storybook lifecycle helper
following the independent Standards review.

## Delivery boundary

The build pins install commands and resource URLs to Git HEAD. Local consumer
verification proves the candidate registry payload, not an unpublished
GitHub-pinned revision. Rebuild after committing and verify public installation
only after publishing that revision. No hosted Storybook or Figma parity is
claimed.
