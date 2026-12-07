'use client';

import { useRef, useState } from 'react';
import { Toggle } from '@/components/ui/toggle';
import { Button } from '@/components/ui/button';
import { ExampleFrame } from '@/components/docs/example-frame';
import { PlaygroundChoice } from '@/components/docs/playground-choice';

const imports = `'use client';

import { Toggle } from "@/components/ui/yads-toggle";
`;
export function togglePlaygroundSource(pressed: boolean, disabled: boolean, icon: boolean) {
  return `${imports}
import { useState } from 'react';

export default function FormattingExample() {
  const [pressed, setPressed] = useState(${pressed});
  return <div style={{ display: 'grid', gap: '1rem', justifyItems: 'start', maxWidth: '36rem' }}>
    <Toggle pressed={pressed} onPressedChange={setPressed}${disabled ? ' disabled' : ''}${icon ? ' aria-label="Italic"' : ''}>${icon ? '<span aria-hidden="true">I</span>' : 'Italic'}</Toggle>
    <p style={{ margin: 0, fontStyle: pressed ? 'italic' : 'normal', overflowWrap: 'anywhere' }}>A note from the workshop.</p>
    <p role="status" style={{ margin: 0 }}>Italic: {pressed ? 'on' : 'off'}</p>
  </div>;
}
`;
}
function FormattingExample({ pressed, onPressedChange, disabled = false, icon = false }: { pressed: boolean; onPressedChange: (pressed: boolean) => void; disabled?: boolean; icon?: boolean }) {
  return <div style={{ display: 'grid', gap: '1rem', justifyItems: 'start', maxWidth: '36rem' }}>
    <Toggle pressed={pressed} onPressedChange={onPressedChange} disabled={disabled} aria-label={icon ? 'Italic' : undefined}>{icon ? <span aria-hidden="true">I</span> : 'Italic'}</Toggle>
    <p style={{ margin: 0, fontStyle: pressed ? 'italic' : 'normal', overflowWrap: 'anywhere' }}>A note from the workshop.</p>
    <p role="status" style={{ margin: 0 }}>Italic: {pressed ? 'on' : 'off'}</p>
  </div>;
}
export function TogglePlayground() {
  const [pressed, setPressed] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const [icon, setIcon] = useState(false);
  return <section id="toggle-playground" tabIndex={-1} aria-labelledby="toggle-playground-title" className="space-y-4">
    <h2 id="toggle-playground-title" className="text-xl font-semibold"><a href="#toggle-playground">Usage playground</a></h2>
    <p className="text-sm leading-relaxed">Apply italic formatting to a preview. Change availability or try an icon-only control; its accessible name remains Italic in both states. Copy sample preserves the current configuration and pressed state.</p>
    <ExampleFrame source={togglePlaygroundSource(pressed, disabled, icon)} preview={<FormattingExample pressed={pressed} onPressedChange={setPressed} disabled={disabled} icon={icon} />} controls={<div className="flex flex-wrap items-end gap-4 text-sm">
      <div>Availability<PlaygroundChoice label="Availability" value={disabled ? 'disabled' : 'enabled'} options={['enabled', 'disabled']} onValueChange={next => setDisabled(next === 'disabled')} /></div>
      <div>Label<PlaygroundChoice label="Label" value={icon ? 'icon' : 'text'} options={['text', 'icon']} onValueChange={next => setIcon(next === 'icon')} /></div>
      <Button type="button" variant="ghost" onClick={() => { setPressed(false); setDisabled(false); setIcon(false); }}>Reset playground</Button>
    </div>} />
  </section>;
}
export const uncontrolledSource = `${imports}
export default function UncontrolledExample() {
  return <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', maxWidth: '36rem' }}>
    <Toggle defaultPressed>Bold</Toggle>
    <Toggle disabled aria-describedby="underline-unavailable">Underline</Toggle>
    <p id="underline-unavailable" style={{ margin: 0 }}>Underline is unavailable for this preview.</p>
    <Toggle>Keep annotations visible while reviewing long workshop assembly instructions</Toggle>
  </div>;
}
`;
export function ToggleUncontrolledExample() {
  return <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', maxWidth: '36rem' }}>
    <Toggle defaultPressed>Bold</Toggle>
    <Toggle disabled aria-describedby="toggle-underline-unavailable">Underline</Toggle>
    <p id="toggle-underline-unavailable" style={{ margin: 0 }}>Underline is unavailable for this preview.</p>
    <Toggle>Keep annotations visible while reviewing long workshop assembly instructions</Toggle>
  </div>;
}
const recipe = '.workshopToggle.workshopToggle { border-inline-start-width: 4px; font-weight: 700; }';
export const customizationSource = `${imports}
import { useRef, useState } from 'react';

export default function CustomizationExample() {
  const ref = useRef<HTMLButtonElement>(null);
  const [clicks, setClicks] = useState(0);
  return <div style={{ display: 'grid', gap: '1rem', justifyItems: 'start', maxWidth: '36rem' }}>
    <style>{${JSON.stringify(recipe)}}</style>
    <button type="button" style={{ minHeight: '2.75rem' }} onClick={() => ref.current?.focus()}>Focus annotations</button>
    <Toggle asChild ref={ref} className="workshopToggle" title="Review annotations" onClick={() => setClicks(value => value + 1)}>
      <button type="button">Annotations</button>
    </Toggle>
    <p role="status" style={{ margin: 0 }}>Activations: {clicks}</p>
  </div>;
}
`;
export function ToggleCustomizationExample() {
  const ref = useRef<HTMLButtonElement>(null);
  const [clicks, setClicks] = useState(0);
  return <div style={{ display: 'grid', gap: '1rem', justifyItems: 'start', maxWidth: '36rem' }}>
    <style>{recipe}</style>
    <button type="button" style={{ minHeight: '2.75rem' }} onClick={() => ref.current?.focus()}>Focus annotations</button>
    <Toggle asChild ref={ref} className="workshopToggle" title="Review annotations" onClick={() => setClicks(value => value + 1)}><button type="button">Annotations</button></Toggle>
    <p role="status" style={{ margin: 0 }}>Activations: {clicks}</p>
  </div>;
}
export function ToggleExamples() {
  return <>
    <section id="toggle-uncontrolled" tabIndex={-1} aria-labelledby="toggle-uncontrolled-title" className="space-y-4">
      <h2 id="toggle-uncontrolled-title" className="text-xl font-semibold"><a href="#toggle-uncontrolled">Uncontrolled and disabled actions</a></h2>
      <p className="text-sm leading-relaxed">defaultPressed initializes local state; omitting it starts unpressed. Disabled actions retain their pressed state but cannot be activated or reached by Tab. Explain unavailable actions nearby. Long labels wrap without changing the button semantics.</p>
      <ExampleFrame source={uncontrolledSource} preview={<ToggleUncontrolledExample />} />
    </section>
    <section id="toggle-customization" tabIndex={-1} aria-labelledby="toggle-customization-title" className="space-y-4">
      <h2 id="toggle-customization-title" className="text-xl font-semibold"><a href="#toggle-customization">Customization and composition</a></h2>
      <p className="text-sm leading-relaxed">Add classes or inline styles without replacing the scoped class. This complete CSS recipe keeps the theme and focus ring. asChild composes one native button, forwarding the ref, title and click handler. Keep <code>type=&quot;button&quot;</code> explicit on composed children, and do not nest interactive elements.</p>
      <ExampleFrame source={customizationSource} preview={<ToggleCustomizationExample />} />
    </section>
  </>;
}
