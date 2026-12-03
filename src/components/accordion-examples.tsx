'use client';

import { useRef, useState } from 'react';
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { ExampleFrame } from '@/components/docs/example-frame';
import { PlaygroundChoice } from '@/components/docs/playground-choice';

const questions = [
  { value: 'product', title: 'What is included?', body: 'Each kit includes the frame, mounting hardware and a printed assembly guide.' },
  { value: 'shipping', title: 'When will my order ship?', body: 'Orders leave the workshop within three business days. Tracking arrives by email.' },
  { value: 'returns', title: 'Can I return my order?', body: 'Return unused kits within 30 days. Contact the workshop before sending your package.' },
];
const layout = { width: '100%', maxWidth: '36rem' };
const actionStyle = { minHeight: '2.75rem', padding: '.625rem .75rem', border: '1px solid currentColor', font: 'inherit', background: 'transparent', color: 'inherit', cursor: 'pointer' };
type Mode = 'single' | 'multiple';
type Availability = 'enabled' | 'disabled-item' | 'disabled-all';
const imports = `'use client';

import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/yads-accordion";
`;
const dataSource = `const questions = ${JSON.stringify(questions, null, 2)};`;
const itemsSource = (disabled = false, custom = false) => `{questions.map(question => <AccordionItem key={question.value} value={question.value}${disabled ? ' disabled={question.value === "shipping"}' : ''}>
        <AccordionTrigger${custom ? ' className="workshopTrigger"' : ''}>{question.title}</AccordionTrigger>
        <AccordionContent><p>{question.body}</p></AccordionContent>
      </AccordionItem>)}`;

function Questions({ disabledItem = false, custom = false }: { disabledItem?: boolean; custom?: boolean }) {
  return questions.map(question => <AccordionItem key={question.value} value={question.value} disabled={disabledItem && question.value === 'shipping'}>
    <AccordionTrigger className={custom ? 'workshopTrigger' : undefined}>{question.title}</AccordionTrigger>
    <AccordionContent><p>{question.body}</p></AccordionContent>
  </AccordionItem>);
}

export function accordionPlaygroundSource(mode: Mode, collapsible: boolean, availability: Availability, value: string[]) {
  return `${imports}
import { useState } from 'react';

${dataSource}

export default function AccordionExample() {
  const [value, setValue] = useState<${mode === 'single' ? 'string' : 'string[]'}>(${JSON.stringify(mode === 'single' ? value[0] ?? '' : value)});
  return <div style={{ width: '100%', maxWidth: '36rem' }}>
    <Accordion type="${mode}"${mode === 'single' ? ` collapsible={${collapsible}}` : ''}
      value={value} onValueChange={setValue}${availability === 'disabled-all' ? ' disabled' : ''}>
      ${itemsSource(availability === 'disabled-item')}
    </Accordion>
    <p role="status">Open: {${mode === 'single' ? "value || 'none'" : "value.join(', ') || 'none'"}}</p>
  </div>;
}
`;
}

export function AccordionPlayground() {
  const [mode, setMode] = useState<Mode>('single');
  const [collapsible, setCollapsible] = useState(true);
  const [availability, setAvailability] = useState<Availability>('enabled');
  const [value, setValue] = useState(['product']);
  const items = <Questions disabledItem={availability === 'disabled-item'} />;
  return <section id="accordion-playground" tabIndex={-1} aria-labelledby="accordion-playground-title" className="space-y-4">
    <h2 id="accordion-playground-title" className="text-xl font-semibold"><a href="#accordion-playground">Usage playground</a></h2>
    <p className="text-sm leading-relaxed">Explore shipping and returns. Choose one or several open panels, require a single panel to stay open, or disable a question. Copy sample preserves the current configuration and open values.</p>
    <ExampleFrame source={accordionPlaygroundSource(mode, collapsible, availability, value)} preview={<div style={layout}>
      {mode === 'single' ? <Accordion type="single" collapsible={collapsible} value={value[0] ?? ''} onValueChange={next => setValue(next ? [next] : [])} disabled={availability === 'disabled-all'}>{items}</Accordion>
        : <Accordion type="multiple" value={value} onValueChange={setValue} disabled={availability === 'disabled-all'}>{items}</Accordion>}
      <p role="status">Open: {value.join(', ') || 'none'}</p>
    </div>} controls={<div className="flex flex-wrap items-end gap-4 text-sm">
      <div>Expansion mode<PlaygroundChoice label="Expansion mode" value={mode} options={['single', 'multiple']} onValueChange={next => { setMode(next); setValue(['product']); }} /></div>
      <div>Single collapse<PlaygroundChoice label="Single collapse" value={collapsible ? 'allowed' : 'required'} options={[{ value: 'allowed', label: 'Allow closing' }, { value: 'required', label: 'Keep one open' }]} disabled={mode === 'multiple'} onValueChange={next => { setCollapsible(next === 'allowed'); if (!value.length) setValue(['product']); }} /></div>
      <div>Availability<PlaygroundChoice label="Availability" value={availability} options={[{ value: 'enabled', label: 'All enabled' }, { value: 'disabled-item', label: 'Shipping disabled' }, { value: 'disabled-all', label: 'All disabled' }]} onValueChange={setAvailability} /></div>
      <Button type="button" variant="ghost" onClick={() => { setMode('single'); setCollapsible(true); setAvailability('enabled'); setValue(['product']); }}>Reset playground</Button>
    </div>} />
  </section>;
}

export const multipleSource = `${imports}
${dataSource}

export default function MultipleExample() {
  return <Accordion type="multiple" defaultValue={['product', 'returns']} style={{ maxWidth: '36rem' }}>
    ${itemsSource(true)}
  </Accordion>;
}
`;
export function AccordionMultipleExample() {
  return <Accordion type="multiple" defaultValue={['product', 'returns']} style={layout}><Questions disabledItem /></Accordion>;
}

export const requiredSource = `${imports}
${dataSource}

export default function RequiredExample() {
  return <Accordion type="single" defaultValue="product" style={{ maxWidth: '36rem' }}>
    ${itemsSource()}
  </Accordion>;
}
`;
export function AccordionRequiredExample() {
  return <Accordion type="single" defaultValue="product" style={layout}><Questions /></Accordion>;
}

export const focusSource = `${imports}
import { useRef, useState } from 'react';

const actionStyle = ${JSON.stringify(actionStyle)};

export default function FocusExample() {
  const trigger = useRef<HTMLButtonElement>(null);
  const [value, setValue] = useState('');
  return <div style={{ display: 'grid', gap: '1rem', maxWidth: '36rem' }}>
    <button type="button" style={actionStyle} onClick={() => { setValue('shipping'); trigger.current?.focus(); }}>Open and focus shipping</button>
    <Accordion type="single" collapsible value={value} onValueChange={setValue}>
      <AccordionItem value="shipping">
        <AccordionTrigger ref={trigger}>Shipping details</AccordionTrigger>
        <AccordionContent><p>Tracking arrives by email.</p><a href="mailto:orders@example.com">Contact the workshop</a></AccordionContent>
      </AccordionItem>
    </Accordion>
    <p role="status">Open: {value || 'none'}</p>
  </div>;
}
`;
export function AccordionFocusExample() {
  const trigger = useRef<HTMLButtonElement>(null);
  const [value, setValue] = useState('');
  return <div style={{ display: 'grid', gap: '1rem', maxWidth: '36rem' }}>
    <button type="button" style={actionStyle} onClick={() => { setValue('shipping'); trigger.current?.focus(); }}>Open and focus shipping</button>
    <Accordion type="single" collapsible value={value} onValueChange={setValue}>
      <AccordionItem value="shipping"><AccordionTrigger ref={trigger}>Shipping details</AccordionTrigger>
        <AccordionContent><p>Tracking arrives by email.</p><a href="mailto:orders@example.com">Contact the workshop</a></AccordionContent>
      </AccordionItem>
    </Accordion><p role="status">Open: {value || 'none'}</p>
  </div>;
}
const recipe = '.workshopTrigger.workshopTrigger { border-inline-start: 3px solid currentColor; padding-inline-start: 1.25rem; }';
export const customizationSource = `${imports}
${dataSource}

export default function CustomExample() {
  return <div style={{ maxWidth: '36rem' }}>
    <style>{${JSON.stringify(recipe)}}</style>
    <Accordion type="single" collapsible defaultValue="product">
      ${itemsSource(false, true)}
    </Accordion>
  </div>;
}
`;

export function AccordionExamples() {
  return <>
    <section id="accordion-multiple" tabIndex={-1} aria-labelledby="accordion-multiple-title" className="space-y-4">
      <h2 id="accordion-multiple-title" className="text-xl font-semibold"><a href="#accordion-multiple">Multiple panels and disabled items</a></h2>
      <p className="text-sm leading-relaxed">Uncontrolled multiple mode uses an array of unique item values. Each panel toggles independently. Shipping is unavailable here; disabled triggers are skipped during keyboard navigation. Explain unavailable content rather than relying on opacity alone.</p>
      <ExampleFrame source={multipleSource} preview={<AccordionMultipleExample />} />
    </section>
    <section id="accordion-required" tabIndex={-1} aria-labelledby="accordion-required-title" className="space-y-4">
      <h2 id="accordion-required-title" className="text-xl font-semibold"><a href="#accordion-required">Keep one panel open</a></h2>
      <p className="text-sm leading-relaxed">Single mode defaults to non-collapsible. Set defaultValue to start with one open panel. Its trigger cannot close it, but another enabled trigger can replace it. Without an initial value, all panels start closed until one is opened.</p>
      <ExampleFrame source={requiredSource} preview={<AccordionRequiredExample />} />
    </section>
    <section id="accordion-focus" tabIndex={-1} aria-labelledby="accordion-focus-title" className="space-y-4">
      <h2 id="accordion-focus-title" className="text-xl font-semibold"><a href="#accordion-focus">Controlled state and focus</a></h2>
      <p className="text-sm leading-relaxed">Use value with onValueChange to own expansion. Opening a panel does not move focus into it. This explicit action opens shipping and focuses the forwarded trigger ref; Tab then reaches the link inside. Closed panels are removed from keyboard navigation.</p>
      <ExampleFrame source={focusSource} preview={<AccordionFocusExample />} />
    </section>
    <section id="accordion-customization" tabIndex={-1} aria-labelledby="accordion-customization-title" className="space-y-4">
      <h2 id="accordion-customization-title" className="text-xl font-semibold"><a href="#accordion-customization">className customization</a></h2>
      <p className="text-sm leading-relaxed">Ordinary CSS and inline style pass through to each part. This copied recipe adds an edge without replacing theme colors or the focus ring. Content stays in normal flow; panel changes are immediate, and chevron motion is removed under reduced motion.</p>
      <ExampleFrame source={customizationSource} preview={<div style={layout}><style>{recipe}</style><Accordion type="single" collapsible defaultValue="product"><Questions custom /></Accordion></div>} />
    </section>
  </>;
}
