# Button link composition (#23)

`ButtonLinkExamples` is a separate client module integrated by the server-rendered
`ButtonShowcase`. It adds `#button-links` (Link composition) and
`#button-loading-links` (Pending links). Each labelled section uses `ExampleFrame`
with highlighted, independently expandable and fully copyable standalone source.
Imports target the installed `@/components/ui/yads-button` module. The pending
checkbox simulates external state, not a request or router API.

## Supported contract

Use **one direct semantic `<a>` child** for disabled/loading composition:

```tsx
<Button asChild disabled><a href="/destination">Destination</a></Button>
<Button asChild loading={pending}><a href="/destination">Destination</a></Button>
```

- Enabled composition preserves normal href/navigation, child and Button
  handlers, className/style and Radix Slot composition. No role=button is added.
- Disabled anchors omit href (also preventing auxiliary/context-menu navigation),
  retain `role=link`, expose `aria-disabled=true`, and use `tabIndex=-1`, overriding
  a child's conflicting tabIndex/ARIA. They skip sequential keyboard navigation
  but can still be focused programmatically. This is **not native disabled**:
  ordinary `<Button disabled>` remains a native disabled button, unfocusable and
  unable to submit a form. No native disabled attribute is sent to anchors.
- Pending anchors omit href temporarily, expose `aria-busy=true` and
  `aria-disabled=true`, and retain their DOM, accessible name, dimensions and
  focus under the decorative CSS pseudo-element spinner. They default to
  `tabIndex=0`, respecting an explicitly supplied child/Button tabIndex.
  Disabled plus loading uses `tabIndex=-1`; disabled wins for tab order.
  Removing pending restores the original href, handlers and author attributes.
- Click, auxiliary click and Enter/Space capture prevent default and propagation
  before descendant activation. The child's own handlers are replaced while
  blocked, because Slot normally merges child handlers **before** Button handlers.
  Parent handlers cannot undo blocking either. Enabled child handlers are restored
  unchanged. Keep content/name stable; announce progress/results separately and
  clear pending on success and failure. Button does not manage requests/routing.
- These guarantees do **not** extend through a nested `<Slot>` or custom component
  child that can replace props or execute its own activation logic. Use the direct
  anchor pattern, not `<Button asChild disabled><Slot><a … /></Slot></Button>`.
  An outer Slot wrapping Button is covered. General-purpose polymorphism is not
  added. Do not use anchors for non-navigation async actions.

The public Button/buttonVariants module remains server-neutral. Native loading,
form submission suppression and caller-trusted native `dangerouslySetInnerHTML`
forwarding remain unchanged; there is no new HTML sink or content wrapper. The
example frame scopes generic focus styles to its own controls/toolbar so pending
previews keep their nontransparent component focus ring.

## Reproduce verification

Use Node 24, pnpm 10.30.3, local Chrome and npm access. Build this candidate and
serve on free owned loopback ports (these ports are examples):

```sh
pnpm install --frozen-lockfile
pnpm typecheck
pnpm lint
pnpm build
pnpm build-storybook
python3 -m http.server 3173 --bind 127.0.0.1 --directory out
# Separate terminal:
python3 -m http.server 6173 --bind 127.0.0.1 --directory storybook-static
# Separate terminal:
node tests/button-links-smoke.mjs http://127.0.0.1:3173
node tests/button-links-storybook.mjs http://127.0.0.1:6173
node tests/button-links-registry-consumer.mjs http://127.0.0.1:3173
pnpm test:button http://127.0.0.1:3173
pnpm test:button:registry http://127.0.0.1:3173
node tests/button-gallery-smoke.mjs http://127.0.0.1:3173
node tests/button-gallery-storybook.mjs http://127.0.0.1:6173
node tests/button-gallery-registry-consumer.mjs http://127.0.0.1:3173
```

The page check covers actual clipboard source, highlighting, keyboard expansion,
heading fragments, enabled/disabled/pending pointer, middle-click, programmatic
click and Enter/Space outcomes, focus/name/dimensions and light/dark narrow layouts.
Focused Storybook plays/browser checks additionally exercise child capture/bubble
handlers, descendant handlers, conflicting child ARIA/tabIndex, outer Slot
composition, disabled plus loading, recovery and native buttons.

The fresh consumer copies **both actual collapsed clipboard modules**, uses real
`shadcn@4.23.1 add` against the **local candidate registry payload**, checks
installed targets/dependencies, TypeScript and Vite production builds, and repeats
pointer/keyboard/focus/state checks with scoped font/colors in light/dark at
1280/390/320px. It has neither Tailwind nor site CSS. The existing loading consumer
also verifies a Next/RSC build with server-side `buttonVariants()` and native HTML
forwarding. This is not evidence for an unpublished GitHub-pinned installation;
the published-revision command is unchanged. Recheck published delivery after
publication. Scratch files are retained on failure or with `YADS_KEEP_CONSUMER=1`.

Screenshots: `/tmp/yads-button-links-{Light,Dark}-{1440,390,320}.png`,
`/tmp/yads-button-links-storybook-{light,dark}-{1280,390,320}.png`, and
`/tmp/yads-button-links-consumer-{light,dark}-{1280,390,320}.png`.
See `button-documentation.md` for the integrated TOC/mobile/fragment/reference
browser journey, all regression commands and `button-parity-verification.md`
for the acceptance record. Link groups now fill their preview container so they
wrap rather than scroll at narrow widths; copied source uses the same layout.
Card and Switch are not migrated.
