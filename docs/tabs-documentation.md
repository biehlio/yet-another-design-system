# Tabs documentation — #55

Tabs is an independent Radix primitive, delivered from `feat/tabs` based on
`master` at `8a1b0ec`. The page follows Input's `DocumentationPage`,
`documentation-page.module.css`, `ExampleFrame` and shared page navigation;
there is no documentation-shell redesign.

## Delivery and behavior

- `src/components/ui/tabs.tsx` exports `Tabs`, `TabsList`, `TabsTrigger`,
  `TabsContent` and their four Radix-derived prop types. Default DOM refs are
  div, div, button and div. Attributes, events, className, inline style and
  Radix `asChild` composition pass through.
- The independent registry item has exactly two files: `@ui/yads-tabs.tsx` and
  `@ui/tabs.module.css`. Its only direct dependencies are
  `@radix-ui/react-tabs@1.1.21` and JetBrains Mono `5.3.0`, imported automatically.
  It needs no consumer Tailwind, global reset, theme variables, provider, `cn`,
  other YADS primitive, routing or async panel framework.
- Scoped square/monospaced CSS is light by default; a containing `.dark` class
  selects dark colors. Active selection and focus have distinct treatments.
  Horizontal lists wrap when needed without changing DOM/arrow order; vertical
  lists remain vertical at narrow widths. The panel and trigger focus outlines
  remain visible. Consumers should prefer short labels and a single row/column.
- Radix owns controlled/uncontrolled selection, horizontal/vertical navigation,
  automatic/manual activation, disabled triggers, generated associations and
  roving focus. `TabsList loop={false}` stops arrow navigation at the ends;
  `Tabs dir="rtl"` reverses horizontal navigation. Applications own valid
  selection if a selected trigger is disabled or removed.
- Default inactive panel wrappers stay hidden, but children unmount and local
  state/uncontrolled edits reset. `forceMount` preserves children; scoped
  `[data-state="inactive"]` CSS hides inactive panels from layout, focus and
  the accessibility tree. Effects still run, and enabled hidden form controls
  may still submit in a shared form. The page explains these boundaries rather
  than implying persistence or automatic disabling.

## Documentation and reference investigation

The introduction links pinned source/style/Storybook setup and official shadcn
and Radix references. The live controlled workspace playground has editable
labels, both orientations, both activation modes, enabled/disabled Access,
current-selection source and reset. Complete collapsed clipboard modules use
inline layout styles and an RSC client boundary, not Tailwind utilities.

The uncontrolled account/password example composes separately installed YADS
Card, Label, Input and Button, with unique label IDs and local native forms.
The retained draft demonstrates forceMount; a complete CSS customization recipe
shows manual vertical activation and loop=false without removing focus outlines.
Accessibility and a horizontally scrollable API table cover all four parts,
values/defaults, labels, keyboard commands, native attributes/events, refs,
asChild constraints, state ownership and mounting behavior.

Input documentation, actual Input source/browser/consumer/Storybook tests and
newer Select/Field verification patterns were read as the baseline. The frontend
skill was read; the existing shared design was preserved as explicitly required.
Supervisor MCP evidence inspected the Tabs registry metadata and account/password
demo behavior; it was metadata/reference evidence, not a full source audit.
The official shadcn Tabs docs and current upstream `new-york-v4/ui/tabs.tsx`
were also fetched with curl. TW4 utility styles, extra variants, and unrelated
demo dependencies were not imported into this TW3 site or the primitive.

## Reproduce verification

Requires Node 24, pnpm 10.30.3, Google Chrome and npm registry access. This
worktree installed its own dependencies with `pnpm install --frozen-lockfile`;
`node_modules` is not a symlink. The direct Tabs dependency was pinned with
`pnpm add --save-exact @radix-ui/react-tabs@1.1.21`.

```sh
pnpm install --frozen-lockfile
pnpm lint
pnpm typecheck
pnpm build
pnpm build-storybook
pnpm test:tabs
pnpm test:tabs:registry
pnpm test:tabs:storybook
```

All commands above pass. Explicit LSP/MCP tool access is unavailable to this
worker. Automatic editor source diagnostics were provided on writes; actual
ESLint and `next typegen && tsc --noEmit` passed as source diagnostics. MCP
inspection was supplied by the supervisor as noted above.

- `test:tabs`: registry schema, declared closure, tracked/nonignored sources,
  source isolation, catalog discovery, pinned command matching Git HEAD and
  clipboard equality, resources, all page anchors, complete source copying and
  expansion, controlled selection/reset/label editing, both orientations and
  activation modes, disabled/roving/Home/End/axis behavior, panel associations,
  default unmount and retained state, native form constraints/submission,
  customization, keyboard API table, active navigation/fresh fragments and
  mobile disclosure/focus/Escape. Both orientations fit light/dark
  1440/1024/768/390/320px layouts.
- `test:tabs:registry`: copies actual clipboard modules from all four frames,
  all eight orientation/activation/availability combinations, selected Access
  and escaped user label text. It builds the local registry with shadcn 4.23.1,
  runs real fresh `shadcn add`, audits exactly two files and only the declared
  direct dependencies, then runs standalone Tabs TypeScript/Vite builds before
  installing any companions. It explicitly installs sample companions and runs
  full copied-module TypeScript/Vite builds without Tailwind, reset or site CSS.
  Browser assertions exercise all keyboard modes, current controlled selection,
  default unmount/forceMount, native forms, all four refs, attributes/style,
  composed focus/key/child-click handlers and asChild, non-submitting triggers,
  external controlled updates, RTL, no initial selection, unique IDs, font
  loading, theme-variable isolation and light/dark 1440/390/320px layouts.
- `test:tabs:storybook`: all ten stories in both themes, completed play
  assertions for keyboard/disabled/orientation/activation, controlled external
  updates, forwarded ref focus, default panel unmount and forceMount retention;
  fixed Dark reference and 1440/390/320px layouts.
- `tests/tabs-props.typecheck.tsx` verifies all four exported prop/ref types and
  rejects missing required values, array values and nonexistent root disabled.

All test servers bind port 0 on loopback, print their own artifact URL and close
in finally blocks. They never reuse or kill other listeners. Passing scratch
consumers are removed; set `YADS_KEEP_CONSUMER=1` to retain them. Failed consumers
are retained for diagnosis.

Page screenshots: `/tmp/yads-tabs-{Light,Dark}-{horizontal,vertical}-{width}.png`.
Consumer screenshots: `/tmp/yads-tabs-consumer-{light,dark}-{width}.png`.
Story screenshots: `/tmp/yads-tabs-storybook-{story}-{theme}-{width}.png`.
Viewport visual checks: `/tmp/yads-tabs-visual-{Light,Dark}-{width}.png`.
The mobile light and desktop dark playground were visually inspected in addition
to measured layout assertions, as were standalone consumer references.

## Limits and test corrections

Storybook emits an informational large-chunk warning. Vite's non-RSC consumer
ignores `use client` directives with informational warnings; both builds pass.
Early test runs exposed test-only assumptions: a manual example retained its
selection between theme passes; a table focus assertion raced scrolling;
a native text input strips newlines from escaped source input; Enter on a native
button also invokes its click handler. Tests now reset manual selection, scroll
before checking focus, compare actual input values and record composed event
history. No primitive behavior workaround was needed.

The registry consumer verifies the current candidate payload, not an unpublished
GitHub revision. The final production build is rebuilt after committing so its
install command and source links pin the candidate commit. Public GitHub delivery
and resource reachability require publication and were not claimed verified.
No actual screen-reader session was run; browser role/relationship/focus behavior
was verified. No push, merge, PR or issue closure is part of this delivery.
Independent review remains the acceptance gate.
