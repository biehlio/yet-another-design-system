# Button comparison gallery (#21)

`ButtonGallery` is a server-renderable module using the existing `ExampleFrame`;
only source expansion and clipboard feedback require client state. It retains
all eight examples for its Storybook reference. The integrated `ButtonShowcase`
places `ButtonComparisons` after installation and `ButtonCustomization` after
loading/links, without changing the example IDs, names or source. No Button core,
stylesheet, playground, Card or Switch changes are required by this gallery.
See `button-documentation.md` for the integrated navigation/reference journey
and full verification commands, and `button-links.md` for the link contract.

## Section integration

Each section has a labelled region, a linked heading, and scroll clearance for
sticky UI. The documentation-layout slice can include these targets in its
section navigation:

- `button-variants` — Variants (all six)
- `button-sizes` — Sizes (default, sm, lg, icon)
- `button-icons` — Leading and trailing icons
- `button-icon-only` — Icon only
- `button-full-width` — Full width
- `button-disabled` — Disabled
- `button-customization` — className customization
- `button-composition` — buttonVariants composition

Scope repeated preview/source/copy names to the labelled section. Each complete
consumer module imports `@/components/ui/yads-button`, includes its inline SVG
helper or recipe CSS, and needs neither Tailwind nor the documentation styles.
Comparison groups use wrapping inline layout styles.

## Customization constraint

The recipes intentionally repeat their own class selector to outrank the
component's base and size selectors without depending on stylesheet order.
They override dimensions, border, letter spacing or weight, not private component
variables. Colors, square corners and focus behavior remain YADS defaults. This
is ordinary CSS specificity, not a new public theming API. `buttonVariants`
provides classes only; the example uses a native button with an explicit type.

## Reproduce checks

Use the repository's Node/pnpm versions, installed dependencies, and local Chrome.
Build and serve this worktree's current candidate on free, owned loopback ports:

```sh
pnpm install --frozen-lockfile
pnpm typecheck
pnpm lint
pnpm build
pnpm build-storybook
python3 -m http.server 3101 --bind 127.0.0.1 --directory out
# Separate terminal:
python3 -m http.server 6107 --bind 127.0.0.1 --directory storybook-static
# Separate terminal:
node tests/button-gallery-smoke.mjs http://127.0.0.1:3101
node tests/button-gallery-storybook.mjs http://127.0.0.1:6107
node tests/button-gallery-registry-consumer.mjs http://127.0.0.1:3101
```

The page check verifies all previews, direct heading fragments, independent
keyboard-operated expansion, full clipboard modules matching expanded source,
syntax highlighting, wrapping and no document overflow in both themes at
1440/390/320px. Separate gallery stories have play assertions and a dedicated
browser check at 1280/390/320px. Existing Button and site checks remain separate
and unchanged; see `button-documentation.md` for their commands.

The registry check copies **all eight actual collapsed-source clipboard modules**
into the existing minimal Vite fixture. The new
`tests/helpers/fresh-button-registry.mjs` builds the current local registry payload,
serves it on loopback, and uses real `shadcn@4.23.1 add` to install Button in that
fresh consumer. It checks dependencies, targets, TypeScript and production build,
then reuses visible-outcome assertions against the installed examples. It also
checks theme colors, JetBrains Mono, retained focus/hover styling and narrow
layouts without Tailwind or site CSS. It does not modify the existing playground
consumer check. Scratch files are retained on failure or with
`YADS_KEEP_CONSUMER=1`.

Screenshots are written to `/tmp/yads-button-gallery-{Light,Dark}-{width}.png`,
`/tmp/yads-button-gallery-storybook-{light,dark}-{width}.png`, and
`/tmp/yads-button-gallery-consumer-{light,dark}-{width}.png`.

This proves the **local candidate registry payload**, not a GitHub-pinned install
of unpublished code. The existing published-revision installation command is
unchanged. Published delivery of this feature must be verified after the feature
revision is pushed; no older published revision is substituted as evidence.
