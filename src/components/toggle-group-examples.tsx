'use client';

import { useRef, useState } from 'react';
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group';
import { Button } from '@/components/ui/button';
import { ExampleFrame } from '@/components/docs/example-frame';
import { PlaygroundChoice } from '@/components/docs/playground-choice';

const imports = `'use client';

import { ToggleGroup, ToggleGroupItem } from "@/components/ui/yads-toggle-group";
`;
const layers = ['Notes', 'Guides', 'Warnings'];
export function toggleGroupPlaygroundSource(multiple: boolean, selected: string[], disabled: boolean, vertical: boolean, rtl: boolean) {
  return `${imports}
import { useState } from 'react';

export default function LayersExample() {
  const [value, setValue] = useState${multiple ? '<string[]>' : '<string>'}(${JSON.stringify(multiple ? selected : selected[0] || '')});
  const selected = ${multiple ? 'value' : 'value ? [value] : []'};
  return <div style={{ display: 'grid', gap: '1rem', width: '100%', minWidth: 0, maxWidth: '36rem' }}>
    <ToggleGroup type="${multiple ? 'multiple' : 'single'}" value={value} onValueChange={setValue} aria-label="Preview layers" aria-orientation="${vertical ? 'vertical' : 'horizontal'}" orientation="${vertical ? 'vertical' : 'horizontal'}" dir="${rtl ? 'rtl' : 'ltr'}"${disabled ? ' disabled' : ''}>
      {['Notes', 'Guides', 'Warnings'].map(layer => <ToggleGroupItem key={layer} value={layer}>{layer}</ToggleGroupItem>)}
    </ToggleGroup>
    <p role="status" style={{ margin: 0, overflowWrap: 'anywhere' }}>Visible layers: {selected.join(', ') || 'none'}</p>
    <ul style={{ margin: 0, paddingInlineStart: '1.5rem' }}>{selected.map(layer => <li key={layer}>{layer} layer is visible in the workshop preview.</li>)}</ul>
  </div>;
}
`;
}
export function ToggleGroupPlayground() {
  const [multiple, setMultiple] = useState(false);
  const [single, setSingle] = useState('Notes');
  const [many, setMany] = useState<string[]>(['Notes']);
  const [disabled, setDisabled] = useState(false);
  const [vertical, setVertical] = useState(false);
  const [rtl, setRtl] = useState(false);
  const selected = multiple ? many : single ? [single] : [];
  const selection = multiple ? { type: 'multiple' as const, value: many, onValueChange: setMany } : { type: 'single' as const, value: single, onValueChange: setSingle };
  return <section id="toggle-group-playground" tabIndex={-1} aria-labelledby="toggle-group-playground-title" className="space-y-4">
    <h2 id="toggle-group-playground-title" className="text-xl font-semibold"><a href="#toggle-group-playground">Usage playground</a></h2>
    <p className="text-sm leading-relaxed">Show one preview layer or several together. Activate a selected action again to clear it. Arrow keys move focus, not selection. Copy sample preserves the current mode, values, availability, orientation and direction.</p>
    <ExampleFrame source={toggleGroupPlaygroundSource(multiple, selected, disabled, vertical, rtl)} preview={<div style={{ display: 'grid', gap: '1rem', width: '100%', minWidth: 0, maxWidth: '36rem' }}>
      <ToggleGroup {...selection} aria-label="Preview layers" disabled={disabled} aria-orientation={vertical ? 'vertical' : 'horizontal'} orientation={vertical ? 'vertical' : 'horizontal'} dir={rtl ? 'rtl' : 'ltr'}>
        {layers.map(layer => <ToggleGroupItem key={layer} value={layer}>{layer}</ToggleGroupItem>)}
      </ToggleGroup>
      <p role="status" style={{ margin: 0, overflowWrap: 'anywhere' }}>Visible layers: {selected.join(', ') || 'none'}</p>
      <ul style={{ margin: 0, paddingInlineStart: '1.5rem' }}>{selected.map(layer => <li key={layer}>{layer} layer is visible in the workshop preview.</li>)}</ul>
    </div>} controls={<div className="flex flex-wrap items-end gap-4 text-sm">
      <div>Selection<PlaygroundChoice label="Selection" value={multiple ? 'multiple' : 'single'} options={['single', 'multiple']} onValueChange={value => setMultiple(value === 'multiple')} /></div>
      <div>Availability<PlaygroundChoice label="Availability" value={disabled ? 'disabled' : 'enabled'} options={['enabled', 'disabled']} onValueChange={value => setDisabled(value === 'disabled')} /></div>
      <div>Orientation<PlaygroundChoice label="Orientation" value={vertical ? 'vertical' : 'horizontal'} options={['horizontal', 'vertical']} onValueChange={value => setVertical(value === 'vertical')} /></div>
      <div>Direction<PlaygroundChoice label="Direction" value={rtl ? 'rtl' : 'ltr'} options={['ltr', 'rtl']} onValueChange={value => setRtl(value === 'rtl')} /></div>
      <Button type="button" variant="ghost" onClick={() => { setMultiple(false); setSingle('Notes'); setMany(['Notes']); setDisabled(false); setVertical(false); setRtl(false); }}>Reset playground</Button>
    </div>} />
  </section>;
}
export const uncontrolledSource = `${imports}
export default function UncontrolledExample() {
  return <div style={{ display: 'grid', gap: '1rem', width: '100%', minWidth: 0, maxWidth: '36rem' }}>
    <ToggleGroup type="multiple" defaultValue={['Notes']} aria-label="Review tools">
      <ToggleGroupItem value="Notes">Notes</ToggleGroupItem>
      <ToggleGroupItem value="Guides" disabled aria-describedby="guides-unavailable">Guides</ToggleGroupItem>
      <ToggleGroupItem value="Warnings">Warnings</ToggleGroupItem>
      <ToggleGroupItem value="Instructions">Keep assembly instructions visible while reviewing long workshop annotations</ToggleGroupItem>
    </ToggleGroup>
    <p id="guides-unavailable" style={{ margin: 0 }}>Guides are unavailable for this preview.</p>
    <ToggleGroup type="single" defaultValue="Notes" disabled aria-label="Unavailable tools">
      <ToggleGroupItem value="Notes">Notes</ToggleGroupItem><ToggleGroupItem value="Warnings">Warnings</ToggleGroupItem>
    </ToggleGroup>
  </div>;
}
`;
export function ToggleGroupUncontrolledExample() {
  return <div style={{ display: 'grid', gap: '1rem', width: '100%', minWidth: 0, maxWidth: '36rem' }}>
    <ToggleGroup type="multiple" defaultValue={['Notes']} aria-label="Review tools">
      <ToggleGroupItem value="Notes">Notes</ToggleGroupItem>
      <ToggleGroupItem value="Guides" disabled aria-describedby="toggle-group-guides-unavailable">Guides</ToggleGroupItem>
      <ToggleGroupItem value="Warnings">Warnings</ToggleGroupItem>
      <ToggleGroupItem value="Instructions">Keep assembly instructions visible while reviewing long workshop annotations</ToggleGroupItem>
    </ToggleGroup>
    <p id="toggle-group-guides-unavailable" style={{ margin: 0 }}>Guides are unavailable for this preview.</p>
    <ToggleGroup type="single" defaultValue="Notes" disabled aria-label="Unavailable tools">
      <ToggleGroupItem value="Notes">Notes</ToggleGroupItem><ToggleGroupItem value="Warnings">Warnings</ToggleGroupItem>
    </ToggleGroup>
  </div>;
}
const recipe = '.workshopItem.workshopItem { border-inline-start-width: 4px; font-weight: 700; }';
export const customizationSource = `${imports}
import { useRef, useState } from 'react';

export default function CustomizationExample() {
  const rootRef = useRef<HTMLDivElement>(null);
  const itemRef = useRef<HTMLButtonElement>(null);
  const [clicks, setClicks] = useState(0);
  return <div style={{ display: 'grid', gap: '1rem', width: '100%', minWidth: 0, maxWidth: '36rem' }}>
    <style>{${JSON.stringify(recipe)}}</style>
    <button type="button" style={{ minHeight: '2.75rem' }} onClick={() => itemRef.current?.focus()}>Focus annotations</button>
    <ToggleGroup type="multiple" ref={rootRef} aria-label="Custom review tools" title="Review annotations">
      <ToggleGroupItem value="annotations" asChild ref={itemRef} className="workshopItem" title="Forwarded title" onClick={() => setClicks(value => value + 1)}>
        <button type="button">Annotations</button>
      </ToggleGroupItem>
    </ToggleGroup>
    <p role="status" style={{ margin: 0 }}>Activations: {clicks}</p>
  </div>;
}
`;
export function ToggleGroupCustomizationExample() {
  const rootRef = useRef<HTMLDivElement>(null);
  const itemRef = useRef<HTMLButtonElement>(null);
  const [clicks, setClicks] = useState(0);
  return <div style={{ display: 'grid', gap: '1rem', width: '100%', minWidth: 0, maxWidth: '36rem' }}>
    <style>{recipe}</style>
    <button type="button" style={{ minHeight: '2.75rem' }} onClick={() => itemRef.current?.focus()}>Focus annotations</button>
    <ToggleGroup type="multiple" ref={rootRef} aria-label="Custom review tools" title="Review annotations">
      <ToggleGroupItem value="annotations" asChild ref={itemRef} className="workshopItem" title="Forwarded title" onClick={() => setClicks(value => value + 1)}><button type="button">Annotations</button></ToggleGroupItem>
    </ToggleGroup>
    <p role="status" style={{ margin: 0 }}>Activations: {clicks}</p>
  </div>;
}
export function ToggleGroupExamples() {
  return <>
    <section id="toggle-group-uncontrolled" tabIndex={-1} aria-labelledby="toggle-group-uncontrolled-title" className="space-y-4">
      <h2 id="toggle-group-uncontrolled-title" className="text-xl font-semibold"><a href="#toggle-group-uncontrolled">Uncontrolled and disabled actions</a></h2>
      <p className="text-sm leading-relaxed">defaultValue initializes local state; omit it for an empty group. Root disabled disables every item without clearing selection. Individual disabled items are skipped by roving focus. Explain unavailable actions nearby; long labels wrap.</p>
      <ExampleFrame source={uncontrolledSource} preview={<ToggleGroupUncontrolledExample />} />
    </section>
    <section id="toggle-group-customization" tabIndex={-1} aria-labelledby="toggle-group-customization-title" className="space-y-4">
      <h2 id="toggle-group-customization-title" className="text-xl font-semibold"><a href="#toggle-group-customization">Customization and composition</a></h2>
      <p className="text-sm leading-relaxed">Root forwards a div ref; Item forwards a button ref. Classes merge with scoped styles. This complete recipe keeps the theme and focus ring. asChild composes one native button with forwarded props and events; retain type=&quot;button&quot; and never nest interactive elements.</p>
      <ExampleFrame source={customizationSource} preview={<ToggleGroupCustomizationExample />} />
    </section>
  </>;
}
