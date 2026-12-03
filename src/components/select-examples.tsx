'use client';

import { useId, useRef, useState } from 'react';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectGroup, SelectLabel, SelectItem, SelectSeparator } from '@/components/ui/select';
import { ExampleFrame } from '@/components/docs/example-frame';
import { PlaygroundChoice } from '@/components/docs/playground-choice';

const fieldStyle = { display: 'grid', gap: '0.75rem', width: '100%', maxWidth: '24rem' } as const;
const imports = `'use client';

import { useId, useRef, useState } from 'react';
import { Select, SelectTrigger, SelectValue, SelectContent, SelectGroup, SelectLabel, SelectItem, SelectSeparator } from "@/components/ui/yads-select";

const fieldStyle = { display: 'grid', gap: '0.75rem', width: '100%', maxWidth: '24rem' } as const;
`;
const optionsSource = `<SelectGroup>
            <SelectLabel>Fruit</SelectLabel>
            <SelectItem value="apple">Apple</SelectItem>
            <SelectItem value="banana">Banana</SelectItem>
            <SelectItem value="blueberry" disabled>Blueberry (unavailable)</SelectItem>
          </SelectGroup>
          <SelectSeparator />
          <SelectGroup>
            <SelectLabel>Vegetables</SelectLabel>
            <SelectItem value="carrot">Carrot</SelectItem>
            <SelectItem value="pepper">Pepper</SelectItem>
          </SelectGroup>`;

export function SelectOptions() {
  return <>
    <SelectGroup><SelectLabel>Fruit</SelectLabel><SelectItem value="apple">Apple</SelectItem><SelectItem value="banana">Banana</SelectItem><SelectItem value="blueberry" disabled>Blueberry (unavailable)</SelectItem></SelectGroup>
    <SelectSeparator />
    <SelectGroup><SelectLabel>Vegetables</SelectLabel><SelectItem value="carrot">Carrot</SelectItem><SelectItem value="pepper">Pepper</SelectItem></SelectGroup>
  </>;
}

type SelectState = 'enabled' | 'disabled' | 'invalid';
export function selectPlaygroundSource(value: string, state: SelectState) {
  return `${imports}
export default function ProduceExample() {
  const id = useId();
  const [value, setValue] = useState(${JSON.stringify(value)});
  return <div style={fieldStyle}>
    <label htmlFor={id}>Produce</label>
    <Select value={value} onValueChange={setValue}${state === 'disabled' ? ' disabled' : ''}>
      <SelectTrigger id={id}${state === 'invalid' ? ' aria-invalid="true" aria-describedby={`${id}-error`}' : ''}><SelectValue placeholder="Choose produce" /></SelectTrigger>
      <SelectContent>
          ${optionsSource}
      </SelectContent>
    </Select>
    ${state === 'invalid' ? '<p id={`${id}-error`}>Choose available produce before continuing.</p>' : ''}
    <p role="status">Selected: {value || 'none'}</p>
    <button type="button" onClick={() => setValue('')}>Clear selection</button>
  </div>;
}
`;
}

export function SelectPlayground() {
  const id = useId();
  const [value, setValue] = useState('');
  const [state, setState] = useState<SelectState>('enabled');
  return <section id="select-playground" tabIndex={-1} aria-labelledby="select-playground-title" className="space-y-4">
    <h2 id="select-playground-title" className="text-xl font-semibold"><a href="#select-playground">Usage playground</a></h2>
    <p className="text-sm leading-relaxed">Choose a single value from labeled groups. Blueberry is unavailable. Try arrows, typeahead or a disabled field; clear returns to the placeholder. The invalid preview is explicit feedback, not automatic validation.</p>
    <ExampleFrame source={selectPlaygroundSource(value, state)} preview={<div style={fieldStyle}>
      <label htmlFor={id}>Produce</label>
      <Select value={value} onValueChange={setValue} disabled={state === 'disabled'}>
        <SelectTrigger id={id} aria-invalid={state === 'invalid' || undefined} aria-describedby={state === 'invalid' ? `${id}-error` : undefined}><SelectValue placeholder="Choose produce" /></SelectTrigger>
        <SelectContent><SelectOptions /></SelectContent>
      </Select>
      {state === 'invalid' && <p id={`${id}-error`}>Choose available produce before continuing.</p>}
      <p role="status">Selected: {value || 'none'}</p>
      <button type="button" onClick={() => setValue('')}>Clear selection</button>
    </div>} controls={<div className="flex flex-wrap items-center gap-4 text-sm">
      <PlaygroundChoice label="Select state" value={state} options={[{ value: 'enabled', label: 'Enabled' }, { value: 'disabled', label: 'Disabled' }, { value: 'invalid', label: 'Invalid' }]} onValueChange={setState} />
      <button type="button" onClick={() => { setValue(''); setState('enabled'); }}>Reset playground</button>
    </div>} />
  </section>;
}

export const formSource = `${imports}
export default function ProduceForm() {
  const id = useId();
  const [result, setResult] = useState('');
  return <form style={fieldStyle} onSubmit={event => {
    event.preventDefault();
    setResult('Submitted locally: ' + new FormData(event.currentTarget).get('produce'));
  }} onReset={() => setResult('')}>
    <label htmlFor={id}>Delivery produce (required)</label>
    <Select name="produce" defaultValue="apple" required>
      <SelectTrigger id={id}><SelectValue placeholder="Choose produce" /></SelectTrigger>
      <SelectContent>
          ${optionsSource}
      </SelectContent>
    </Select>
    <button type="submit">Save choice</button>
    <button type="reset">Reset form</button>
    <p role="status">{result}</p>
  </form>;
}
`;

export function SelectFormExample() {
  const id = useId();
  const [result, setResult] = useState('');
  return <form style={fieldStyle} onSubmit={event => {
    event.preventDefault();
    setResult('Submitted locally: ' + new FormData(event.currentTarget).get('produce'));
  }} onReset={() => setResult('')}>
    <label htmlFor={id}>Delivery produce (required)</label>
    <Select name="produce" defaultValue="apple" required>
      <SelectTrigger id={id}><SelectValue placeholder="Choose produce" /></SelectTrigger>
      <SelectContent><SelectOptions /></SelectContent>
    </Select>
    <button type="submit">Save choice</button><button type="reset">Reset form</button>
    <p role="status">{result}</p>
  </form>;
}

export const refSource = `${imports}
export default function RefExample() {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const [value, setValue] = useState('');
  return <div style={fieldStyle}>
    <label htmlFor={id}>Preferred produce</label>
    <Select value={value} onValueChange={setValue}>
      <SelectTrigger id={id} ref={trigger} aria-invalid={!value || undefined} aria-describedby={\`\${id}-help\`}>
        <SelectValue placeholder="Choose produce" />
      </SelectTrigger>
      <SelectContent>${optionsSource}</SelectContent>
    </Select>
    <p id={\`\${id}-help\`}>{value ? 'Choice saved in local state.' : 'Choose an available option.'}</p>
    <button type="button" onClick={() => trigger.current?.focus()}>Focus select</button>
  </div>;
}
`;
export function SelectRefExample() {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const [value, setValue] = useState('');
  return <div style={fieldStyle}>
    <label htmlFor={id}>Preferred produce</label>
    <Select value={value} onValueChange={setValue}>
      <SelectTrigger id={id} ref={trigger} aria-invalid={!value || undefined} aria-describedby={`${id}-help`}><SelectValue placeholder="Choose produce" /></SelectTrigger>
      <SelectContent><SelectOptions /></SelectContent>
    </Select>
    <p id={`${id}-help`}>{value ? 'Choice saved in local state.' : 'Choose an available option.'}</p>
    <button type="button" onClick={() => trigger.current?.focus()}>Focus select</button>
  </div>;
}
export const customizationSource = `${imports}
export default function CustomSelect() {
  const id = useId();
  return <div style={fieldStyle}>
    <style>{\`.produceTrigger.produceTrigger { border-style: dashed; border-width: 2px; } .producePopup.producePopup { border-width: 2px; }\`}</style>
    <label htmlFor={id}>Market produce</label>
    <Select defaultValue="banana">
      <SelectTrigger id={id} className="produceTrigger"><SelectValue /></SelectTrigger>
      <SelectContent className="producePopup">${optionsSource}</SelectContent>
    </Select>
  </div>;
}
`;

export function SelectExamples() {
  const id = useId();
  return <>
    <section id="select-form" tabIndex={-1} aria-labelledby="select-form-title" className="space-y-4">
      <h2 id="select-form-title" className="text-xl font-semibold"><a href="#select-form">Form submission and reset</a></h2>
      <p className="text-sm leading-relaxed">Uncontrolled defaultValue with name and required. Radix renders a visually hidden native select inside a form for FormData and browser constraints. Reset restores the initial mounted value in Radix 2.4.1. For controlled usage, accept onValueChange or explicitly restore your state in onReset. The demo reports locally without sending a request.</p>
      <ExampleFrame source={formSource} preview={<SelectFormExample />} />
    </section>
    <section id="select-focus" tabIndex={-1} aria-labelledby="select-focus-title" className="space-y-4">
      <h2 id="select-focus-title" className="text-xl font-semibold"><a href="#select-focus">Focus and feedback</a></h2>
      <p className="text-sm leading-relaxed">The ref targets the trigger button, not the hidden select. Connect visible feedback with aria-describedby. Selecting a value clears this application’s error; aria-invalid alone does not prevent submission.</p>
      <ExampleFrame source={refSource} preview={<SelectRefExample />} />
    </section>
    <section id="select-customization" tabIndex={-1} aria-labelledby="select-customization-title" className="space-y-4">
      <h2 id="select-customization-title" className="text-xl font-semibold"><a href="#select-customization">className customization</a></h2>
      <p className="text-sm leading-relaxed">Style trigger and portalled content separately. This complete CSS recipe changes borders without replacing theme colors or the focus ring. A parent descendant selector cannot reach a body portal.</p>
      <ExampleFrame source={customizationSource} preview={<div style={fieldStyle}>
        <style>{`.produceTrigger.produceTrigger { border-style: dashed; border-width: 2px; } .producePopup.producePopup { border-width: 2px; }`}</style>
        <label htmlFor={id}>Market produce</label>
        <Select defaultValue="banana"><SelectTrigger id={id} className="produceTrigger"><SelectValue /></SelectTrigger><SelectContent className="producePopup"><SelectOptions /></SelectContent></Select>
      </div>} />
    </section>
  </>;
}
