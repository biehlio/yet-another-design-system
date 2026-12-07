# Yet Another Design System

The showcase reads `src/lib/catalog.json` from Git. Payload is an optional local editor: SQLite, CMS credentials and even the CMS dependencies are **not** needed to build or serve the showcase.

## Run all local services

Use Node 24 LTS (24.22.3 or newer for Payload), pnpm 10.30.3, and macOS or Linux. From the repo root:

```sh
pnpm install --frozen-lockfile
pnpm --dir cms install --frozen-lockfile
pnpm dev:local
```

The launcher prepares the ignored `cms/.env.local`, seeds missing catalog entries, and creates a local admin **only when the CMS has no users**. The initial login is `admin@yads.example` with a randomly generated password printed once on creation and saved in `cms/.env.local`. Set `LOCAL_CMS_ADMIN_EMAIL` and `LOCAL_CMS_ADMIN_PASSWORD` (at least 16 characters) in that file or your environment before the first run to customize them. Existing users/passwords, catalog edits, and secrets are not overwritten. If users already exist, sign in with your existing account; this command does not reset it or add a backdoor account. Do not use these local credentials or this launcher in production.

Showcase, CMS, and Storybook prefer ports 3000, 3001, and 6006. Occupied IPv4/IPv6 loopback ports are skipped automatically; the launcher reserves each available preferred port before selecting fallbacks, so a showcase fallback cannot take CMS’s free port 3001. It prints the actual URLs. All services bind to `127.0.0.1`. It never kills or reuses an existing listener. A late bind conflict stops the group instead of silently changing the printed URLs. Ctrl-C, SIGTERM, or any service exit shuts down the entire launched group, including child workers. A seed failure prevents service startup.

Stop any Next.js dev server already running **from this checkout** before using the launcher: Next.js also locks its build directory, independently of the TCP port. Other projects on the preferred ports can keep running. CMS edits still require an explicit export to update the showcase.

With Chrome installed, run `pnpm test:theme <showcase-url>` against the printed **development** showcase URL to check hydration with saved light/dark and system themes, plus theme switching. Use the dev server rather than a production export, since React reports hydration attribute warnings in development.

## Run services separately

The showcase does not require the CMS. With root dependencies installed:

```sh
pnpm install --frozen-lockfile
pnpm dev           # http://localhost:3000/button/
# In a separate terminal:
pnpm storybook     # http://localhost:6006
```

## Edit the catalog with Payload

The `cms` directory is a separate Next.js app. On a fresh checkout, run:

```sh
cd cms
pnpm install --frozen-lockfile
# One time only: generate a private local secret without overwriting an existing one.
(umask 077; set -C; printf 'PAYLOAD_SECRET=%s\n' "$(openssl rand -hex 32)" > .env.local)
pnpm seed
pnpm dev
```

Open <http://127.0.0.1:3001/admin> and create your first local user. Seed imports missing slugs from the checked-in snapshot; it does not overwrite existing entries. The starter catalog comes from the checked-in catalog snapshot. These are navigation entries for the current showcase, not a list of released registry packages.

Edit **Catalog** entries (name, unique slug, group and position) and check **Published** on those to include. To update the showcase, run from the repo root:

```sh
pnpm --dir cms run export
git diff -- src/lib/catalog.json
```

The export contains only published names, groups and slugs, sorted by position then slug. Unpublishing the last entry exports an empty list: the homepage remains available, but there are no catalog links or item pages. The slugs `404` and `index` are reserved. Review the snapshot and commit it with the release. An admin edit alone cannot change the public site. SQLite data and the secret stay in `cms` and are ignored by Git. No data is imported from or written to a Notion workspace.

## Landing page and component pages

The homepage combines the real Button, Card and Switch in an interactive notification demo. Mark messages as read, toggle push notifications, or reset the demo. Its catalog links open `/button/`, `/card/` and `/switch/`, where each primitive has its own preview, applicable controls, revision-pinned install command and copyable React source. Legacy homepage anchors (`/#button`, `/#card`, `/#switch`) still land on the corresponding component link. The notification demo is not a fourth registry item.

## Button documentation

`/button/` provides a configurable opening playground, comparison gallery, loading
and direct-anchor link examples, verified CSS customization, accessibility and
API/default/native-attribute references. Desktop section navigation tracks the
reading position; narrow screens use a keyboard-accessible section disclosure.
Heading fragments remain shareable. Examples pair highlighted excerpts with
independent expansion and **complete** source copying, including inline SVG/CSS.
The playground resets to secondary/default, “Add item”, enabled, not loading,
intrinsic width and no icon; the component itself defaults to variant `default`.

Disabled/loading `asChild` guarantees require **one direct `<a>` child**, not
nested Slot or custom children. Native loading retains focus/name/dimensions and
suppresses activation; pending links temporarily omit href and retain focus,
while disabled links leave the tab order. Public `buttonVariants()` remains
server-callable. Card and Switch keep their existing pages.

See [Button verification and reproduction](docs/button-documentation.md) and the
[parity acceptance record](docs/button-parity-verification.md). Run
`pnpm test:button:page <built-showcase-url>` for the integrated reader journey;
the existing Button/gallery/link/Storybook/installed-registry checks remain
separate. Local registry consumer tests exercise the current candidate, **not**
an unpublished GitHub-pinned revision. Recheck public install/source links after
publishing that revision.

## Dropdown Menu documentation

`/dropdown-menu/` documents the independently installable `dropdown-menu` item:
contextual actions and an export submenu, controlled checkbox/radio preferences,
scoped palette customization, accessibility/API references and responsive section
navigation. Copy source includes complete installed-path React modules. Portaled
menus and submenus retain the trigger’s nearest light/dark scope without site
CSS or a theme provider. The existing site theme menu uses the same public API.

See [Dropdown Menu verification](docs/dropdown-menu-documentation.md) for commands,
registry-consumer coverage and delivery caveats. Storybook adds **Components /
Dropdown Menu** with actions, preferences, dark, keyboard, selection and scoped
portal interaction stories.

## Label documentation

`/label/` uses the shared `DocumentationPage` / `PageNavigation` reader shell
with a live native-input example, revision-pinned resources/install command,
required/helper-text and customization examples, accessibility/API reference
and responsive section navigation. Label forwards native label props and refs;
it has no input-state or variant API.
Installation includes scoped typography and fonts with no theme step or Radix
dependency. See [Label verification](docs/label-documentation.md) for the native
primitive choice and the self-hosting browser/installed-registry checks.

## Checkbox documentation

`/checkbox/` uses the shared `DocumentationPage` shell with Button and Switch:
a live controlled playground,
revision-pinned installation, indeterminate select-all, native form/disabled
examples, customization, accessibility and API reference, with responsive section
navigation. Copy source includes complete installed-path React modules. Checkbox
ships scoped light/dark CSS and individual Radix Checkbox + clsx dependencies;
no global theme, Label or icon package is required. See
[Checkbox verification](docs/checkbox-documentation.md) for exact browser,
Storybook and fresh-registry consumer commands and the upstream external-form
reset limitation. Nested-form reset is supported and verified.

## Input documentation

`/input/` includes a labeled live email playground, native disabled/readOnly and
invalid states, helper/error associations, uncontrolled form submission/reset,
scoped CSS customization, accessible API tables and responsive section navigation.
Input is an independent registry item: its native props/ref, stylesheet and font
install without another primitive, Tailwind or global theme CSS. Copy source
contains complete installed-path modules. **Components / Input** in Storybook
covers controlled edits, keyboard/ref focus, disabled/readOnly, errors and forms.

See [Input verification](docs/input-documentation.md) for reproduction and delivery
caveats. After building, run `pnpm test:input`, `pnpm test:input:registry` and
`pnpm test:input:storybook`; these tests allocate their own ephemeral loopback
servers and close only their own listeners.

## Popover documentation

`/popover/` uses the shared Input-standard docs shell with an interactive
side/modal dimensions playground, controlled local editing, complete clipboard
modules, pinned resources/install command, customization, accessibility and API.
Popover installs independently with Radix, scoped CSS and automatic font setup;
composed Button/Input/Field samples install those components separately.

See [Popover verification](docs/popover-documentation.md), including the narrow
Input/Field/Button nearest-theme CSS integration fix and browser support limits.
After both builds, run `pnpm test:popover`, `pnpm test:popover:registry` and
`pnpm test:popover:storybook` for docs behavior, a real fresh shadcn consumer and
nine stories in both themes. No global CSS, reset or Tailwind is required.

## Tooltip documentation

`/tooltip/` uses the shared documentation shell with a side/delay playground,
controlled state, local shared timing, complete copyable modules, customization,
accessibility and API. Tooltip installs independently with Radix, scoped live
portal themes and automatic fonts; neither the primitive nor samples need
Tailwind, a reset or a global theme provider. Descriptions are supplemental and
noninteractive: keep essential instructions and trigger names outside tooltips,
and account for touch and disabled-trigger limitations.

See [Tooltip verification](docs/tooltip-documentation.md). After building, run
`pnpm test:tooltip`, `pnpm test:tooltip:registry` and
`pnpm test:tooltip:storybook` for browser, real fresh shadcn consumer and nine-story
interaction checks on test-owned ephemeral loopback ports.

## Input Group documentation

`/input-group/` uses the shared documentation shell with an editable icon/action
playground, pinned installation, prefix/suffix text, multiline native form,
complete copyable modules, customization, accessibility and all six parts' APIs.
It reuses native Input/Textarea without extending their APIs. The six-file registry
closure includes their original implementations, scoped CSS and automatic font
setup; neither the component nor copied examples need Tailwind or site styles.

See [Input Group verification](docs/input-group-documentation.md). After building,
run `pnpm test:input-group`, `pnpm test:input-group:registry` and
`pnpm test:input-group:storybook` for browser, real fresh shadcn consumer and
Storybook interaction checks on test-owned ephemeral loopback ports.

## Textarea documentation

`/textarea/` provides a controlled multiline playground, labels/help/errors,
native forms and reset (including an externally associated field), sizing and
CSS customization, accessibility and API/default references. Textarea forwards
native props and its `HTMLTextAreaElement` ref. It defaults to three rows,
vertical manual resizing and internal scrolling, without autosizing or built-in
labels, validation messages or counters. The Switch playground uses this same
primitive for its Description control.

The `textarea` registry item installs independently with scoped CSS and JetBrains
Mono; the primitive needs no Tailwind or site theme. Copied samples compose
separately installed YADS Label/Button and basic consumer Tailwind utilities.
**Components / Textarea** has eleven Storybook references and interaction stories.
See [Textarea verification](docs/textarea-documentation.md). After building, run
`pnpm test:textarea`, `pnpm test:textarea:docs`, `pnpm test:textarea:registry` and
`pnpm test:textarea:storybook`; each manages its own test servers.

## Accordion documentation

`/accordion/` uses the shared Input-standard documentation shell with a live
single/multiple playground, collapsibility and disabled controls, pinned install,
complete standalone clipboard modules, uncontrolled/controlled examples, ref
focus, customization, accessibility and accurate four-part APIs. Its independent
two-file registry item installs Radix and JetBrains Mono automatically, without
consumer Tailwind, global reset or a theme provider.

See [Accordion verification](docs/accordion-documentation.md). After building,
run `pnpm test:accordion`, `pnpm test:accordion:registry` and
`pnpm test:accordion:storybook` for keyboard/semantics, actual clipboard modules
installed via real fresh shadcn add, type/Vite builds and eight interactive
stories in both themes. Tests own ephemeral loopback ports and clean them up.

## Storybook reference

Figma work is deferred for the current release (issues #9, #15, #16 and #17). Storybook documents code-side appearance and behavior; it is not a claim of Figma parity and has no placeholder design links.

Run `pnpm dev:local` and open its printed Storybook URL, or run Storybook separately. The catalog contains:

- **Components / Button**: six variants, four sizes, accessible icon button, disabled and keyboard-focus checks, variant/size matrix, playground and loading lifecycle. Controls change the actual component props. **Button Gallery** and **Button Links** provide focused comparison/customization and direct-anchor/pending/Slot interaction stories.
- **Components / Accordion**: single/multiple, non-collapsible, disabled, controlled/ref focus, horizontal RTL, playground and scoped Dark; keyboard and semantic association play assertions.
- **Components / Card**: composed, header/content and content-only surfaces, without artificial interactive states.
- **Components / Switch**: labeled on/off, both disabled states, uncontrolled usage and a keyboard-focus check. Controls and checked state stay in sync.
- **Components / Dialog**: information, keyboard focus trap/return, controlled local confirmation, scoped Dark, long content and initially-open references. See [Dialog documentation and verification](docs/dialog-documentation.md) for installation and focused browser/registry checks.
- **Components / Label**: native input association, click/keyboard focus, required/helper text, customization, native props/ref and fixed dark reference.
- **Components / Checkbox**: checked/unchecked/indeterminate, all disabled states, uncontrolled and keyboard usage, select-all, native forms, customization and a scoped Dark reference. Controls update the real state; native labels need no other registry item.
- **Examples / Notification Card**: the actual landing demo, with pointer and keyboard interaction stories covering read/reset and focus handoff. It is not an installable registry item.

Use the **Theme** toolbar for light/dark. Each component also has a fixed **Dark** reference story. Themes are scoped per canvas so a Dark story does not recolor its neighbors in autodocs. Preview typography is loaded from the checked-in dependency rather than Google Fonts. Open the interaction stories in Canvas to run their `play` assertions.

To check the built artifact without occupying an existing port:

```sh
pnpm build-storybook
python3 -m http.server 0 --bind 127.0.0.1 --directory storybook-static
# In another terminal, use the URL Python prints:
pnpm test:storybook <storybook-url>
```

With Google Chrome installed, this checks 32 core stories in both themes, waits for play functions to finish, exercises the manager theme toolbar and prop controls, verifies autodocs isolation, and captures desktop/mobile screenshots in the system temporary directory. Also run `node tests/button-gallery-storybook.mjs <storybook-url>` and `node tests/button-links-storybook.mjs <storybook-url>` for the focused gallery/link stories. The build needs no CMS credentials or Figma access. No hosted Storybook is configured: the Button page links to these setup instructions. To host it later, deploy `storybook-static/` as a separate static site built from the same source revision as the showcase; the showcase itself still deploys only `out/`.

## Deploy to Cloudflare Pages

Use Cloudflare’s native Git integration: non-production pushes build previews;
only an owner-authorized, verified revision may advance the protected
`production` branch. No GitHub Actions or runtime registry server is needed.
Set the Pages build command to `pnpm release:build` and output to `out`.
The build gate checks types, lint, tests, registry sources and revision pins.

Follow [Cloudflare setup, preview verification and rollback](docs/cloudflare-release.md)
before connecting the repo. Do not attach domains or use `master` as the
production branch during preview setup. Once the candidate is published:

```sh
pnpm release:verify https://<deployment-id>.<project>.pages.dev <full-git-sha>
```

This runs browser checks and a real GitHub-pinned fresh-consumer install. It
requires Google Chrome and a checkout of that exact revision; it never promotes
production. Initial live deployment remains pending the dashboard Git connection.

## Verify a release

```sh
pnpm test:local       # port selection, env preparation and shared shutdown
pnpm --dir cms test    # catalog round-trip and admin seed checks with disposable SQLite databases
pnpm lint && pnpm typecheck
pnpm build             # emits the static site in out/; fetches JetBrains Mono at build time
pnpm build-storybook
pnpm start             # local preview of out/ using Python 3
```

With Google Chrome installed, run `pnpm test:landing` for the built local `out/` artifact on test-owned loopback ports. Run `pnpm test:landing <showcase-url> [expected-sha]` against a development server or static/hosted preview instead; both browser suites use that supplied target without reading or serving local `out/`. The optional full SHA enforces exact documentation command pins; without it, preview pins are checked for full-SHA shape. Local mode always expects checkout HEAD. `release:verify` forwards its validated candidate SHA.

The command runs metadata unit tests, the complete directory/search/demo/browser checks and URL/history acceptance, preserving arguments only for the browser suites. It exercises component destinations/reloads, copied commands/snippets, keyboard/focus, mobile navigation and both themes, and saves screenshots outside the repository. After building, `pnpm test:landing:target` verifies preview argument forwarding in an isolated checkout fixture with no local `out/`, distinct preview content and SHA/invalid-target failure cases. Malformed/non-HTTP(S) URLs, unavailable targets and failed checks never fall back to a local artifact.

For Switch, run `pnpm test:switch http://localhost:3000` against the static preview with Google Chrome installed. This validates the local registry manifest and sources, the homepage link to `/switch/`, copied revision-pinned command, usage snippet, labels, keyboard focus, on/off and disabled states, and light/dark styles at desktop and mobile widths. Screenshots are written to the system temporary directory. Switch installs its Radix dependency and scoped CSS automatically; no separate theme install is needed. Commit and push the candidate before verifying its GitHub address: a working-tree build pins commands to HEAD, not uncommitted changes. Figma parity is deferred; Storybook covers the current code-side reference, not editable design verification.

Serve the built stories on a free port as described above. With Google Chrome installed, run `pnpm test:smoke <showcase-url> <storybook-url>` to exercise the sidebar, demo Switch, light/dark menu and primary Button story. Only `out/` is needed on the static host; do not deploy the CMS, SQLite database, or local preview server.

## Progress

`/progress/` uses the Input-standard documentation shell with a local value/max
playground, complete clipboard modules, custom units, indeterminate work,
customization, accessibility and API reference. Progress is a noninteractive
Radix display, not Slider or a task runner. Its independent registry item needs
no Tailwind, reset, site styles or theme provider and respects reduced motion.
See [Progress verification](docs/progress-documentation.md). After building, run
`pnpm test:progress`, `pnpm test:progress:registry` and
`pnpm test:progress:storybook`.


## Alert

`/alert/` documents persistent native inline feedback, distinct from Alert Dialog.
The Input-standard page includes role/variant/content/icon controls, complete
clipboard modules, native form-result composition, scoped customization and
accessibility/API guidance. Default role=alert is assertive; override it with
status for polite feedback or a named region for non-live context. Initial-render
announcements are not guaranteed. Only default/destructive variants are included.

See [Alert verification](docs/alert-documentation.md). After building, run
`pnpm test:alert`, `pnpm test:alert:registry` and `pnpm test:alert:storybook`.

## Skeleton

`/skeleton/` uses the Input-standard documentation shell with a manual
loading-to-content playground, composed placeholders, complete clipboard modules,
scoped CSS customization, accessibility and API reference. Skeleton is an empty,
noninteractive decorative div with consumer-defined dimensions, square nearest
light/dark themes and reduced-motion support. The containing region owns loading
state, aria-busy and status; Skeleton installs no font or package dependency.

See [Skeleton verification](docs/skeleton-documentation.md). After building, run
`pnpm test:skeleton`, `pnpm test:skeleton:registry` and
`pnpm test:skeleton:storybook`.

## Separator

`/separator/` uses the Input-standard documentation shell with an orientation /
meaning playground, height-defined composition, scoped CSS customization,
accessibility and API reference. Separator is a noninteractive Radix line:
horizontal and decorative by default, with semantic separation as an opt-in.
Vertical lines need a definite parent height or their own explicit height.
The independent two-file registry item installs only Radix Separator, no font,
Tailwind, reset or provider. FieldSeparator remains a separate Field composition.

See [Separator verification](docs/separator-documentation.md). After building, run
`pnpm test:separator`, `pnpm test:separator:registry` and
`pnpm test:separator:storybook`.

## Breadcrumb

`/breadcrumb/` uses the Input-standard documentation shell with an editable
current page / separator playground, native local links, long wrapping paths,
optional decorative ellipsis, complete copyable modules and API/accessibility
reference. Breadcrumb is a labeled nav and ordered list, not a router: native
anchor refs/props and Tab/Enter behavior remain intact. No asChild, Next Link,
automatic hierarchy, truncation or Dropdown Menu dependency is included.

The independent two-file registry item installs only JetBrains Mono, without
Tailwind, reset, site CSS or provider. Scoped themes follow the nearest explicit
class/data-theme boundary with native CSS @scope support. Homepage discovery
lists Breadcrumb in Layout & content. See [Breadcrumb verification](docs/breadcrumb-documentation.md).
After building, run `pnpm test:breadcrumb`, `pnpm test:breadcrumb:registry` and
`pnpm test:breadcrumb:storybook`.

### Toggle

Toggle is an independently installable pressed/unpressed action in **Actions**,
not a momentary Button, setting Switch or form Checkbox. Its Input-standard
`/toggle/` page includes controlled/uncontrolled, disabled and icon-only examples,
complete clipboard modules, pinned installation/resources, customization,
accessibility and native API details. No Tailwind/reset/provider is required.
See [Toggle verification](docs/toggle-documentation.md) for the scoped theme
support limits, fresh registry consumer and serial validation commands.
Storybook **Components / Toggle** covers nine stories with keyboard, disabled,
controlled native composition/ref and non-submitting button assertions.

## Aspect Ratio

`/aspect-ratio/` reserves a parent-width-based frame for media or bounded content.
The Input-standard page includes ratio/width/fit controls, default square,
accessible self-contained media, native interactive content, asChild/ref
composition, complete clipboard modules, pinned installation and API guidance.
The one-file registry installs only Radix Aspect Ratio: no font, stylesheet,
Tailwind, reset, provider or Next Image. Media styling and accessible names remain
consumer-owned. Discovery is **Layout & content** only.
See [Aspect Ratio verification](docs/aspect-ratio-documentation.md). After building,
run `pnpm test:aspect-ratio`, `pnpm test:aspect-ratio:registry` and
`pnpm test:aspect-ratio:storybook`. Storybook **Components / Aspect Ratio** covers
11 stories including dynamic dimensions, child keyboard interaction and refs.
