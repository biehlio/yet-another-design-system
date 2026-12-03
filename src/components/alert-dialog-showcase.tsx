import Link from 'next/link';
import { AlertDialogExamples, AlertDialogPlayground } from './alert-dialog-examples';
import { DocumentationPage } from './docs/documentation-page';
import { ShowcaseInstall } from './showcase-install';
import styles from './docs/documentation-page.module.css';

const sections = [
  ['alert-dialog-introduction', 'Introduction'],
  ['alert-dialog-playground', 'Usage playground'],
  ['alert-dialog-installation', 'Installation'],
  ['alert-dialog-controlled', 'Controlled confirmation'],
  ['alert-dialog-async', 'Async confirmation'],
  ['alert-dialog-customization', 'Customization'],
  ['alert-dialog-accessibility', 'Accessibility'],
  ['alert-dialog-api', 'API reference'],
] as const;
const revision = `https://github.com/biehlio/yet-another-design-system/blob/${process.env.YADS_REGISTRY_REVISION}`;
const source = `${revision}/src/components/ui`;
const props = [
  ['AlertDialog', 'open / defaultOpen / onOpenChange', 'boolean / false / (open: boolean) => void', 'Controlled or uncontrolled visibility. Always modal; no modal prop. Pair open with onOpenChange. Root has no DOM ref.'],
  ['AlertDialogTrigger', 'asChild, ref, disabled, native button props', 'boolean / false; HTMLButtonElement', 'Native button by default. asChild merges into one ref-forwarding child; use an actual button for correct keyboard semantics.'],
  ['AlertDialogContent', 'asChild, ref, className, style, native attributes', 'boolean / false; HTMLDivElement', 'Div by default, role=alertdialog, associated title/description. Owns body portal and overlay, mounts only while open. No forceMount or independent portal/overlay controls.'],
  ['AlertDialogContent', 'onOpenAutoFocus / onCloseAutoFocus', 'Radix event callbacks', 'Cancel is focused on open, trigger on close. Prevent defaults only when moving focus to a sensible alternative. Always include Cancel.'],
  ['AlertDialogContent', 'onEscapeKeyDown', 'Radix keyboard callback', 'Escape cancels by default. Outside pointer/focus dismissal is prevented by Radix; no onPointerDownOutside or onInteractOutside API.'],
  ['AlertDialogTitle / AlertDialogDescription', 'asChild, ref, native attributes', 'h2 / p by default', 'Meaningful title and consequence. IDs are linked automatically. Refs target HTMLHeadingElement and HTMLParagraphElement by default.'],
  ['AlertDialogHeader / AlertDialogFooter', 'ref, className, style, native attributes', 'HTMLDivElement', 'Layout-only divs; no asChild or independent semantics. Footer stacks below 480px.'],
  ['AlertDialogAction / AlertDialogCancel', 'asChild, ref, disabled, onClick, native button props', 'boolean / false; HTMLButtonElement', 'Styled native buttons with type=button by default. Both close. Only Action should perform the destructive operation. Cancel receives initial focus.'],
  ['AlertDialogAction', 'onClick(event)', 'React.MouseEventHandler<HTMLButtonElement>', 'Call event.preventDefault() synchronously to keep open, including async work. Disabled blocks activation. Promises are not awaited automatically.'],
] as const;

export function AlertDialogShowcase() {
  return <DocumentationPage id="alert-dialog" sections={sections}>
    <header id="alert-dialog-introduction" tabIndex={-1} className="space-y-4">
      <p className="text-xs uppercase tracking-widest">Components / Alert Dialog</p>
      <h1 id="alert-dialog-title" className="text-5xl font-bold tracking-tight"><a href="#alert-dialog-introduction">Alert Dialog</a></h1>
      <p className="leading-relaxed">An explicit decision before a destructive action. Explain what will be lost, focus the safe Cancel action, and require a deliberate confirmation. Unlike <Link href="/dialog/" className="underline">Dialog</Link>, clicking outside does not dismiss it.</p>
      <nav aria-label="Alert Dialog resources" className={styles.resources}>
        <a href={`${revision}/README.md#storybook-reference`}>Storybook setup</a>
        <a href={`${source}/alert-dialog.tsx`}>Component source</a>
        <a href={`${source}/alert-dialog.module.css`}>Style source</a>
        <a href="https://ui.shadcn.com/docs/components/alert-dialog">shadcn reference</a>
        <a href="https://www.radix-ui.com/primitives/docs/components/alert-dialog">Radix reference</a>
      </nav>
      <p className="text-xs leading-relaxed">Storybook runs locally or as a separately hosted build; no hosted Storybook is configured. Source and setup links match the install revision.</p>
    </header>
    <AlertDialogPlayground />
    <section id="alert-dialog-installation" tabIndex={-1} aria-label="Installation" className="space-y-4">
      <ShowcaseInstall item="alert-dialog" heading={<a href="#alert-dialog-installation">Installation</a>} />
      <p>Run in a project configured for shadcn. Installs <code>@/components/ui/yads-alert-dialog</code>, its CSS module, <code>@radix-ui/react-alert-dialog@1.2.1</code> and JetBrains Mono 5.3.0. No Tailwind, reset, global theme provider, Dialog or other YADS primitive is needed. Adjust the alias for your project.</p>
      <p>Examples compose the separately installed <Link className="underline" href="/button/#button-installation">Button registry item</Link> for triggers. Copy sample includes a complete client module and any recipe CSS even while collapsed, with no Tailwind layout requirement. Input is used only for documentation controls and is not part of the install.</p>
    </section>
    <AlertDialogExamples />
    <section id="alert-dialog-accessibility" tabIndex={-1} aria-labelledby="alert-dialog-accessibility-title" className={`${styles.reference} space-y-4`}>
      <h2 id="alert-dialog-accessibility-title" className="text-xl font-semibold"><a href="#alert-dialog-accessibility">Accessibility</a></h2>
      <ul>
        <li>Always include a meaningful Title, concise Description explaining the consequence, and a Cancel button. Radix associates the heading and description with role=alertdialog. Do not use this for passive notifications or ordinary editing workflows.</li>
        <li>Cancel receives initial focus. Tab and Shift+Tab stay inside; background interactions and scrolling are blocked and background content is hidden from assistive technology. Cancel and Escape close without confirming; outside clicks do not close or confirm. Keep a trigger mounted for focus restoration.</li>
        <li>Action closes by default but performs no deletion itself. Own the operation and error state. Never perform destructive work in onOpenChange: cancellation also calls it. Async confirmation must prevent default closing synchronously and close explicitly on success.</li>
        <li>Keep a usable cancellation path, including while awaiting work. Ref and asChild types describe the default native element; when replacing it you own its semantics, ref and keyboard behavior. Do not compose actions with navigation links for a local destructive operation.</li>
        <li>Visible focus uses a 2px ring, actions have a 44px minimum height, and reduced motion removes fades and button transitions. The panel keeps a one-rem viewport gutter, wraps long text and scrolls within the dynamic viewport; actions stack below 480px. There is no swipe dismissal.</li>
      </ul>
    </section>
    <section id="alert-dialog-api" tabIndex={-1} aria-labelledby="alert-dialog-api-title" className={`${styles.reference} space-y-4`}>
      <h2 id="alert-dialog-api-title" className="text-xl font-semibold"><a href="#alert-dialog-api">API reference</a></h2>
      <p>Import all nine exports from <code>@/components/ui/yads-alert-dialog</code>. Root, Trigger, Action, Cancel, Title and Description retain Radix props. Styled elements forward refs, native IDs, ARIA/data attributes, events and styles. <code>AlertDialogContentProps</code> is exported. Content excludes forceMount (also ignored for untyped callers) because it owns its portal lifecycle; asChild is supported with one child and forwards classes/props to it. No Portal, Overlay or generic Close export is provided.</p>
      <div className={styles.tableScroll} role="region" aria-label="Alert Dialog API" tabIndex={0}>
        <table><caption className="sr-only">Alert Dialog props and defaults</caption><thead><tr><th scope="col">Export</th><th scope="col">Props</th><th scope="col">Type / default</th><th scope="col">Behavior</th></tr></thead>
          <tbody>{props.map(([name, prop, type, description]) => <tr key={`${name}-${prop}`}><th scope="row">{name}</th><td><code>{prop}</code></td><td>{type}</td><td>{description}</td></tr>)}</tbody>
        </table>
      </div>
      <p>No backend, validation, pending-state management or undo is built in. Consumer handlers can prevent default autofocus, Escape or closing; those overrides are responsible for preserving an accessible response and sensible focus. Nested confirmations are not demonstrated. General Dialog behavior is unchanged.</p>
    </section>
  </DocumentationPage>;
}
