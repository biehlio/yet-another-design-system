# Dialog (#30)

`/dialog/` uses the shared `DocumentationPage` reader shell alongside Button
and Switch: header and revision-pinned resources, editable information playground,
installation, controlled reversible confirmation, customization, accessibility,
API/defaults and responsive behavior. It reuses `ExampleFrame` and
`documentation-page.module.css`; static Dialog section data feeds the shell's
shared `PageNavigation` with desktop tracking/mobile disclosure behavior.
Section IDs, title anchors and order are unchanged. There are two complete,
independently copyable examples, not a variant gallery.

## Installed contract

The `dialog` registry item installs `@ui/yads-dialog.tsx` and
`@ui/dialog.module.css`, with `@radix-ui/react-dialog` and
`@fontsource-variable/jetbrains-mono@5.3.0`. The implementation imports the font.
No Tailwind, site theme variables, Button, Input, Label or icon package is needed.
Examples explicitly import the separately installed, released `yads-button` item.
Root and primitive props support controlled/uncontrolled state, modal focus
management, Escape/outside dismissal, refs and native attributes. The default
Content always renders a div and includes its body portal, overlay and a named
close button. Its public props exclude `asChild` and `forceMount`: the wrapper
owns both the div/close structure and its open-state portal lifecycle. Untyped
callers' unsupported values are discarded, not passed to Radix. Content mounts
only while open; independent portal/overlay configuration is not supported.

Each Dialog has a hidden theme anchor. The nearest `.light`/`.dark` ancestor is
observed for class changes and carried to Content across its body portal. The
panel owns light/dark tokens, independent of the showcase globals. This also
supports Storybook's locally scoped Dark canvas; a global document class is not
required. No explicit class means light. Native reduced-motion preference
removes the opening fades. The panel stays within the dynamic viewport and
scrolls internally; footer actions stack below 480px.

The confirmation is an ordinary, dismissible Dialog, **not AlertDialog**. It
archives a project only in local React state, announces the completed result,
and provides Restore. There is no request, timer or invented backend success.
Cancel receives initial focus. Escape, Cancel and outside dismissal leave the
project active. The trigger remains mounted for focus return.

Metadata/examples were checked through the parent session's shadcn MCP
`@shadcn/dialog` view/demo and the official
`https://ui.shadcn.com/r/styles/new-york/dialog.json` registry source. The wrapper
keeps Radix Dialog semantics and uses individual `@radix-ui/react-dialog` rather
than the aggregate package. Demo Input/Label dependencies were intentionally
omitted, not replaced by unfinished components.

## Reproduce

Use Node 24, pnpm 10.30.3, local Google Chrome and npm registry access. This
checkout must have its **own directory** of dependencies (not a root symlink):

```sh
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck # includes tests/dialog-types.tsx public-prop regression checks
pnpm build
pnpm build-storybook
python3 -u -m http.server 0 --bind 127.0.0.1 --directory out
# In another terminal, use the allocated URL Python prints:
node tests/dialog-smoke.mjs http://127.0.0.1:<showcase-port>
node tests/dialog-registry-consumer.mjs http://127.0.0.1:<showcase-port>
# Separately serve Storybook on another free port:
python3 -u -m http.server 0 --bind 127.0.0.1 --directory storybook-static
node tests/dialog-storybook.mjs http://127.0.0.1:<storybook-port>
```

Stop only your own servers afterward. The consumer helper reserves an ephemeral
loopback port, uses strict-port Vite preview, stops its owned process group and
removes passing scratch files. Failures retain the consumer path; set
`YADS_KEEP_CONSUMER=1` to retain passing evidence too.

- `dialog-smoke` exercises accessible name/description, real body portal,
  Tab/Shift+Tab trap and attempted background focus, Escape/close/outside
  dismissal and focus return, controlled Cancel/completion/restore, live theme
  updates, reduced motion, 1440/768/390/320px boundaries, install-command copy,
  resource targets and desktop/mobile section navigation.
- `dialog-registry-consumer` copies the **actual collapsed source** of both
  examples from the clipboard, including hostile literal title/description
  input. It builds the local registry and runs real shadcn 4.23.1 `add` into a
  disposable consumer, first verifying Dialog installs independently of Button,
  then explicitly installing Button for the examples. It checks the installed
  public types (including `@ts-expect-error` for unsupported `asChild` and
  `forceMount`), builds Vite with **no Tailwind or showcase CSS**, and builds a
  Next static-export consumer whose server page directly imports the installed
  client Dialog module. It then runs the same behavior assertions
  under local light/dark ancestors at 1280/390/320px, checks ref forwarding,
  defaultOpen, native attributes, custom CSS tokens, long-content scrolling,
  prevention of background activation and safe rejection of unsupported props
  passed from untyped JavaScript. Valid div refs and native attributes remain
  covered. The fixture's small body styles are not
  component styling. Vite's ignored `use client` bundling notices are expected
  in the Vite consumer. Chrome is closed during dependency installation and both
  consumer builds to avoid idle browser memory usage.
- `dialog-storybook` checks all six stories and waits for keyboard/controlled
  play assertions to finish. It verifies locally scoped Dark through the body
  portal, initially-open state, long-content scrolling and mobile boundaries.

Screenshots are `/tmp/yads-dialog-{light,dark}-{width}.png`,
`/tmp/yads-dialog-consumer-{light,dark}-{width}.png` and
`/tmp/yads-dialog-storybook-{story}-{width}.png`.

These commands verify the **local candidate payload**, not GitHub delivery of an
unpublished revision. Public install/source links are pinned to the build's Git
SHA and require a post-publication check. No push, PR or hosted Storybook is part
of this change. Screen-reader and real mobile-device checks remain manual;
automation verifies semantic associations, focus and browser layout, not spoken
output or every software-keyboard combination.

## Review-fix verification

Verified `cc4caba44da1d76106f05ac38587f19d7bbd04c6` after restricting Content's
unsupported `asChild`/`forceMount` API. All commands passed:

```sh
pnpm lint
pnpm typecheck
pnpm build
pnpm build-storybook
node tests/dialog-smoke.mjs http://127.0.0.1:54730
node tests/dialog-registry-consumer.mjs http://127.0.0.1:54730
node tests/dialog-storybook.mjs http://127.0.0.1:54731
```

The last three used fresh production exports on owned ephemeral loopback ports.
Builds and browser tests ran serially under the exclusive validation slot;
Chrome was closed during consumer dependency installation and Vite/Next builds.
The installed consumer passed the public type regressions, untyped runtime prop
probe, retained ref/native-attribute checks and Next/RSC server-import build.
All six Storybook stories passed. Owned browsers and preview servers were closed
afterward. Independent source re-review cleared both original findings.
