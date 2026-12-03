import styles from './documentation-page.module.css';

const props = [
  ['Popover', 'open / defaultOpen', 'boolean', 'false (uncontrolled)', 'Controlled state or initial uncontrolled state. Do not combine or switch modes. Root renders no DOM.'],
  ['Popover', 'onOpenChange', '(open: boolean) => void', 'Not set', 'Opening and dismissal request. Update controlled open in response.'],
  ['Popover', 'modal', 'boolean', 'false', 'true traps focus, hides outside content from assistive technology and disables outside pointer interaction while open. It does not add a backdrop.'],
  ['PopoverTrigger', 'asChild', 'boolean', 'false', 'Use a single child that spreads props and forwards its ref, such as YADS Button. Never nest buttons.'],
  ['PopoverTrigger', 'ref / native props', 'Ref<HTMLButtonElement> / native attributes', 'Not set', 'Actual trigger ref, native events, disabled, aria-* and data-* pass through. Set type="button" inside forms.'],
  ['PopoverContent', 'side / align', 'top | right | bottom | left / start | center | end', 'bottom / center', 'Preferred placement; collisions may flip or shift it.'],
  ['PopoverContent', 'sideOffset / alignOffset', 'number (px)', '4 / 0', 'Gap from trigger and alignment adjustment.'],
  ['PopoverContent', 'avoidCollisions / collisionPadding', 'boolean / number | partial side map', 'true / 8', 'Keep collision handling enabled for narrow screens.'],
  ['PopoverContent', 'collisionBoundary / sticky / hideWhenDetached', 'Element | null | array / partial | always / boolean', '[] / partial / false', 'Radix positioning boundary, sticky behavior and detached-trigger visibility.'],
  ['PopoverContent', 'onOpenAutoFocus / onCloseAutoFocus', 'Radix focus event handlers', 'Radix autofocus / return', 'preventDefault overrides focus management; restore an appropriate focus target yourself.'],
  ['PopoverContent', 'onEscapeKeyDown / onPointerDownOutside / onFocusOutside / onInteractOutside', 'Radix event handlers', 'Not set', 'Dismissal/focus hooks. preventDefault cancels that default behavior. Do not trap users in an editor.'],
  ['PopoverContent', 'aria-label / aria-labelledby / aria-describedby', 'string', 'Not set', 'Author a meaningful dialog name and optional description; IDs and headings are not generated.'],
  ['PopoverContent', 'asChild / forceMount', 'boolean / true', 'false / not set', 'asChild uses one element that spreads props and forwards ref. forceMount retains closed content; hide it accessibly and manage modal effects carefully.'],
  ['PopoverContent', 'className / style / ref', 'string / CSSProperties / Ref<HTMLDivElement>', 'Not set', 'Forwarded to the body-portaled surface with scoped styles retained.'],
] as const;

export function PopoverReference() {
  return <>
    <section id="popover-accessibility" tabIndex={-1} aria-labelledby="popover-accessibility-title" className={`${styles.reference} space-y-4`}>
      <h2 id="popover-accessibility-title" className="text-xl font-semibold"><a href="#popover-accessibility">Accessibility</a></h2>
      <ul>
        <li><strong>Name the trigger and panel.</strong> Use visible trigger text. Radix connects aria-expanded, aria-controls and aria-haspopup=&quot;dialog&quot;. Content has role=&quot;dialog&quot;; supply aria-label or aria-labelledby and connect a useful description with aria-describedby. Popover does not generate a title or label inputs for you.</li>
        <li><strong>Follow focus.</strong> Enter or Space opens from the trigger; focus moves to the first eligible focusable content element (Radix skips links during initial autofocus, falling back to the surface). Escape closes and returns focus to the trigger. Tab and Shift+Tab loop within the panel in both modes. Nonmodal permits outside focus or pointer interaction, which dismisses without pulling focus back; it is not a focus trap. Modal traps Tab and Shift+Tab inside until dismissed.</li>
        <li><strong>Keep dismissal available.</strong> Accept onOpenChange requests in controlled mode. For longer editing tasks provide a visible Done or Cancel button. Outside presses dismiss; in modal mode outside pointer interaction is blocked, not passed through. There is no automatic save, rollback or submit behavior.</li>
        <li><strong>Choose the right pattern.</strong> Unlike Tooltip, Popover may contain labeled fields, links and buttons. Use Dialog for larger tasks; do not turn this into a combobox, menu, date picker or confirmation dialog without the appropriate separate semantics and keyboard model.</li>
        <li><strong>Keep content usable.</strong> Width is capped to viewport and available space; tall content scrolls. Leave collision handling enabled. A disabled trigger cannot be focused or activated: explain unavailable actions in persistent text. Touch activation works, unlike hover-only descriptions.</li>
      </ul>
      <p>Content follows the trigger’s nearest explicit <code>data-theme=&quot;light|dark&quot;</code>, <code>.light</code> or <code>.dark</code> ancestor, including live attribute changes and light islands. data-theme takes precedence on the same node. Standalone defaults to light; there is no global provider. The body-portaled surface carries the resolved theme for composed controls. Input, Field and Button use native CSS theme scopes so nested explicit themes remain local. Reduced motion disables the brief fade.</p>
    </section>
    <section id="popover-api" tabIndex={-1} aria-labelledby="popover-api-title" className={`${styles.reference} space-y-4`}>
      <h2 id="popover-api-title" className="text-xl font-semibold"><a href="#popover-api">API reference</a></h2>
      <p>Import <code>{'{ Popover, PopoverTrigger, PopoverContent, type PopoverProps }'}</code> from <code>@/components/ui/yads-popover</code>. Props follow Radix Popover 1.3.1. Trigger and Content forward refs and support asChild. Content always uses a body portal; there are no separate Anchor, Close, Portal, Title or Description exports. Positioning is relative to the trigger; controlled state can close programmatically.</p>
      <p className="text-xs">On narrow screens, focus the table and scroll horizontally to read all columns.</p>
      <div className={styles.tableScroll} role="region" aria-label="Popover props" tabIndex={0}>
        <table><caption className="sr-only">Popover parts, props, types, defaults and behavior</caption>
          <thead><tr><th scope="col">Part</th><th scope="col">Prop</th><th scope="col">Type</th><th scope="col">Default</th><th scope="col">Description</th></tr></thead>
          <tbody>{props.map(([part, name, type, defaultValue, description]) => <tr key={`${part}-${name}`}><th scope="row">{part}</th><td><code>{name}</code></td><td><code>{type}</code></td><td><code>{defaultValue}</code></td><td>{description}</td></tr>)}</tbody>
        </table>
      </div>
      <h3 className="text-base font-semibold">Styling and composition</h3>
      <p>Trigger and Content expose <code>data-state=&quot;open|closed&quot;</code>. Content exposes resolved <code>data-side</code> and <code>data-align</code> plus <code>--radix-popover-content-transform-origin</code>, <code>--radix-popover-trigger-width</code>, <code>--radix-popover-content-available-width</code> and <code>--radix-popover-content-available-height</code>. CSS variables belong to Radix; no consumer Tailwind, reset, site variables or theme install is required. Custom portal containers and separate anchors are not supported by this wrapper.</p>
      <h3 className="text-base font-semibold">Playground defaults and limits</h3>
      <p>Reset restores nonmodal bottom placement and initial width/height values, closing the panel. Side and mode are documentation controls, not extra props. Edits are local and uncontrolled in the dimensions example; remounting the content restores its initial values. The controlled example retains edits in React state even on Cancel. Copy sample includes a complete client module with layout CSS. Install Button, Input and Field separately for the composed examples; Popover itself has no dependency on them.</p>
    </section>
  </>;
}
