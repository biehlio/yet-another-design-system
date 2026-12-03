import styles from './documentation-page.module.css';

const props = [
  ['Tooltip', 'open / defaultOpen', 'boolean', 'false (uncontrolled)', 'Controlled state or initial uncontrolled state; do not combine or switch modes.'],
  ['Tooltip', 'onOpenChange', '(open: boolean) => void', 'Not set', 'Opening/dismissal request. Update controlled open in response.'],
  ['Tooltip', 'delayDuration', 'number (ms)', 'Provider value (700)', 'Pointer hover delay. Keyboard focus opens immediately.'],
  ['Tooltip / TooltipProvider', 'disableHoverableContent', 'boolean', 'false', 'true closes when leaving the trigger; keep false so users can move onto content to read.'],
  ['TooltipProvider', 'delayDuration / skipDelayDuration', 'number (ms)', '700 / 300', 'Optional local shared hover timing; each Tooltip otherwise owns a provider. Not a theme provider.'],
  ['TooltipTrigger', 'asChild', 'boolean', 'false', 'Render the single child rather than a button. Child must spread props and forward its ref; works with YADS Button. Never nest buttons.'],
  ['TooltipTrigger', 'ref / native props', 'Ref<HTMLButtonElement> / native attributes', 'Not set', 'Ref reaches the actual trigger (the child element with asChild). Native events, type, disabled, aria-* and data-* pass through. Set type="button" in forms.'],
  ['TooltipContent', 'side / align', 'top | right | bottom | left / start | center | end', 'top / center', 'Preferred placement; collision handling can flip or shift it.'],
  ['TooltipContent', 'sideOffset / alignOffset', 'number (px)', '6 / 0', 'Gap from trigger and alignment adjustment.'],
  ['TooltipContent', 'avoidCollisions / collisionPadding', 'boolean / number | partial side map', 'true / 8', 'Keep within boundary with an inset; leave enabled on narrow screens.'],
  ['TooltipContent', 'collisionBoundary / sticky / hideWhenDetached', 'Element | null | array / partial | always / boolean', '[] / partial / false', 'Radix positioning boundary, sticky behavior and detached-trigger visibility.'],
  ['TooltipContent', 'asChild / forceMount', 'boolean / true', 'false / not set', 'asChild uses one noninteractive element. forceMount retains closed content for custom animation; consumer must hide closed content correctly.'],
  ['TooltipContent', 'aria-label', 'string', 'Content text', 'Optional alternative description text; does not name the trigger. Prefer plain meaningful content.'],
  ['TooltipContent', 'onEscapeKeyDown / onPointerDownOutside', 'Radix event handlers', 'Not set', 'Dismissal events; preventDefault cancels dismissal. Avoid trapping descriptions open.'],
  ['TooltipContent', 'className / style / ref', 'string / CSSProperties / Ref<HTMLDivElement>', 'Not set', 'Forwarded to the body-portaled surface; scoped class is retained.'],
] as const;

export function TooltipReference() {
  return <>
    <section id="tooltip-accessibility" tabIndex={-1} aria-labelledby="tooltip-accessibility-title" className={`${styles.reference} space-y-4`}>
      <h2 id="tooltip-accessibility-title" className="text-xl font-semibold"><a href="#tooltip-accessibility">Accessibility</a></h2>
      <ul>
        <li><strong>Supplement, never replace.</strong> Give the trigger its own accessible name through visible text or an aria-label for an icon-only control. While open, Radix connects a role=&quot;tooltip&quot; description via aria-describedby. Never put essential instructions, validation errors or the only explanation of an action here; keep those visible nearby.</li>
        <li><strong>No interactive content.</strong> Use short text only, not links, inputs or buttons. Tooltip does not move focus. Use a Dialog or another appropriate interactive pattern for actions and longer tasks.</li>
        <li><strong>Keep keyboard and pointer access.</strong> Tab opens immediately; blur, Escape, trigger click, outside pointer press, ancestor scroll and pointer departure dismiss. Pointer users can move across the gap onto content and keep reading. Do not disable hoverable content without an accessible alternative. Keyboard focus remains visible in both themes.</li>
        <li><strong>Touch is not hover.</strong> Radix ignores touch hover; do not rely on a tap or long press to expose a description. Keep necessary information visible for touch users.</li>
        <li><strong>Disabled triggers are unavailable.</strong> A native disabled button cannot receive keyboard focus and hover behavior varies by browser. Do not depend on a disabled-trigger tooltip or add a focusable wrapper just to explain it. Explain the unavailable action in persistent nearby text instead.</li>
      </ul>
      <p>Content portals to the body and follows the trigger’s nearest <code>data-theme=&quot;light|dark&quot;</code>, <code>.light</code> or <code>.dark</code> ancestor, including live attribute changes and light islands. Standalone defaults to light; no global theme provider is required. Reduced-motion preference disables the brief fade.</p>
    </section>
    <section id="tooltip-api" tabIndex={-1} aria-labelledby="tooltip-api-title" className={`${styles.reference} space-y-4`}>
      <h2 id="tooltip-api-title" className="text-xl font-semibold"><a href="#tooltip-api">API reference</a></h2>
      <p>Import <code>{'{ Tooltip, TooltipTrigger, TooltipContent, TooltipProvider, type TooltipProps, type TooltipProviderProps }'}</code> from <code>@/components/ui/yads-tooltip</code>. Root and Provider render no DOM. Props follow Radix Tooltip 1.4.1; Trigger and Content forward refs and support asChild. Content always uses a body portal; no separate Portal export or application-wide provider is needed.</p>
      <p className="text-xs">On narrow screens, focus the table and scroll horizontally to read all columns.</p>
      <div className={styles.tableScroll} role="region" aria-label="Tooltip props" tabIndex={0}>
        <table><caption className="sr-only">Tooltip parts, props, types, defaults and behavior</caption>
          <thead><tr><th scope="col">Part</th><th scope="col">Prop</th><th scope="col">Type</th><th scope="col">Default</th><th scope="col">Description</th></tr></thead>
          <tbody>{props.map(([part, name, type, defaultValue, description]) => <tr key={`${part}-${name}`}><th scope="row">{part}</th><td><code>{name}</code></td><td><code>{type}</code></td><td><code>{defaultValue}</code></td><td>{description}</td></tr>)}</tbody>
        </table>
      </div>
      <h3 className="text-base font-semibold">Styling and composition</h3>
      <p>Trigger and Content expose <code>data-state</code> (closed, delayed-open or instant-open). Content exposes resolved <code>data-side</code> and <code>data-align</code>, plus Radix CSS variables <code>--radix-tooltip-content-transform-origin</code>, <code>--radix-tooltip-trigger-width</code>, <code>--radix-tooltip-content-available-width</code> and <code>--radix-tooltip-content-available-height</code>. The scoped surface wraps long text and caps width to the viewport. Content asChild requires a single noninteractive element that forwards props and ref. Do not force-mount content as a substitute for a persistent description.</p>
      <h3 className="text-base font-semibold">Playground defaults</h3>
      <p>Reset restores preferred top placement and a 700 ms hover delay. The side and delay controls are documentation controls, not additional component props. Examples describe actions but do not perform them. Install Button separately when copying these examples; Tooltip itself has no Button dependency.</p>
    </section>
  </>;
}
