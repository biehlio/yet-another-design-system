'use client';

import { useId, useRef, useState } from 'react';
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput, InputGroupText, InputGroupTextarea } from '@/components/ui/input-group';
import { ExampleFrame } from '@/components/docs/example-frame';
import { PlaygroundChoice } from '@/components/docs/playground-choice';

const imports = `'use client';

import { useId, useRef, useState } from 'react';
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput, InputGroupText, InputGroupTextarea } from "@/components/ui/yads-input-group";
`;
const layout = { display: 'grid', gap: '.75rem', width: '100%', maxWidth: '28rem' } as const;
const layoutSource = `const layout = { display: 'grid', gap: '.75rem', width: '100%', maxWidth: '28rem' } as const;`;
const iconSource = `<svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="10" cy="10" r="6" /><path d="m15 15 5 5" /></svg>`;
function SearchIcon() {
  return <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="10" cy="10" r="6" /><path d="m15 15 5 5" /></svg>;
}
type FieldState = 'editable' | 'disabled' | 'readOnly' | 'invalid';

export function inputGroupPlaygroundSource(value: string, state: FieldState) {
  const locked = state === 'disabled' || state === 'readOnly';
  return `${imports}
${layoutSource}

export default function SearchExample() {
  const id = useId();
  const ref = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState(${JSON.stringify(value)});
  return <div style={layout}>
    <label htmlFor={id}>Search components</label>
    <InputGroup>
      <InputGroupAddon>${iconSource}</InputGroupAddon>
      <InputGroupInput id={id} ref={ref} name="query" value={query}
        onChange={event => setQuery(event.target.value)}${state === 'disabled' ? ' disabled' : state === 'readOnly' ? ' readOnly' : state === 'invalid' ? ' aria-invalid="true" aria-describedby={`${id}-error`}' : ''} />
      <InputGroupAddon align="inline-end">
        <InputGroupButton aria-label="Clear search"${locked ? ' disabled' : ''} onClick={() => { setQuery(''); ref.current?.focus(); }}>×</InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
    ${state === 'invalid' ? '<p id={`${id}-error`}>Use a component name, such as Input.</p>' : ''}
  </div>;
}
`;
}

export function InputGroupPlayground() {
  const id = useId();
  const ref = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('components');
  const [state, setState] = useState<FieldState>('editable');
  return <section id="input-group-playground" tabIndex={-1} aria-labelledby="input-group-playground-title" className="space-y-4">
    <h2 id="input-group-playground-title" className="text-xl font-semibold"><a href="#input-group-playground">Usage playground</a></h2>
    <p className="text-sm leading-relaxed">Edit a native text input with a decorative search icon and a named clear action. This is an editing demo, not a search engine. The state control illustrates native availability and explicit error styling.</p>
    <ExampleFrame source={inputGroupPlaygroundSource(query, state)} preview={<div style={layout}>
      <label htmlFor={id}>Search components</label>
      <InputGroup>
        <InputGroupAddon><SearchIcon /></InputGroupAddon>
        <InputGroupInput id={id} ref={ref} name="query" value={query} onChange={event => setQuery(event.target.value)} disabled={state === 'disabled'} readOnly={state === 'readOnly'} aria-invalid={state === 'invalid' || undefined} aria-describedby={state === 'invalid' ? `${id}-error` : undefined} />
        <InputGroupAddon align="inline-end"><InputGroupButton aria-label="Clear search" disabled={state === 'disabled' || state === 'readOnly'} onClick={() => { setQuery(''); ref.current?.focus(); }}>×</InputGroupButton></InputGroupAddon>
      </InputGroup>
      {state === 'invalid' && <p id={`${id}-error`}>Use a component name, such as Input.</p>}
    </div>} controls={<div className="flex flex-wrap items-center gap-4 text-sm">
      <PlaygroundChoice label="Field state" value={state} options={[{ value: 'editable', label: 'Editable' }, { value: 'disabled', label: 'Disabled' }, { value: 'readOnly', label: 'Read only' }, { value: 'invalid', label: 'Invalid' }]} onValueChange={setState} />
      <button type="button" onClick={() => { setQuery('components'); setState('editable'); }}>Reset playground</button>
    </div>} />
  </section>;
}

export const prefixSource = `${imports}
${layoutSource}

export default function WebsiteExample() {
  const id = useId();
  return <div style={layout}>
    <label htmlFor={id}>Website host</label>
    <InputGroup>
      <InputGroupAddon><InputGroupText aria-hidden="true">https://</InputGroupText></InputGroupAddon>
      <InputGroupInput id={id} name="host" defaultValue="example.com" aria-describedby={\`\${id}-help\`} />
      <InputGroupAddon align="inline-end"><InputGroupText aria-hidden="true">/</InputGroupText></InputGroupAddon>
    </InputGroup>
    <p id={\`\${id}-help\`}>Uses HTTPS. Enter only the host; the prefix and slash are not part of the submitted value.</p>
  </div>;
}
`;

export function InputGroupPrefixExample() {
  const id = useId();
  return <div style={layout}>
    <label htmlFor={id}>Website host</label>
    <InputGroup>
      <InputGroupAddon><InputGroupText aria-hidden="true">https://</InputGroupText></InputGroupAddon>
      <InputGroupInput id={id} name="host" defaultValue="example.com" aria-describedby={`${id}-help`} />
      <InputGroupAddon align="inline-end"><InputGroupText aria-hidden="true">/</InputGroupText></InputGroupAddon>
    </InputGroup>
    <p id={`${id}-help`}>Uses HTTPS. Enter only the host; the prefix and slash are not part of the submitted value.</p>
  </div>;
}

export const formSource = `${imports}
${layoutSource}

export default function MessageExample() {
  const id = useId();
  const ref = useRef<HTMLTextAreaElement>(null);
  const [result, setResult] = useState('');
  return <form style={layout} onSubmit={event => {
    event.preventDefault();
    setResult('Submitted locally: ' + String(new FormData(event.currentTarget).get('message')));
  }} onReset={() => setResult('')}>
    <label htmlFor={id}>Message (required)</label>
    <InputGroup>
      <InputGroupAddon align="block-start"><InputGroupText>Plain text</InputGroupText></InputGroupAddon>
      <InputGroupTextarea id={id} ref={ref} name="message" required defaultValue="Hello team" aria-describedby={\`\${id}-help\`} />
      <InputGroupAddon align="block-end">
        <InputGroupButton onClick={() => ref.current?.focus()}>Focus message</InputGroupButton>
        <InputGroupButton type="submit">Send message</InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
    <p id={\`\${id}-help\`}>Enter inserts a newline; use Send message to submit. Nothing is sent to a server.</p>
    <button type="reset">Reset form</button>
    <p role="status">{result}</p>
  </form>;
}
`;

export function InputGroupFormExample() {
  const id = useId();
  const ref = useRef<HTMLTextAreaElement>(null);
  const [result, setResult] = useState('');
  return <form style={layout} onSubmit={event => {
    event.preventDefault();
    setResult('Submitted locally: ' + String(new FormData(event.currentTarget).get('message')));
  }} onReset={() => setResult('')}>
    <label htmlFor={id}>Message (required)</label>
    <InputGroup>
      <InputGroupAddon align="block-start"><InputGroupText>Plain text</InputGroupText></InputGroupAddon>
      <InputGroupTextarea id={id} ref={ref} name="message" required defaultValue="Hello team" aria-describedby={`${id}-help`} />
      <InputGroupAddon align="block-end">
        <InputGroupButton onClick={() => ref.current?.focus()}>Focus message</InputGroupButton>
        <InputGroupButton type="submit">Send message</InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
    <p id={`${id}-help`}>Enter inserts a newline; use Send message to submit. Nothing is sent to a server.</p>
    <button type="reset">Reset form</button>
    <p role="status">{result}</p>
  </form>;
}

export const customizationSource = `${imports}
${layoutSource}

export default function CustomGroupExample() {
  const id = useId();
  return <div style={layout}>
    <style>{\`.projectGroup.projectGroup { border-width: 2px; }\`}</style>
    <label htmlFor={id}>Project slug</label>
    <InputGroup className="projectGroup">
      <InputGroupInput id={id} name="project" defaultValue="design-system" />
      <InputGroupAddon align="inline-end"><InputGroupText aria-hidden="true">.git</InputGroupText></InputGroupAddon>
    </InputGroup>
  </div>;
}
`;

export function InputGroupExamples() {
  const id = useId();
  return <>
    <section id="input-group-prefix" tabIndex={-1} aria-labelledby="input-group-prefix-title" className="space-y-4">
      <h2 id="input-group-prefix-title" className="text-xl font-semibold"><a href="#input-group-prefix">Prefix and suffix text</a></h2>
      <p className="text-sm leading-relaxed">Compose a native label, help text and text addons. Adornments do not change the value or supply an accessible name. This example repeats meaningful prefix information in the connected help text.</p>
      <ExampleFrame source={prefixSource} preview={<InputGroupPrefixExample />} />
    </section>
    <section id="input-group-form" tabIndex={-1} aria-labelledby="input-group-form-title" className="space-y-4">
      <h2 id="input-group-form-title" className="text-xl font-semibold"><a href="#input-group-form">Textarea and native form</a></h2>
      <p className="text-sm leading-relaxed">Block addons accommodate multiline fields and wrapping actions. Uncontrolled defaultValue, required, FormData and reset stay native. Focus message uses the actual textarea ref and defaults to type=button, so it cannot accidentally submit.</p>
      <ExampleFrame source={formSource} preview={<InputGroupFormExample />} />
    </section>
    <section id="input-group-customization" tabIndex={-1} aria-labelledby="input-group-customization-title" className="space-y-4">
      <h2 id="input-group-customization-title" className="text-xl font-semibold"><a href="#input-group-customization">className customization</a></h2>
      <p className="text-sm leading-relaxed">Add ordinary CSS to the wrapper or individual parts. This border-width recipe preserves invalid colors, read-only dashes and visible focus. Copy includes the complete CSS and React module; no utility CSS is needed.</p>
      <ExampleFrame source={customizationSource} preview={<div style={layout}>
        <style>{`.projectGroup.projectGroup { border-width: 2px; }`}</style>
        <label htmlFor={id}>Project slug</label>
        <InputGroup className="projectGroup"><InputGroupInput id={id} name="project" defaultValue="design-system" /><InputGroupAddon align="inline-end"><InputGroupText aria-hidden="true">.git</InputGroupText></InputGroupAddon></InputGroup>
      </div>} />
    </section>
  </>;
}
