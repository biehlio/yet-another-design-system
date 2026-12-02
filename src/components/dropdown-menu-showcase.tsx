import { DropdownMenuExamples } from "@/components/dropdown-menu-examples";
import { DropdownPageNavigation } from "@/components/docs/dropdown-page-navigation";
import { ShowcaseInstall } from "@/components/showcase-install";
import styles from "@/components/docs/button-page.module.css";

const revision = `https://github.com/biehlio/yet-another-design-system/blob/${process.env.YADS_REGISTRY_REVISION}`;

function Heading({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <h2 className="text-2xl font-semibold">
      <a href={`#${id}`}>{children}</a>
    </h2>
  );
}

export function DropdownMenuShowcase() {
  return (
    <section
      id="dropdown-menu"
      aria-labelledby="dropdown-title"
      className={styles.page}
    >
      <DropdownPageNavigation />
      <div className={styles.content}>
        <header id="dropdown-introduction" tabIndex={-1} className="space-y-4">
          <p className="text-xs uppercase tracking-widest">
            Components / Dropdown Menu
          </p>
          <h1 id="dropdown-title" className="text-5xl font-bold tracking-tight">
            <a href="#dropdown-introduction">Dropdown Menu</a>
          </h1>
          <p className="leading-relaxed">
            A square, monospaced menu for contextual actions and settings. Keep
            frequent actions visible; put related, secondary choices behind a
            clearly named trigger.
          </p>
          <nav
            aria-label="Dropdown Menu resources"
            className={styles.resources}
          >
            <a href={`${revision}/README.md#storybook-reference`}>
              Storybook setup
            </a>
            <a href={`${revision}/src/components/ui/dropdown-menu.tsx`}>
              Component source
            </a>
            <a href={`${revision}/src/components/ui/dropdown-menu.module.css`}>
              Style source
            </a>
            <a href="https://www.radix-ui.com/primitives/docs/components/dropdown-menu">
              Radix reference
            </a>
          </nav>
          <p className="text-xs leading-relaxed">
            Storybook runs locally or as a separate build; no hosted Storybook
            is configured. Source and setup links match the install revision.
          </p>
        </header>
        <section
          id="dropdown-actions"
          tabIndex={-1}
          aria-label="Actions and export"
          className="space-y-4"
        >
          <Heading id="dropdown-actions">Actions and export</Heading>
          <p>
            Try Rename or Duplicate and read the result. Export groups
            less-frequent formats in a submenu. Delete is unavailable to
            non-owners. Use Arrow keys, type a label, or press Escape to return
            to the trigger.
          </p>
          <DropdownMenuExamples example="actions" />
        </section>
        <section
          id="dropdown-installation"
          tabIndex={-1}
          aria-label="Installation"
          className="space-y-4"
        >
          <ShowcaseInstall
            item="dropdown-menu"
            heading={<a href="#dropdown-installation">Installation</a>}
          />
          <p className="text-sm leading-relaxed">
            Run in a project configured for shadcn. This installs{" "}
            <code>yads-dropdown-menu.tsx</code>, its scoped CSS, Radix Dropdown
            Menu, Radix Slot, lucide-react and JetBrains Mono. Import from{" "}
            <code>@/components/ui/yads-dropdown-menu</code> (adjust your alias).
            No Tailwind, global theme stylesheet, Button or other YADS primitive
            is required.
          </p>
          <p className="text-sm leading-relaxed">
            Each Copy source includes a complete React module, even while
            collapsed. Examples style a native trigger inline; use a client
            boundary in React Server Component apps.
          </p>
        </section>
        <section
          id="dropdown-preferences"
          tabIndex={-1}
          aria-label="Preferences"
          className="space-y-4"
        >
          <Heading id="dropdown-preferences">
            Checkbox and radio preferences
          </Heading>
          <p>
            Line numbers independently toggles the editor preview. Density is a
            mutually exclusive radio choice. The checkbox prevents the select
            event’s default closing behavior so you can adjust several settings;
            radio selection closes the menu.
          </p>
          <DropdownMenuExamples example="preferences" />
        </section>
        <section
          id="dropdown-customization"
          tabIndex={-1}
          aria-label="Customization"
          className="space-y-4"
        >
          <Heading id="dropdown-customization">
            Customization and portal themes
          </Heading>
          <p>
            Content and SubContent accept className and style. Set the five{" "}
            <code>--yads-menu-*</code> color variables on each content surface;
            a trigger’s custom CSS variables do not cross a portal. This palette
            overrides both light and dark defaults. Keep foreground and
            highlight contrast readable.
          </p>
          <DropdownMenuExamples example="customization" />
          <p>
            The nearest <code>data-theme=&quot;light|dark&quot;</code>,{" "}
            <code>.light</code> or <code>.dark</code> ancestor of the trigger
            determines the menu and portaled submenu theme. A nearer light scope
            overrides a dark document. With no explicit theme, the system
            preference is used. Changes while open are observed. No global theme
            provider is needed.
          </p>
          <p>
            Content automatically portals to the document body. For a submenu,
            wrap SubContent in DropdownMenuPortal as shown. Radix handles
            collision-aware positioning. Use <code>sideOffset</code>,{" "}
            <code>align</code> and <code>collisionPadding</code> for placement;
            both surfaces constrain height and scroll on small screens.
          </p>
        </section>
        <section
          id="dropdown-accessibility"
          tabIndex={-1}
          aria-label="Accessibility"
          className={`${styles.reference} space-y-4`}
        >
          <Heading id="dropdown-accessibility">Accessibility</Heading>
          <ul>
            <li>
              Use a semantic button with a clear name. Trigger defaults to a
              native button; with <code>asChild</code>, supply one focusable
              button that forwards props and ref. Triggers are intentionally
              unstyled.
            </li>
            <li>
              Enter, Space or ArrowDown opens the menu. ArrowUp/Down moves
              between enabled items; Home/End reaches the first/last; typing
              searches labels. Disabled items are skipped. ArrowRight/Left
              enters/leaves a submenu (reversed in RTL).
            </li>
            <li>
              Escape dismisses and restores trigger focus; then Tab continues
              through the page. While open, Radix prevents Tab: use Arrow keys
              to move between menu items. Radix supplies menu roles, roving
              focus, checked states and focus restoration; do not replace these
              with click-only elements.
            </li>
            <li>
              Use onSelect for actions (keyboard and pointer), onCheckedChange
              for checkboxes and onValueChange on RadioGroup. Labels and
              separators organize choices, not interactive content. Shortcut
              only displays a hint; it does not register a keyboard shortcut.
            </li>
            <li>
              Use a select for choosing a form value, not this action menu. Keep
              long forms, dialogs and nested interactive controls out of items.
            </li>
          </ul>
        </section>
        <section
          id="dropdown-api"
          tabIndex={-1}
          aria-label="API reference"
          className={`${styles.reference} space-y-4`}
        >
          <Heading id="dropdown-api">API reference</Heading>
          <p>
            All existing exports retain Radix props and events; rendered parts
            forward refs, className and native attributes. Root, Portal, Group,
            Sub and RadioGroup follow their Radix counterparts. These are the
            commonly used defaults; see the Radix reference for the full API.
          </p>
          <div
            role="region"
            aria-label="Dropdown Menu API table"
            tabIndex={0}
            className={styles.tableScroll}
          >
            <table>
              <thead>
                <tr>
                  <th>Part</th>
                  <th>Props / defaults</th>
                  <th>Use</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>DropdownMenu</td>
                  <td>open / defaultOpen, onOpenChange; modal=true; dir</td>
                  <td>Controlled or uncontrolled root. Closed by default.</td>
                </tr>
                <tr>
                  <td>DropdownMenuTrigger</td>
                  <td>asChild=false; disabled</td>
                  <td>
                    Native button, unstyled. Name with visible text or
                    aria-label.
                  </td>
                </tr>
                <tr>
                  <td>DropdownMenuContent</td>
                  <td>side=bottom; align=center; sideOffset=4; loop=false</td>
                  <td>
                    Automatic portal, focus management and collision avoidance.
                    onCloseAutoFocus / onEscapeKeyDown / onInteractOutside.
                  </td>
                </tr>
                <tr>
                  <td>DropdownMenuItem</td>
                  <td>disabled=false; inset=false; textValue; onSelect</td>
                  <td>
                    Action; preventDefault on select to keep open. asChild for
                    semantic links.
                  </td>
                </tr>
                <tr>
                  <td>DropdownMenuCheckboxItem</td>
                  <td>checked=false | true | indeterminate; onCheckedChange</td>
                  <td>
                    Independent state with check indicator. disabled supported.
                  </td>
                </tr>
                <tr>
                  <td>DropdownMenuRadioGroup / RadioItem</td>
                  <td>value / onValueChange; item value (required)</td>
                  <td>
                    Mutually exclusive selection; disabled supported on items.
                  </td>
                </tr>
                <tr>
                  <td>DropdownMenuSub / SubTrigger / SubContent</td>
                  <td>
                    open / defaultOpen / onOpenChange; trigger inset=false
                  </td>
                  <td>
                    Nested choices; SubContent shares scoped styles and trigger
                    theme. Use Portal to escape clipping.
                  </td>
                </tr>
                <tr>
                  <td>DropdownMenuLabel / Group / Separator</td>
                  <td>
                    Label inset=false; Group aria-label or aria-labelledby
                  </td>
                  <td>
                    Noninteractive organization. Group related items under a
                    meaningful name.
                  </td>
                </tr>
                <tr>
                  <td>DropdownMenuPortal</td>
                  <td>container=document.body; forceMount</td>
                  <td>
                    Explicit portal for submenu; Content already includes one.
                  </td>
                </tr>
                <tr>
                  <td>DropdownMenuShortcut</td>
                  <td>Native span attributes</td>
                  <td>
                    Display-only shortcut hint; implement the actual binding
                    yourself.
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </section>
  );
}
