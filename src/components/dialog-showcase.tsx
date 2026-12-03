import Link from 'next/link';
import { DialogPlayground, DialogConfirmationExample } from '@/components/dialog-examples';
import { DocumentationPage } from '@/components/docs/documentation-page';
import { ShowcaseInstall } from '@/components/showcase-install';
import styles from '@/components/docs/documentation-page.module.css';

const sections = [
  ['dialog-introduction', 'Introduction'],
  ['dialog-playground', 'Usage playground'],
  ['dialog-installation', 'Installation'],
  ['dialog-confirmation', 'Controlled confirmation'],
  ['dialog-customization', 'Customization'],
  ['dialog-accessibility', 'Accessibility'],
  ['dialog-api', 'API reference'],
  ['dialog-responsive', 'Responsive behavior'],
] as const;

const revision = `https://github.com/biehlio/yet-another-design-system/blob/${process.env.YADS_REGISTRY_REVISION}`;
const source = `${revision}/src/components/ui`;
const props = [
  ['Dialog', 'open / defaultOpen', 'boolean / false', 'Controlled or uncontrolled visibility. Use onOpenChange(open) with open.'],
  ['Dialog', 'modal', 'boolean / true', 'Modal traps focus and blocks background interactions. Non-modal opts out; most uses should retain true.'],
  ['DialogTrigger / DialogClose', 'asChild', 'boolean / false', 'Merge behavior into one ref-forwarding child; otherwise renders a native button.'],
  ['DialogContent', 'ref, className, style', 'HTMLDivElement / not set', 'Always renders a div; asChild and forceMount are not supported. Includes its own portal, overlay and named close button.'],
  ['DialogContent', 'onOpenAutoFocus / onCloseAutoFocus', 'event callbacks / Radix defaults', 'Focus first focusable child on open and trigger on close; preventDefault only when providing a sensible alternative.'],
  ['DialogContent', 'onEscapeKeyDown / onPointerDownOutside / onInteractOutside', 'event callbacks / dismiss', 'Radix events; preventDefault can stop dismissal. Do not remove every way to close.'],
  ['DialogTitle / DialogDescription', 'children, ref, native attributes', 'ReactNode / not set', 'Required meaningful title and normally a description. Render h2 and p; IDs associate them with Content.'],
  ['DialogHeader / DialogFooter', 'children, ref, native attributes', 'ReactNode / not set', 'Layout-only divs, no dialog semantics.'],
  ['DialogPortal / DialogOverlay', 'Radix primitive props', 'body container / not forced', 'Used internally by DialogContent. Do not wrap Content in a second portal or add a second overlay.'],
] as const;

export function DialogShowcase() {
  return (
    <DocumentationPage id="dialog" sections={sections}>
      <header id="dialog-introduction" tabIndex={-1} className="space-y-4">
        <p className="text-xs uppercase tracking-widest">Components / Dialog</p>
        <h1 id="dialog-title" className="text-5xl font-bold tracking-tight"><a href="#dialog-introduction">Dialog</a></h1>
        <p className="leading-relaxed">A focused conversation above the page. Use Dialog for contextual information and reversible workflows, not urgent blocking alerts.</p>
        <nav aria-label="Dialog resources" className={styles.resources}>
          <a href={`${revision}/README.md#storybook-reference`}>Storybook setup</a>
          <a href={`${source}/yads-dialog.tsx`}>Component source</a>
          <a href={`${source}/dialog.module.css`}>Style source</a>
          <a href="https://www.radix-ui.com/primitives/docs/components/dialog">Radix reference</a>
        </nav>
        <p className="text-xs leading-relaxed">Storybook runs locally or as a separately hosted build; no hosted Storybook is configured. Source and setup links match the install revision.</p>
      </header>
      <DialogPlayground />
      <section id="dialog-installation" tabIndex={-1} aria-label="Installation" className="space-y-4">
        <ShowcaseInstall item="dialog" heading={<a href="#dialog-installation">Installation</a>} />
        <p className="text-sm leading-relaxed">Requires a project configured for shadcn. Installs <code>@/components/ui/yads-dialog</code>, its CSS module, <code>@radix-ui/react-dialog</code> and JetBrains Mono. No Tailwind, theme globals, Input or Label component is required. Adjust import aliases to your project.</p>
        <p className="text-sm leading-relaxed">Examples also use the released YADS Button: install the <Link className="underline" href="/button/#button-installation">Button registry item</Link> separately. Dialog itself has no Button dependency. Copy sample includes a complete client module, even while collapsed. Add a client boundary in React Server Component apps.</p>
      </section>
      <DialogConfirmationExample />
      <section id="dialog-customization" tabIndex={-1} aria-labelledby="dialog-customization-title" className={`${styles.reference} space-y-4`}>
        <h2 id="dialog-customization-title" className="text-xl font-semibold"><a href="#dialog-customization">Customization</a></h2>
        <p>Pass <code>className</code> or <code>style</code> to Content, Header, Footer, Title and Description. Content owns its scoped colors; no site stylesheet is needed. The nearest explicit <code>.light</code> or <code>.dark</code> ancestor of Dialog is carried through the body portal and updates when that ancestor changes. Without one, the component uses light mode.</p>
        <p>For a wider panel, pass a <code>className</code> recipe that sets <code>width: min(40rem, calc(100% - 2rem))</code> with enough specificity to override Content’s width. Keep the viewport gutter and max-height. Color overrides may set <code>--yads-dialog-background</code>, <code>--yads-dialog-foreground</code>, <code>--yads-dialog-muted</code>, <code>--yads-dialog-border</code> and <code>--yads-dialog-ring</code> on Content. Check contrast and keyboard focus in both themes. Portalled content is not a DOM descendant of your page wrapper: target its own class, not wrapper-descendant selectors.</p>
      </section>
      <section id="dialog-accessibility" tabIndex={-1} aria-labelledby="dialog-accessibility-title" className={`${styles.reference} space-y-4`}>
        <h2 id="dialog-accessibility-title" className="text-xl font-semibold"><a href="#dialog-accessibility">Accessibility</a></h2>
        <ul>
          <li>Always include a meaningful <code>DialogTitle</code> and normally a concise <code>DialogDescription</code>. Radix links them to the dialog automatically. If description is intentionally omitted, set <code>aria-describedby={"{undefined}"}</code> on Content. Do not omit the title.</li>
          <li>Modal is the default: Tab and Shift+Tab stay inside, background pointer interactions and scrolling are blocked, and background content is hidden from assistive technology. Escape, the named close button and overlay pointer dismissal close the dialog. Focus returns to its trigger.</li>
          <li>Keep a trigger mounted for reliable focus return. Use <code>onOpenAutoFocus</code> to focus a safe first action (Cancel in the confirmation), not a destructive action. Do not override autofocus without moving focus yourself.</li>
          <li>This is Dialog, not AlertDialog. Confirmation here is reversible and dismissible. For an interruptive decision requiring an explicit response, choose AlertDialog semantics and behavior instead.</li>
        </ul>
      </section>
      <section id="dialog-api" tabIndex={-1} aria-labelledby="dialog-api-title" className={`${styles.reference} space-y-4`}>
        <h2 id="dialog-api-title" className="text-xl font-semibold"><a href="#dialog-api">API reference</a></h2>
        <p>All exports come from <code>@/components/ui/yads-dialog</code>. Root, Trigger, Close, Portal and Overlay retain Radix Dialog props. Styled elements forward refs and native attributes. Content always renders a div with <code>role=&quot;dialog&quot;</code> and does not support <code>asChild</code> or <code>forceMount</code>; Title renders h2 and Description renders p. Native IDs, ARIA attributes, data attributes, styles and event handlers are forwarded.</p>
        <div className={styles.tableScroll} role="region" aria-label="Dialog API" tabIndex={0}>
          <table><caption className="sr-only">Dialog props and defaults</caption><thead><tr><th scope="col">Export</th><th scope="col">Props</th><th scope="col">Type / default</th><th scope="col">Behavior</th></tr></thead>
            <tbody>{props.map(([name, prop, type, description]) => <tr key={`${name}-${prop}`}><th scope="row">{name}</th><td><code>{prop}</code></td><td>{type}</td><td>{description}</td></tr>)}</tbody>
          </table>
        </div>
        <p>Content owns its portal, overlay and close button, and mounts only while open. It does not expose independent portal/overlay props. Unsupported <code>asChild</code> and <code>forceMount</code> values from untyped callers are ignored; they cannot change the div or mount closed content.</p>
      </section>
      <section id="dialog-responsive" tabIndex={-1} aria-labelledby="dialog-responsive-title" className={`${styles.reference} space-y-4`}>
        <h2 id="dialog-responsive-title" className="text-xl font-semibold"><a href="#dialog-responsive">Responsive behavior</a></h2>
        <p>The panel keeps a one-rem viewport gutter, caps height to the dynamic viewport and scrolls internally. Footer actions stack below 480px; long content wraps. Close has a 44px target. Reduced motion removes opening fades. No swipe-to-dismiss gesture is required. On narrow screens the section rail becomes a keyboard-accessible disclosure; Escape closes it and returns focus.</p>
      </section>
    </DocumentationPage>
  );
}
