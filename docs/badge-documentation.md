# Badge documentation (#61)

Badge is an independent compact textual status, category or count label. The
page follows Input's shared `DocumentationPage`, `ExampleFrame` and navigation
baseline; it does not redesign the documentation shell. Its sections are
introduction/resources → playground → installation → variants → icons/counts/
wrapping → native link → customization → accessibility → API and limitations.

## Delivery and behavior

- `src/components/ui/badge.tsx` exports `Badge`, `BadgeProps` and `BadgeVariant`.
  Default output is a native span: no role, live region, tabIndex, input or
  implicit click behavior. Visible text carries meaning, not color alone.
- Registry closure is exactly `@ui/yads-badge.tsx` and `@ui/badge.module.css`,
  with Radix Slot 1.5.0 and JetBrains Mono 5.3.0. Font setup is automatic. No
  other YADS primitive, cn, Tailwind, reset, site CSS or provider is needed.
- Four variants are default, secondary, destructive and outline. All own their
  foreground/background colors so even dark outline text remains legible on an
  otherwise unstyled consumer canvas. Square borders, monospaced text, wrapping,
  optional direct SVG sizing and a two-band focus ring are locally scoped.
- Theme selection uses CSS `@scope` proximity: nearest explicit `.light` or
  `.dark`, including nested, live and self boundaries. Standalone defaults to
  light, not system preference. Requires Chrome/Edge 118+, Safari 17.4+ or
  Firefox 146+ for scoped themes; unsupported browsers retain light styling.
- `asChild` accepts exactly one direct native anchor, guarded at runtime. Custom
  components, fragments, other native tags, siblings and text throw. TypeScript
  does not enforce this child restriction. Anchor-specific props belong on the
  child; Badge events and ref are typed `HTMLElement`, not inferred from the
  child. The actual node is the span or anchor. Narrow the ref with instanceof
  before anchor-specific access. Slot merges classes/styles (child style wins),
  runs child then parent handlers even after preventDefault, and composes refs.
  There is no disabled/loading/button composition or automatic announcement API.
- All five collapsed examples copy complete consumer React modules with local
  layout/icon/recipe CSS. Playground source reflects the selected label, variant
  and icon; it safely serializes authored text. No extra component install or
  icon dependency is needed. Counts have visible context; SVGs are decorative.

The supervisor's shadcn MCP investigation inspected the Badge registry item
(one source file, cn and radix-ui) and new-york-v4 examples: four variants,
Verified with BadgeCheckIcon, and 8/99/20+ counts. The primary behavioral reference
is https://ui.shadcn.com/docs/components/badge. Its rounded/Tailwind styling was
not copied; YADS uses its existing square/monospaced palette and docs shell.
The available tools have no LSP extension; edit diagnostics, actual ESLint and
TypeScript were used instead.

## Verification

Prerequisites: Node 24, pnpm 10.30.3, Google Chrome and package registry access.
Install this worktree's own dependencies; do not symlink another checkout.

```sh
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm build
pnpm build-storybook
pnpm test:badge
pnpm test:badge:registry
pnpm test:badge:storybook
pnpm test:input
```

All commands passed. `test:badge` verifies manifest schema/closure/source
isolation, catalog/direct navigation, exact HEAD-pinned command and source/setup
resources, clipboard equality and full modules, playground reset/text/variant/
icon changes, static semantics, all variant colors and text contrast, decorative
icons, contextual counts, wrapping, native link keyboard/focus/destination,
customization, keyboard API table, desktop active anchors/fresh fragments,
mobile disclosure/focus/Escape and 1440/1024/768/390/320px light/dark layouts.
Preview content must fit without internal horizontal scrolling as well as page
overflow. Every section uses the shared navigation seam.

`test:badge:registry` copies the **actual browser clipboard modules** (five
examples, all eight variant/icon combinations and escaped user text), builds the
local registry using shadcn 4.23.1, and runs real `shadcn add` into a fresh pnpm
consumer. Exactly two component files and the two declared dependencies are
installed. Fresh TypeScript (including expected type errors) and Vite production
builds run without Tailwind, reset, site styles or provider. Chrome verifies:

- native props, class/style, pointer/click events, DOM/object/callback refs,
  callback cleanup, composed anchor/child refs and ref focus;
- static span semantics, skipped Tab order and no FormData entries;
- direct-anchor runtime guards, child/parent event order/default prevention,
  child style/title precedence and merged classes;
- actual copied content, contextual counts, icons, escaped label, long/unbroken
  wrapping, native link Tab/Shift+Tab/Enter and visible two-band focus;
- nearest nested/live/self themes, automatic font, all variant contrast,
  unrelated consumer token isolation, customization and forced colors;
- light/dark layouts at 1440/390/320px.

Passing scratch consumers are removed; failures are retained. Set
`YADS_KEEP_CONSUMER=1` to retain a passing consumer. Initial fixture iterations
caught a delayed React event.currentTarget read and keyboard traversal through
browser chrome; those test-only mistakes were fixed. Testing/visual inspection
also caught self-theme scope matching, unbounded preview layout and transparent
dark outline contrast on an unstyled canvas; the Badge seam was corrected and
all suites rerun.

`test:badge:storybook` verifies all ten stories in both themes, completed play
assertions, the fixed Dark reference, native props/ref/static/link semantics and
1440/390/320px layouts. Input smoke remains unchanged and passes.

Existing Card coverage also passed through the demo, shared Storybook, light
and dark regression suites. These were run serially against local artifacts:

```js
// node --input-type=module (from this worktree)
import { serveInputArtifact } from './tests/helpers/input-static-server.mjs';
import { spawn } from 'node:child_process';
const docs = await serveInputArtifact('out');
const stories = await serveInputArtifact('storybook-static');
try {
  for (const [script, args] of [
    ['tests/demo-smoke.mjs', [docs.url, stories.url]],
    ['tests/storybook-smoke.mjs', [stories.url]],
    ['tests/light-theme.mjs', [docs.url]],
    ['tests/dark-theme.mjs', [docs.url]],
  ]) {
    const code = await new Promise((resolve, reject) => {
      const child = spawn(process.execPath, [script, ...args], { stdio: 'inherit' });
      child.on('error', reject); child.on('exit', resolve);
    });
    if (code !== 0) throw new Error(`${script} exited ${code}`);
  }
} finally { await docs.close(); await stories.close(); }
```

Results: 23 catalog routes, 34 existing stories in both themes, Card scoped
surfaces/typography, palette contrast/hierarchy, native themes and existing
Button/Switch checks passed. Every new suite serves its own built artifacts on
kernel-allocated loopback ports, runs Chrome serially, and closes its own browser
and servers in finally blocks. No external listener is reused or killed.

Screenshots: `/tmp/yads-badge-{Light,Dark}-{width}.png`,
`/tmp/yads-badge-consumer-{light,dark}-{width}.png`, and
`/tmp/yads-badge-storybook-{story}-{theme}-{width}.png`. Desktop dark, mobile light
and fresh-consumer mobile captures were visually inspected as well as measured.

## Limits and publication boundary

No hosted Storybook is configured; the resource links explicitly to setup. The
install/source/setup links use the build's Git HEAD. Local registry tests verify
the candidate payload, not an unpublished GitHub revision. Public GitHub-pinned
installation/resources require publication and remain unverified here. No push,
master merge, PR or issue closure is included. A fresh independent review is the
next gate. Informational build warnings: Storybook chunk sizes and Vite ignoring
`use client` in a non-RSC consumer. Browser assertions used installed Chrome;
Safari/Firefox were not executed.
