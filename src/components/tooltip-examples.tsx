'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { ExampleFrame } from '@/components/docs/example-frame';
import { PlaygroundChoice } from '@/components/docs/playground-choice';

type Side = 'top' | 'right' | 'bottom' | 'left';
const imports = `'use client';

import { Button } from "@/components/ui/yads-button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/yads-tooltip";`;

export function tooltipPlaygroundSource(side: Side, delay: number) {
  return `${imports}

export default function SaveDescription() {
  return (
    <Tooltip delayDuration={${delay}}>
      <TooltipTrigger asChild><Button type="button" variant="outline">Save draft</Button></TooltipTrigger>
      <TooltipContent side=${JSON.stringify(side)}>Keeps a local copy on this device.</TooltipContent>
    </Tooltip>
  );
}
`;
}

export function TooltipPlayground() {
  const [side, setSide] = useState<Side>('top');
  const [delay, setDelay] = useState('700');
  return <section id="tooltip-playground" tabIndex={-1} aria-labelledby="tooltip-playground-title" className="space-y-4">
    <h2 id="tooltip-playground-title" className="text-xl font-semibold"><a href="#tooltip-playground">Usage playground</a></h2>
    <p className="text-sm leading-relaxed">Hover Save draft, or focus it with Tab. Focus opens immediately; the delay applies to pointer hover. This description-only demo does not save data. Move onto the tooltip to keep reading, or press Escape to dismiss.</p>
    <ExampleFrame source={tooltipPlaygroundSource(side, Number(delay))} preview={
      <Tooltip delayDuration={Number(delay)}>
        <TooltipTrigger asChild><Button type="button" variant="outline">Save draft</Button></TooltipTrigger>
        <TooltipContent side={side}>Keeps a local copy on this device.</TooltipContent>
      </Tooltip>
    } controls={<div className="flex flex-wrap items-center gap-4 text-sm">
      <label className="flex items-center gap-2">Side<PlaygroundChoice label="Side" value={side} options={['top', 'right', 'bottom', 'left'].map(value => ({ value: value as Side, label: value }))} onValueChange={setSide} /></label>
      <label className="flex items-center gap-2">Hover delay<PlaygroundChoice label="Hover delay" value={delay} options={[{ value: '0', label: 'Immediate' }, { value: '700', label: '700 ms' }, { value: '1200', label: '1200 ms' }]} onValueChange={setDelay} /></label>
      <Button type="button" variant="ghost" onClick={() => { setSide('top'); setDelay('700'); }}>Reset playground</Button>
    </div>} />
  </section>;
}

export const controlledSource = `${imports}
import { useState } from 'react';

export default function ControlledDescription() {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ display: 'grid', gap: '1rem', justifyItems: 'start' }}>
      <label><input type="checkbox" checked={open} onChange={event => setOpen(event.target.checked)} /> Show description</label>
      <Tooltip open={open} onOpenChange={setOpen}>
        <TooltipTrigger asChild><Button type="button" variant="outline">Export report</Button></TooltipTrigger>
        <TooltipContent side="bottom">Downloads the current view as CSV.</TooltipContent>
      </Tooltip>
      <p role="status">Description {open ? 'open' : 'closed'}</p>
    </div>
  );
}
`;

export function ControlledTooltipExample() {
  const [open, setOpen] = useState(false);
  return <div style={{ display: 'grid', gap: '1rem', justifyItems: 'start' }}>
    <label><input type="checkbox" checked={open} onChange={event => setOpen(event.target.checked)} /> Show description</label>
    <Tooltip open={open} onOpenChange={setOpen}>
      <TooltipTrigger asChild><Button type="button" variant="outline">Export report</Button></TooltipTrigger>
      <TooltipContent side="bottom">Downloads the current view as CSV.</TooltipContent>
    </Tooltip>
    <p role="status">Description {open ? 'open' : 'closed'}</p>
  </div>;
}

export const providerSource = `'use client';

import { Button } from "@/components/ui/yads-button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/yads-tooltip";

export default function RelatedDescriptions() {
  return (
    <TooltipProvider delayDuration={700} skipDelayDuration={300}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
        <Tooltip>
          <TooltipTrigger asChild><Button type="button" variant="outline">Archive</Button></TooltipTrigger>
          <TooltipContent>Moves the report out of your active list.</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild><Button type="button" variant="outline">Duplicate</Button></TooltipTrigger>
          <TooltipContent>Creates an editable copy of this report.</TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  );
}
`;

export function ProviderTooltipExample() {
  return <TooltipProvider delayDuration={700} skipDelayDuration={300}>
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
      <Tooltip><TooltipTrigger asChild><Button type="button" variant="outline">Archive</Button></TooltipTrigger><TooltipContent>Moves the report out of your active list.</TooltipContent></Tooltip>
      <Tooltip><TooltipTrigger asChild><Button type="button" variant="outline">Duplicate</Button></TooltipTrigger><TooltipContent>Creates an editable copy of this report.</TooltipContent></Tooltip>
    </div>
  </TooltipProvider>;
}

export const customizationSource = `${imports}

export default function CustomDescription() {
  return (
    <>
      <style>{\`.reportTip.reportTip { border-width: 2px; border-style: dashed; max-width: min(16rem, calc(100vw - 1rem), var(--radix-tooltip-content-available-width, 16rem)); }\`}</style>
      <Tooltip>
        <TooltipTrigger asChild><Button type="button" variant="outline">Report history</Button></TooltipTrigger>
        <TooltipContent className="reportTip" side="right" align="start">Lists earlier saved versions of this report.</TooltipContent>
      </Tooltip>
    </>
  );
}
`;

export function TooltipExamples() {
  return <>
    <section id="tooltip-controlled" tabIndex={-1} aria-labelledby="tooltip-controlled-title" className="space-y-4">
      <h2 id="tooltip-controlled-title" className="text-xl font-semibold"><a href="#tooltip-controlled">Controlled description</a></h2>
      <p className="text-sm leading-relaxed">Use open and onOpenChange together. Accept dismissal requests so Escape, blur and pointer departure can close the description. For uncontrolled usage, omit open; defaultOpen only sets the initial state.</p>
      <ExampleFrame source={controlledSource} preview={<ControlledTooltipExample />} />
    </section>
    <section id="tooltip-provider" tabIndex={-1} aria-labelledby="tooltip-provider-title" className="space-y-4">
      <h2 id="tooltip-provider-title" className="text-xl font-semibold"><a href="#tooltip-provider">Related triggers and timing</a></h2>
      <p className="text-sm leading-relaxed">Every Tooltip works without setup. An optional local TooltipProvider shares timing between related triggers: after one opens, nearby descriptions open immediately during skipDelayDuration. A Tooltip delayDuration overrides the provider. Keep hoverable content enabled for pointer transit.</p>
      <ExampleFrame source={providerSource} preview={<ProviderTooltipExample />} />
    </section>
    <section id="tooltip-customization" tabIndex={-1} aria-labelledby="tooltip-customization-title" className="space-y-4">
      <h2 id="tooltip-customization-title" className="text-xl font-semibold"><a href="#tooltip-customization">className customization</a></h2>
      <p className="text-sm leading-relaxed">Content accepts className and style on the portaled surface. This complete border recipe preserves theme colors, wrapping and collision handling. Preferred side and alignment may change near a viewport edge.</p>
      <ExampleFrame source={customizationSource} preview={<>
        <style>{`.reportTip.reportTip { border-width: 2px; border-style: dashed; max-width: min(16rem, calc(100vw - 1rem), var(--radix-tooltip-content-available-width, 16rem)); }`}</style>
        <Tooltip><TooltipTrigger asChild><Button type="button" variant="outline">Report history</Button></TooltipTrigger><TooltipContent className="reportTip" side="right" align="start">Lists earlier saved versions of this report.</TooltipContent></Tooltip>
      </>} />
    </section>
  </>;
}
