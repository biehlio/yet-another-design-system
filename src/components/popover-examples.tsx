'use client';

import { useId, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Field, FieldLabel, FieldDescription } from '@/components/ui/field';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ExampleFrame } from '@/components/docs/example-frame';
import { PlaygroundChoice } from '@/components/docs/playground-choice';

type Side = 'top' | 'right' | 'bottom' | 'left';
const imports = `'use client';

import { useId, useState } from 'react';
import { Button } from "@/components/ui/yads-button";
import { Input } from "@/components/ui/yads-input";
import { Field, FieldLabel, FieldDescription } from "@/components/ui/yads-field";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/yads-popover";`;
const fields = `<div style={{ display: 'grid', gap: '1rem' }}>
          <h3 id={id + '-title'} style={{ margin: 0 }}>Dimensions</h3>
          <p id={id + '-description'} style={{ margin: 0 }}>Edit local layout values. No changes are sent.</p>
          <Field><FieldLabel htmlFor={id + '-width'}>Width</FieldLabel><Input id={id + '-width'} name="width" defaultValue="100%" /></Field>
          <Field><FieldLabel htmlFor={id + '-height'}>Height</FieldLabel><Input id={id + '-height'} name="height" defaultValue="24rem" /></Field>
        </div>`;

export function popoverPlaygroundSource(side: Side, modal: boolean) {
  return `${imports}

export default function DimensionsExample() {
  const id = useId();
  return (
    <Popover modal={${modal}}>
      <PopoverTrigger asChild><Button type="button" variant="outline">Edit dimensions</Button></PopoverTrigger>
      <PopoverContent side=${JSON.stringify(side)} aria-labelledby={id + '-title'} aria-describedby={id + '-description'}>
        ${fields}
      </PopoverContent>
    </Popover>
  );
}
`;
}

export function DimensionsPopover({ side = 'bottom', modal = false, defaultOpen = false }: { side?: Side; modal?: boolean; defaultOpen?: boolean }) {
  const id = useId();
  return <Popover modal={modal} defaultOpen={defaultOpen}>
    <PopoverTrigger asChild><Button type="button" variant="outline">Edit dimensions</Button></PopoverTrigger>
    <PopoverContent side={side} aria-labelledby={id + '-title'} aria-describedby={id + '-description'}>
      <div style={{ display: 'grid', gap: '1rem' }}>
        <h3 id={id + '-title'} style={{ margin: 0 }}>Dimensions</h3>
        <p id={id + '-description'} style={{ margin: 0 }}>Edit local layout values. No changes are sent.</p>
        <Field><FieldLabel htmlFor={id + '-width'}>Width</FieldLabel><Input id={id + '-width'} name="width" defaultValue="100%" /></Field>
        <Field><FieldLabel htmlFor={id + '-height'}>Height</FieldLabel><Input id={id + '-height'} name="height" defaultValue="24rem" /></Field>
      </div>
    </PopoverContent>
  </Popover>;
}

export function PopoverPlayground() {
  const [side, setSide] = useState<Side>('bottom');
  const [mode, setMode] = useState('nonmodal');
  const [key, setKey] = useState(0);
  return <section id="popover-playground" tabIndex={-1} aria-labelledby="popover-playground-title" className="space-y-4">
    <h2 id="popover-playground-title" className="text-xl font-semibold"><a href="#popover-playground">Usage playground</a></h2>
    <p className="text-sm leading-relaxed">Activate Edit dimensions with Enter, Space or a pointer. Focus moves to Width; edit either local value, then press Escape to return. Nonmodal allows outside interaction; modal traps focus and makes the rest of the page unavailable while open.</p>
    <ExampleFrame source={popoverPlaygroundSource(side, mode === 'modal')} preview={<DimensionsPopover key={key} side={side} modal={mode === 'modal'} />} controls={<div className="flex flex-wrap items-center gap-4 text-sm">
      <label className="flex items-center gap-2">Side<PlaygroundChoice label="Side" value={side} options={['top', 'right', 'bottom', 'left'].map(value => ({ value: value as Side, label: value }))} onValueChange={setSide} /></label>
      <label className="flex items-center gap-2">Mode<PlaygroundChoice label="Mode" value={mode} options={[{ value: 'nonmodal', label: 'Nonmodal' }, { value: 'modal', label: 'Modal' }]} onValueChange={setMode} /></label>
      <Button type="button" variant="ghost" onClick={() => { setSide('bottom'); setMode('nonmodal'); setKey(value => value + 1); }}>Reset playground</Button>
    </div>} />
  </section>;
}

export const controlledSource = `${imports}

export default function ControlledSettings() {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('Draft');
  return (
    <div style={{ display: 'grid', gap: '1rem', justifyItems: 'start' }}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild><Button type="button" variant="outline">Rename draft</Button></PopoverTrigger>
        <PopoverContent aria-labelledby={id + '-title'} aria-describedby={id + '-help'}>
          <form style={{ display: 'grid', gap: '1rem' }} onSubmit={event => { event.preventDefault(); setOpen(false); }}>
            <h3 id={id + '-title'} style={{ margin: 0 }}>Draft name</h3>
            <Field><FieldLabel htmlFor={id}>Name (required)</FieldLabel><Input id={id} required value={name} onChange={event => setName(event.target.value)} /><FieldDescription id={id + '-help'}>Stored only in this example.</FieldDescription></Field>
            <Button type="submit">Done</Button>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
          </form>
        </PopoverContent>
      </Popover>
      <p role="status">{open ? 'Editing' : 'Closed'}: {name}</p>
    </div>
  );
}
`;

export function ControlledPopoverExample() {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('Draft');
  return <div style={{ display: 'grid', gap: '1rem', justifyItems: 'start' }}>
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild><Button type="button" variant="outline">Rename draft</Button></PopoverTrigger>
      <PopoverContent aria-labelledby={id + '-title'} aria-describedby={id + '-help'}>
        <form style={{ display: 'grid', gap: '1rem' }} onSubmit={event => { event.preventDefault(); setOpen(false); }}>
          <h3 id={id + '-title'} style={{ margin: 0 }}>Draft name</h3>
          <Field><FieldLabel htmlFor={id}>Name (required)</FieldLabel><Input id={id} required value={name} onChange={event => setName(event.target.value)} /><FieldDescription id={id + '-help'}>Stored only in this example.</FieldDescription></Field>
          <Button type="submit">Done</Button>
          <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
        </form>
      </PopoverContent>
    </Popover>
    <p role="status">{open ? 'Editing' : 'Closed'}: {name}</p>
  </div>;
}

export const customizationSource = `'use client';

import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/yads-popover";

export default function CustomPopover() {
  return (
    <>
      <style>{\`.layoutPopover.layoutPopover { border-width: 2px; border-style: dashed; width: 16rem; }\`}</style>
      <Popover>
        <PopoverTrigger type="button">Layout notes</PopoverTrigger>
        <PopoverContent className="layoutPopover" side="right" align="start" aria-label="Layout notes">
          <p style={{ margin: 0 }}>Changes stay on this device. Escape closes this panel.</p>
        </PopoverContent>
      </Popover>
    </>
  );
}
`;

export function PopoverExamples() {
  return <>
    <section id="popover-controlled" tabIndex={-1} aria-labelledby="popover-controlled-title" className="space-y-4">
      <h2 id="popover-controlled-title" className="text-xl font-semibold"><a href="#popover-controlled">Controlled editing</a></h2>
      <p className="text-sm leading-relaxed">Pair open with onOpenChange and accept dismissal requests. Done, Cancel and Escape close this local editor; edits are retained, including on Cancel. Uncontrolled usage omits open; defaultOpen sets only the initial state. No network request or implicit save behavior is supplied.</p>
      <ExampleFrame source={controlledSource} preview={<ControlledPopoverExample />} />
    </section>
    <section id="popover-customization" tabIndex={-1} aria-labelledby="popover-customization-title" className="space-y-4">
      <h2 id="popover-customization-title" className="text-xl font-semibold"><a href="#popover-customization">className customization</a></h2>
      <p className="text-sm leading-relaxed">This complete border recipe preserves scoped colors, visible focus, viewport width and collision handling. Preferred side and alignment can change near an edge. The native trigger works without Button.</p>
      <ExampleFrame source={customizationSource} preview={<>
        <style>{`.layoutPopover.layoutPopover { border-width: 2px; border-style: dashed; width: 16rem; }`}</style>
        <Popover><PopoverTrigger type="button">Layout notes</PopoverTrigger><PopoverContent className="layoutPopover" side="right" align="start" aria-label="Layout notes"><p style={{ margin: 0 }}>Changes stay on this device. Escape closes this panel.</p></PopoverContent></Popover>
      </>} />
    </section>
  </>;
}
