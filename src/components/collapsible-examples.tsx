'use client';

import { useRef, useState } from 'react';
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from '@/components/ui/collapsible';
import { Button } from '@/components/ui/button';
import { ExampleFrame } from '@/components/docs/example-frame';
import { PlaygroundChoice } from '@/components/docs/playground-choice';

const layout = { width: '100%', maxWidth: '36rem' };
const imports = `'use client';

import { Collapsible, CollapsibleTrigger, CollapsibleContent } from "@/components/ui/yads-collapsible";
`;

export function collapsiblePlaygroundSource(open: boolean, disabled: boolean, retained: boolean) {
  return `${imports}
import { useState } from 'react';
import { Button } from "@/components/ui/yads-button";

export default function RepositoriesExample() {
  const [open, setOpen] = useState(${open});
  return <Collapsible open={open} onOpenChange={setOpen}${disabled ? ' disabled' : ''} style={{ width: '100%', maxWidth: '36rem' }}>
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
      <h3 style={{ margin: 0, fontSize: '1rem' }}>Saved repositories</h3>
      <CollapsibleTrigger asChild><Button type="button" variant="ghost" aria-label="Toggle repositories"><span aria-hidden="true">↕</span> Toggle repositories</Button></CollapsibleTrigger>
    </div>
    <p>workshop/design-system</p>
    <CollapsibleContent${retained ? ' forceMount' : ''}>
      <ul style={{ margin: 0, paddingInlineStart: '1.5rem', overflowWrap: 'anywhere' }}>
        <li><a href="https://github.com/radix-ui/primitives">radix-ui/primitives</a></li>
        <li><a href="https://github.com/shadcn-ui/ui">shadcn-ui/ui</a></li>
      </ul>
    </CollapsibleContent>
    <p role="status">Repositories: {open ? 'expanded' : 'collapsed'}</p>
  </Collapsible>;
}
`;
}

export function RepositoriesExample({ open, onOpenChange, disabled = false, retained = false }: { open: boolean; onOpenChange: (open: boolean) => void; disabled?: boolean; retained?: boolean }) {
  return <Collapsible open={open} onOpenChange={onOpenChange} disabled={disabled} style={layout}>
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem', flexWrap: 'wrap' }}>
      <h3 style={{ margin: 0, fontSize: '1rem' }}>Saved repositories</h3>
      <CollapsibleTrigger asChild><Button type="button" variant="ghost" aria-label="Toggle repositories"><span aria-hidden="true">↕</span> Toggle repositories</Button></CollapsibleTrigger>
    </div>
    <p>workshop/design-system</p>
    <CollapsibleContent forceMount={retained || undefined}>
      <ul style={{ margin: 0, paddingInlineStart: '1.5rem', overflowWrap: 'anywhere' }}>
        <li><a href="https://github.com/radix-ui/primitives">radix-ui/primitives</a></li>
        <li><a href="https://github.com/shadcn-ui/ui">shadcn-ui/ui</a></li>
      </ul>
    </CollapsibleContent>
    <p role="status">Repositories: {open ? 'expanded' : 'collapsed'}</p>
  </Collapsible>;
}

export function CollapsiblePlayground() {
  const [open, setOpen] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const [retained, setRetained] = useState(false);
  return <section id="collapsible-playground" tabIndex={-1} aria-labelledby="collapsible-playground-title" className="space-y-4">
    <h2 id="collapsible-playground-title" className="text-xl font-semibold"><a href="#collapsible-playground">Usage playground</a></h2>
    <p className="text-sm leading-relaxed">Reveal saved repositories with a controlled disclosure and a composed Button. Disable the trigger or retain the closed DOM. Copy sample preserves the current open state and configuration.</p>
    <ExampleFrame source={collapsiblePlaygroundSource(open, disabled, retained)} preview={<RepositoriesExample open={open} onOpenChange={setOpen} disabled={disabled} retained={retained} />} controls={<div className="flex flex-wrap items-end gap-4 text-sm">
      <div>Availability<PlaygroundChoice label="Availability" value={disabled ? 'disabled' : 'enabled'} options={['enabled', 'disabled']} onValueChange={next => setDisabled(next === 'disabled')} /></div>
      <div>Mounting<PlaygroundChoice label="Mounting" value={retained ? 'retained' : 'default'} options={[{ value: 'default', label: 'Unmount closed children' }, { value: 'retained', label: 'Retain closed children' }]} onValueChange={next => setRetained(next === 'retained')} /></div>
      <Button type="button" variant="ghost" onClick={() => { setOpen(false); setDisabled(false); setRetained(false); }}>Reset playground</Button>
    </div>} />
  </section>;
}

export const uncontrolledSource = `${imports}
export default function UncontrolledExample() {
  return <div style={{ maxWidth: '36rem' }}>
    <Collapsible defaultOpen>
      <CollapsibleTrigger>Delivery details</CollapsibleTrigger>
      <CollapsibleContent><p>Orders leave the workshop within three business days.</p><a href="mailto:orders@example.com">Contact the workshop</a></CollapsibleContent>
    </Collapsible>
    <button type="button">Next action</button>
  </div>;
}
`;
export function CollapsibleUncontrolledExample() {
  return <div style={layout}><Collapsible defaultOpen>
    <CollapsibleTrigger>Delivery details</CollapsibleTrigger>
    <CollapsibleContent><p>Orders leave the workshop within three business days.</p><a href="mailto:orders@example.com">Contact the workshop</a></CollapsibleContent>
  </Collapsible><button type="button">Next action</button></div>;
}

export const retentionSource = `${imports}
export default function RetentionExample() {
  return <div style={{ display: 'grid', gap: '1rem', width: '100%', minWidth: 0, maxWidth: '36rem' }}>
    {[false, true].map(retained => <Collapsible key={String(retained)} defaultOpen>
      <CollapsibleTrigger>{retained ? 'Retained draft' : 'Unmounted draft'}</CollapsibleTrigger>
      <CollapsibleContent forceMount={retained || undefined}>
        <label style={{ display: 'grid', gap: '.5rem' }}>Draft ({retained ? 'retained' : 'unmounted'}) <input aria-label={retained ? 'Retained note' : 'Unmounted note'} defaultValue="Assembly notes" style={{ maxWidth: '100%', boxSizing: 'border-box' }} /></label>
      </CollapsibleContent>
    </Collapsible>)}
    <button type="button">After drafts</button>
  </div>;
}
`;
export function CollapsibleRetentionExample() {
  return <div style={{ display: 'grid', gap: '1rem', width: '100%', minWidth: 0, maxWidth: '36rem' }}>
    {[false, true].map(retained => <Collapsible key={String(retained)} defaultOpen>
      <CollapsibleTrigger>{retained ? 'Retained draft' : 'Unmounted draft'}</CollapsibleTrigger>
      <CollapsibleContent forceMount={retained || undefined}>
        <label style={{ display: 'grid', gap: '.5rem' }}>Draft ({retained ? 'retained' : 'unmounted'}) <input aria-label={retained ? 'Retained note' : 'Unmounted note'} defaultValue="Assembly notes" style={{ maxWidth: '100%', boxSizing: 'border-box' }} /></label>
      </CollapsibleContent>
    </Collapsible>)}<button type="button">After drafts</button>
  </div>;
}

const recipe = '.workshopDisclosure.workshopDisclosure { border-inline-start: 3px solid currentColor; padding-inline-start: 1rem; }';
export const focusSource = `${imports}
import { useRef, useState } from 'react';

export default function FocusExample() {
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  return <div style={{ maxWidth: '36rem', display: 'grid', gap: '1rem' }}>
    <style>{${JSON.stringify(recipe)}}</style>
    <button type="button" onClick={() => { setOpen(true); trigger.current?.focus(); }}>Open and focus details</button>
    <Collapsible open={open} onOpenChange={setOpen} className="workshopDisclosure">
      <CollapsibleTrigger ref={trigger}>Assembly details</CollapsibleTrigger>
      <CollapsibleContent><p>Keep every screw loose until the frame is square, then tighten the joints.</p><a href="mailto:orders@example.com">Ask about assembly</a></CollapsibleContent>
    </Collapsible>
  </div>;
}
`;
export function CollapsibleFocusExample() {
  const trigger = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  return <div style={{ ...layout, display: 'grid', gap: '1rem' }}>
    <style>{recipe}</style>
    <button type="button" onClick={() => { setOpen(true); trigger.current?.focus(); }}>Open and focus details</button>
    <Collapsible open={open} onOpenChange={setOpen} className="workshopDisclosure">
      <CollapsibleTrigger ref={trigger}>Assembly details</CollapsibleTrigger>
      <CollapsibleContent><p>Keep every screw loose until the frame is square, then tighten the joints.</p><a href="mailto:orders@example.com">Ask about assembly</a></CollapsibleContent>
    </Collapsible>
  </div>;
}

export function CollapsibleExamples() {
  return <>
    <section id="collapsible-uncontrolled" tabIndex={-1} aria-labelledby="collapsible-uncontrolled-title" className="space-y-4">
      <h2 id="collapsible-uncontrolled-title" className="text-xl font-semibold"><a href="#collapsible-uncontrolled">Uncontrolled disclosure</a></h2>
      <p className="text-sm leading-relaxed">Use defaultOpen for an initially expanded region owned by Radix. Without it the region starts closed. Closing removes its interactive children from the focus order; opening leaves focus on the trigger. This is one disclosure, not an Accordion group with arrow-key navigation.</p>
      <ExampleFrame source={uncontrolledSource} preview={<CollapsibleUncontrolledExample />} />
    </section>
    <section id="collapsible-mounting" tabIndex={-1} aria-labelledby="collapsible-mounting-title" className="space-y-4">
      <h2 id="collapsible-mounting-title" className="text-xl font-semibold"><a href="#collapsible-mounting">Mounting and retained drafts</a></h2>
      <p className="text-sm leading-relaxed">Edit both drafts, close and reopen them. By default, the content wrapper stays in the DOM but its children unmount, resetting local state. forceMount retains the children; scoped CSS still hides closed content from layout, accessibility and keyboard focus. Retained inputs can still participate in FormData and validation: disable them separately when appropriate.</p>
      <ExampleFrame source={retentionSource} preview={<CollapsibleRetentionExample />} />
    </section>
    <section id="collapsible-customization" tabIndex={-1} aria-labelledby="collapsible-customization-title" className="space-y-4">
      <h2 id="collapsible-customization-title" className="text-xl font-semibold"><a href="#collapsible-customization">Customization and explicit focus</a></h2>
      <p className="text-sm leading-relaxed">Classes, styles and native props pass to each part. This complete CSS recipe adds an edge without replacing theme colors or focus styling. An explicit action opens details and focuses the forwarded trigger ref. Opening by itself never moves focus into the content.</p>
      <ExampleFrame source={focusSource} preview={<CollapsibleFocusExample />} />
    </section>
  </>;
}
