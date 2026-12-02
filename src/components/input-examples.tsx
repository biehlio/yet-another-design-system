'use client';

import { useId, useState, type FormEvent } from 'react';
import { Input } from '@/components/ui/input';
import { ExampleFrame } from '@/components/docs/example-frame';

const fieldStyle = { display: 'grid', gap: '0.75rem', width: '100%', maxWidth: '24rem' } as const;
const imports = `'use client';

import { useId, useState } from 'react';
import { Input } from "@/components/ui/yads-input";
`;
const fieldSource = `const fieldStyle = { display: 'grid', gap: '0.75rem', width: '100%', maxWidth: '24rem' } as const;`;

type FieldState = 'editable' | 'disabled' | 'readOnly' | 'invalid';

export function inputPlaygroundSource(value: string, state: FieldState) {
  return `${imports}
${fieldSource}

export default function EmailExample() {
  const id = useId();
  const [email, setEmail] = useState(${JSON.stringify(value)});
  return (
    <div style={fieldStyle}>
      <label htmlFor={id}>Email</label>
      <Input id={id} type="email" name="email" autoComplete="email"
        value={email} onChange={event => setEmail(event.target.value)}${state === 'disabled' ? '\n        disabled' : state === 'readOnly' ? '\n        readOnly' : state === 'invalid' ? '\n        aria-invalid="true" aria-describedby={`${id}-error`}' : ''} />
      ${state === 'invalid' ? '<p id={`${id}-error`}>Enter a valid email address.</p>' : ''}
    </div>
  );
}
`;
}

export function InputPlayground() {
  const id = useId();
  const [email, setEmail] = useState('hello@example.com');
  const [state, setState] = useState<FieldState>('editable');
  return <section id="input-playground" tabIndex={-1} aria-labelledby="input-playground-title" className="space-y-4">
    <h2 id="input-playground-title" className="text-xl font-semibold"><a href="#input-playground">Usage playground</a></h2>
    <p className="text-sm leading-relaxed">Edit a labeled email field. Change its availability or inspect an explicit invalid state; Input itself does not validate or manage values.</p>
    <ExampleFrame source={inputPlaygroundSource(email, state)} preview={
      <div style={fieldStyle}>
        <label htmlFor={id}>Email</label>
        <Input id={id} type="email" name="email" autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} disabled={state === 'disabled'} readOnly={state === 'readOnly'} aria-invalid={state === 'invalid' || undefined} aria-describedby={state === 'invalid' ? `${id}-error` : undefined} />
        {state === 'invalid' && <p id={`${id}-error`}>Enter a valid email address.</p>}
      </div>
    } controls={<div className="flex flex-wrap items-center gap-4 text-sm">
      <label className="flex flex-wrap items-center gap-2">Field state
        <select value={state} onChange={event => setState(event.target.value as FieldState)} className="border bg-background p-2">
          <option value="editable">Editable</option><option value="disabled">Disabled</option><option value="readOnly">Read only</option><option value="invalid">Invalid</option>
        </select>
      </label>
      <button type="button" onClick={() => { setEmail('hello@example.com'); setState('editable'); }}>Reset playground</button>
    </div>} />
  </section>;
}

export const helperSource = `${imports}
${fieldSource}

export default function HelperExample() {
  const id = useId();
  const [email, setEmail] = useState('not-an-email');
  const [invalid, setInvalid] = useState(true);
  return (
    <div style={fieldStyle}>
      <label htmlFor={id}>Contact email (required)</label>
      <Input id={id} type="email" name="email" autoComplete="email" required
        value={email} aria-invalid={invalid || undefined}
        aria-describedby={invalid ? \`\${id}-help \${id}-error\` : \`\${id}-help\`}
        onChange={event => {
          setEmail(event.target.value);
          setInvalid(!event.target.validity.valid);
        }} />
      <p id={\`\${id}-help\`}>We only use this to reply to your message.</p>
      {invalid && <p id={\`\${id}-error\`} aria-live="polite">Enter a valid email address.</p>}
    </div>
  );
}
`;

export function InputHelperExample() {
  const id = useId();
  const [email, setEmail] = useState('not-an-email');
  const [invalid, setInvalid] = useState(true);
  return <div style={fieldStyle}>
    <label htmlFor={id}>Contact email (required)</label>
    <Input id={id} type="email" name="email" autoComplete="email" required value={email} aria-invalid={invalid || undefined} aria-describedby={invalid ? `${id}-help ${id}-error` : `${id}-help`} onChange={event => {
      setEmail(event.target.value);
      setInvalid(!event.target.validity.valid);
    }} />
    <p id={`${id}-help`}>We only use this to reply to your message.</p>
    {invalid && <p id={`${id}-error`} aria-live="polite">Enter a valid email address.</p>}
  </div>;
}

export const formSource = `${imports}
${fieldSource}

export default function SubscribeExample() {
  const id = useId();
  const [result, setResult] = useState('');
  return (
    <form style={fieldStyle} onSubmit={event => {
      event.preventDefault();
      const email = String(new FormData(event.currentTarget).get('email'));
      setResult(\`Submitted locally: \${email}\`);
    }} onReset={() => setResult('')}>
      <label htmlFor={id}>Newsletter email (required)</label>
      <Input id={id} type="email" name="email" autoComplete="email" required
        defaultValue="reader@example.com" />
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
        <button type="submit">Subscribe</button>
        <button type="reset">Reset form</button>
      </div>
      <p role="status">{result}</p>
    </form>
  );
}
`;

export function InputFormExample() {
  const id = useId();
  const [result, setResult] = useState('');
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = String(new FormData(event.currentTarget).get('email'));
    setResult(`Submitted locally: ${email}`);
  }
  return <form style={fieldStyle} onSubmit={submit} onReset={() => setResult('')}>
    <label htmlFor={id}>Newsletter email (required)</label>
    <Input id={id} type="email" name="email" autoComplete="email" required defaultValue="reader@example.com" />
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}><button type="submit">Subscribe</button><button type="reset">Reset form</button></div>
    <p role="status">{result}</p>
  </form>;
}

export const customizationSource = `'use client';

import { useId } from 'react';
import { Input } from "@/components/ui/yads-input";

export default function CustomEmailExample() {
  const id = useId();
  return (
    <div style={{ display: 'grid', gap: '0.75rem', width: '100%', maxWidth: '24rem' }}>
      <style>{\`.contactInput.contactInput { border-style: dashed; border-width: 2px; }\`}</style>
      <label htmlFor={id}>Work email</label>
      <Input id={id} type="email" name="email" autoComplete="email" className="contactInput" />
    </div>
  );
}
`;

export function InputExamples() {
  const id = useId();
  return <>
    <section id="input-helper" tabIndex={-1} aria-labelledby="input-helper-title" className="space-y-4">
      <h2 id="input-helper-title" className="text-xl font-semibold"><a href="#input-helper">Helper text and errors</a></h2>
      <p className="text-sm leading-relaxed">Connect help and errors with aria-describedby. This controlled example starts invalid and uses native email validity as you type; your application decides when to show feedback.</p>
      <ExampleFrame source={helperSource} preview={<InputHelperExample />} />
    </section>
    <section id="input-form" tabIndex={-1} aria-labelledby="input-form-title" className="space-y-4">
      <h2 id="input-form-title" className="text-xl font-semibold"><a href="#input-form">Native form submission</a></h2>
      <p className="text-sm leading-relaxed">Uncontrolled defaultValue, required validation, Enter to submit and native reset. A name includes the value in FormData. This local demo reports a result without sending a request.</p>
      <ExampleFrame source={formSource} preview={<InputFormExample />} />
    </section>
    <section id="input-customization" tabIndex={-1} aria-labelledby="input-customization-title" className="space-y-4">
      <h2 id="input-customization-title" className="text-xl font-semibold"><a href="#input-customization">className customization</a></h2>
      <p className="text-sm leading-relaxed">Use ordinary CSS with enough specificity. This border recipe keeps the scoped colors, invalid border and keyboard focus ring. Inline style also passes through. The copied module includes the CSS.</p>
      <ExampleFrame source={customizationSource} preview={<div style={fieldStyle}>
        <style>{`.contactInput.contactInput { border-style: dashed; border-width: 2px; }`}</style>
        <label htmlFor={id}>Work email</label>
        <Input id={id} type="email" name="email" autoComplete="email" className="contactInput" />
      </div>} />
    </section>
  </>;
}
