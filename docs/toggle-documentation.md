# Toggle (#74)

Toggle is a persistent pressed/unpressed action, not a momentary Button, on/off
Switch or form Checkbox. The Radix 1.2.2 Root wrapper preserves controlled and
uncontrolled boolean state, disabled, native button props/events, ref and asChild.
No variant/size expansion, toolbar or editor framework is included.

## Delivery contract

The independent registry item installs only `yads-toggle.tsx`,
`toggle.module.css`, `@radix-ui/react-toggle@1.2.2` and
`@fontsource-variable/jetbrains-mono@5.3.0`. There is no utility, global reset,
Tailwind, provider, site CSS or other YADS component dependency. Square corners,
monospaced text, a pressed-state inset underline and keyboard focus outline are
scoped. Light is the standalone default. The nearest explicit `.dark`/`.light`
or `data-theme="dark"`/`"light"` boundary controls nested/live themes; an explicit
light data attribute wins over a conflicting dark class. CSS `@scope` support is
required for dark scopes; older engines retain light styling. No motion is added.

The Input-standard DocumentationPage, ExampleFrame, PlaygroundChoice, section
navigation and API-table shell are reused. The controlled italic playground
changes actual preview formatting and exposes enabled/disabled and text/icon
configurations with Reset. Uncontrolled, disabled/long-label and customization/
asChild/ref examples are complete React modules with ordinary layout CSS.
Copy sample copies the entire module even while collapsed. Installation and
source/setup resources pin the built source SHA. No hosted Storybook is claimed.

Keep the accessible name stable across pressed states: “Italic”, not changing
“Enable”/“Disable” labels. Radix supplies aria-pressed and data-state on/off.
Native Enter/Space activate; Tab follows document order and skips disabled
buttons. Disabled retains state. The default type is button and does not submit.
Pressed does not create a hidden input, serialize a boolean, validate a required
choice or reset with a native form. asChild must remain a native button with
forwarded props/ref; use an explicit non-submitting type on the child.

Homepage discovery adds “Keep an action pressed or unpressed.” in Actions only.
All existing products and memberships remain; exact Actions membership and purpose
search are asserted, with affected category counts derived from membership.
Routing, filtering, history and fragment behavior are unchanged.

## Serial validation

Use Node 24, pnpm 10.30.3 and Google Chrome. Commit the candidate before building
so install/resource pins identify the tested HEAD. Run each command separately;
never overlap builds/tests or leave a server/browser running.

```sh
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
node --test tests/homepage-components.test.mjs
pnpm build
pnpm build-storybook
pnpm test:toggle
pnpm test:toggle:registry
pnpm test:toggle:storybook
pnpm test:landing
pnpm test:landing:target
pnpm test:input
pnpm test:input:storybook
pnpm test:switch
pnpm test:switch:docs
pnpm test:switch:page
pnpm test:release
pnpm release:check
```

Smoke verifies registry closure, catalog/route discovery, install/clipboard and
resource pins, source expansion, controlled/uncontrolled/disabled state,
Enter/Space/focus/aria-pressed, customization, navigable sections/API and light/
dark layouts at 1440/1024/768/390/320. Storybook exercises nine stories in both
themes, including play assertions and mobile layout. The registry test copies
three actual documentation modules and eight playground configurations, runs real
shadcn add into a fresh scratch consumer, verifies exact two-file/dependency
closure and performs fresh tsc (including expected type errors) and Vite build.
Browser assertions cover object/callback-cleanup refs, native attributes/events,
preventDefault, composed child event merging, external controlled updates,
disabled retention/Tab skipping, locked controlled state, actual non-submission,
FormData/reset limits, loaded font, nearest nested/live themes, focus, reduced
motion and long unbroken/mobile content. A single multiplexed test-owned server
serves docs, registry and built consumer; the browser/server close in finally.
Passing scratch consumers are removed unless YADS_KEEP_CONSUMER=1.

Screenshots default to `/tmp/yads-toggle-{Light,Dark}-{width}.png`,
`/tmp/yads-toggle-consumer-{light,dark}-{width}.png` and
`/tmp/yads-toggle-storybook-{story}-{theme}-{width}.png`. Exact-head validation
logs, capture hashes and inspected evidence are maintained outside source under
`/tmp/yads-toggle-evidence/`. Active TypeScript diagnostics are recorded there.

## Limits

Local registry payload tests do not verify unpublished GitHub delivery or a
hosted deployment. Browser checks are Chrome-only, not physical assistive
technology or cross-engine verification. The legacy release check targets #14's
Button/Card/Switch launch items; Toggle has its own exact-head command/resources
and all-catalog landing destination checks. No push, master merge, PR, issue
closure, Toggle Group or Aspect Ratio work is part of this lane.
