# Alert Dialog delivery (#58)

Alert Dialog is an explicit destructive-action confirmation, separate from the
unchanged general Dialog. It uses the Input-standard `DocumentationPage`, shared
page stylesheet/navigation and `ExampleFrame`: introduction/resources → editable
playground → installation → controlled confirmation → async confirmation →
complete customization recipe → accessibility → API/limitations.

## Implementation and reference

- `src/components/ui/alert-dialog.tsx` exports AlertDialog, Trigger, Content,
  Header, Title, Description, Footer, Cancel and Action (all prefixed
  `AlertDialog`), plus `AlertDialogContentProps`. Radix Alert Dialog 1.2.1 owns
  associations, safe Cancel autofocus, trapping/restoration, Escape cancellation
  and prevention of outside-pointer dismissal. Both action buttons close by
  default; only consumer Action handlers perform destructive work.
- Content owns its body portal and overlay, accepts `asChild` with one
  ref-forwarding child, forwards native props/refs, and excludes `forceMount`
  (also discarded from untyped callers). No independent Portal/Overlay/Close,
  non-modal mode, pending management or backend is added. Header/Footer are divs.
- The registry installs exactly `yads-alert-dialog.tsx` and
  `alert-dialog.module.css`, plus pinned Radix and JetBrains Mono 5.3.0. Font CSS
  is imported automatically. There is no YADS Dialog/Button/Input, cn, Tailwind,
  reset, global-token or theme-provider dependency. The square panel and styled
  native action buttons work independently of site CSS.
- The root observes its nearest explicit `.light`/`.dark` ancestor and carries
  the live result through the portal, including light islands under dark roots.
  Light is the fallback. Content owns local color variables; long content wraps
  and scrolls internally. Actions stack below 480px, have 44px minimum height and
  visible focus. Reduced motion removes opening fades and button transitions.
- The playground edits the actual accessible title/consequence, with nonempty
  fallbacks and Reset. Continue only closes this uncontrolled preview. The
  controlled sample records a local result only on Action. Resetting that sample
  is explicitly not undo for real deletion.
- Async confirmation synchronously prevents Action's normal close, waits 600ms
  locally, keeps errors open with an alert, and explicitly closes on success.
  Cancel/Escape remain available and invalidate the attempt; late completion
  cannot mutate the result or close a reopened dialog. No request is sent.
- Four collapsed frames copy full client React modules with installed aliases;
  the custom recipe includes its CSS. Layout needs no Tailwind. Triggers (and the
  composed custom Cancel) use Button, installed separately. Documentation Input
  controls are not copied into consumer modules.

Reference investigation: supervisor-provided shadcn MCP metadata/demo inspection
was a summary, not an audit. The implementation also fetched the public
`https://ui.shadcn.com/r/styles/new-york-v4/alert-dialog.json` source. It uses the
Radix destructive-confirmation semantics and conventional Trigger → Content →
Header/Title/Description → Footer/Cancel/Action composition. TW4 classes, cn,
current upstream optional sizes/media and its Button dependency were not copied.
Primary reference: https://ui.shadcn.com/docs/components/alert-dialog.

## Reproduce checks

Use Node 24, pnpm 10.30.3, Google Chrome and registry access. This worktree owns
its installed dependencies; no node_modules symlink is used. Build after the
candidate commit so pinned install/source links match HEAD.

```sh
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm build
pnpm build-storybook
pnpm test:alert-dialog
pnpm test:alert-dialog:registry
pnpm test:alert-dialog:storybook
pnpm test:input
pnpm test:input:registry
pnpm test:input:storybook
```

- Smoke validates schema/dependency/file closure, source isolation/discovery,
  pinned installation/clipboard/resource links, all four full source frames,
  edited/empty fallback playground, associations, safe initial focus, keyboard
  trapping and restoration, Cancel/Action/Escape, outside persistence, controlled
  local outcomes, async failure/retry/cancellation and stale completion,
  live themes, section navigation/fresh fragments, keyboard API region and
  light/dark layouts at 1440/1024/768/390/320px.
- Registry captures the **actual collapsed clipboard modules**, plus escaped
  user text and empty-control fallbacks. A fresh fixture runs real shadcn 4.23.1
  build/add against the current local payload, asserts the exact two-file and
  dependency closure before separately adding Button, then runs fresh tsc/Vite
  without Tailwind/reset/site styles. Browser checks exercise all element refs,
  child/parent Button refs, Content/Title/Description/Action/Cancel `asChild`,
  native props/events/disabled behavior, defaultOpen, unsupported forceMount,
  blocked background interactions, copied outcomes, async cancellation/error,
  recipe styles, safe focus and both-theme 1440/390/320 layouts. The nearest
  live light island is verified independently of the composed Button's theme.
- Storybook runs all nine stories and their play assertions in both themes,
  including keyboard, controlled, async, defaultOpen, long-content scrolling,
  fixed Dark, light island and playground, with reduced-motion mobile bounds.
- Input's three suites remain unchanged. General Dialog's three unchanged
  suites require built URLs; run them serially with this owned-server wrapper:

```sh
node --input-type=module <<'JS'
import { serveInputArtifact } from './tests/helpers/input-static-server.mjs';
import { spawn } from 'node:child_process';
const docs = await serveInputArtifact('out');
const stories = await serveInputArtifact('storybook-static');
async function run(file, url) {
  await new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [file, url], { stdio: 'inherit' });
    child.once('error', reject);
    child.once('exit', code => code === 0 ? resolve() : reject(new Error(`exit ${code}`)));
  });
}
try {
  await run('tests/dialog-smoke.mjs', docs.url);
  await run('tests/dialog-registry-consumer.mjs', docs.url);
  await run('tests/dialog-storybook.mjs', stories.url);
} finally { await docs.close(); await stories.close(); }
JS
```

All new browser suites run serially, bind their own static artifacts to
kernel-allocated loopback port 0, print their URLs and close servers/browsers in
`finally`. They never attach to or kill another listener. Passing scratch
consumers are deleted; `YADS_KEEP_CONSUMER=1` retains them, and failures remain
for diagnosis. Screenshots are `/tmp/yads-alert-dialog-{theme}-{width}.png`,
`/tmp/yads-alert-dialog-consumer-{theme}-{width}.png` and
`/tmp/yads-alert-dialog-storybook-{story}-{theme}-{width}.png`. Separate viewport
captures of mobile light and desktop dark were visually inspected. A long
customization trigger label was shortened to fit the mobile preview.

## Evidence and boundaries

Lint, typecheck, production/Storybook builds, all three new suites and all six
Input/Dialog regression suites passed. Initial test-only failures came from
hidden background role locators, delayed Radix focus return and the shared
frame's additional status element; locators and focus waits were corrected,
without changing component semantics.

No direct LSP extension tool is available in this worker; automatic editor
source diagnostics and actual ESLint/TypeScript gates provide diagnostics.
Storybook bundle-size warnings and Vite ignoring `use client` in its non-RSC
bundle are informational. No browser assistive-technology session or real
backend/deletion is tested. Public GitHub-pinned installation/resource retrieval
requires publication; the fresh consumer verifies the exact current local
candidate instead. No hosted Storybook is configured.

Per coordination, no existing Input/Field/Button/Label theme CSS is changed:
the separate Popover worker owns nearest-theme fixes for those primitives.
Alert Dialog's own portal theme/light-island assertions pass independently.
The external design skill was read, but its landing-page redesign/dealing gate
is not applicable to this additive component page; shared docs design is kept.
No push, merge, PR or issue closure is part of this delivery. Fresh independent
review remains the final acceptance gate.
