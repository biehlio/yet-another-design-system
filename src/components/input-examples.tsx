'use client';

import { useId, useState, type FormEvent } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ExampleFrame } from '@/components/docs/example-frame';
import { PlaygroundChoice } from '@/components/docs/playground-choice';

const fieldClass = 'grid gap-3 w-full max-w-sm';
const imports = `'use client';

import { useId, useState } from 'react';
import { Input } from "@/components/ui/yads-input";
import { Label } from "@/components/ui/yads-label";
`;
const fieldSource = `const fieldClass = 'grid gap-3 w-full max-w-sm';`;

type FieldState = 'editable' | 'disabled' | 'readOnly' | 'invalid';

export function inputPlaygroundSource(value: string, state: FieldState) {
  return `${imports}
${fieldSource}

export default function EmailExample() {
  const id = useId();
  const [email, setEmail] = useState(${JSON.stringify(value)});
  return (
    <div className={fieldClass}>
      <Label htmlFor={id}>Email</Label>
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
      <div className={fieldClass}>
        <Label htmlFor={id}>Email</Label>
        <Input id={id} type="email" name="email" autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} disabled={state === 'disabled'} readOnly={state === 'readOnly'} aria-invalid={state === 'invalid' || undefined} aria-describedby={state === 'invalid' ? `${id}-error` : undefined} />
        {state === 'invalid' && <p id={`${id}-error`}>Enter a valid email address.</p>}
      </div>
    } controls={<div className="flex flex-wrap items-center gap-4 text-sm">
      <Label className="flex flex-wrap items-center gap-2">Field state
        <PlaygroundChoice label="Field state" value={state}
          options={[{ value: 'editable', label: 'Editable' }, { value: 'disabled', label: 'Disabled' },
            { value: 'readOnly', label: 'Read only' }, { value: 'invalid', label: 'Invalid' }]}
          onValueChange={setState} />
      </Label>
      <Button type="button" variant="ghost" onClick={() => { setEmail('hello@example.com'); setState('editable'); }}>Reset playground</Button>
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
    <div className={fieldClass}>
      <Label htmlFor={id}>Contact email (required)</Label>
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
  return <div className={fieldClass}>
    <Label htmlFor={id}>Contact email (required)</Label>
    <Input id={id} type="email" name="email" autoComplete="email" required value={email} aria-invalid={invalid || undefined} aria-describedby={invalid ? `${id}-help ${id}-error` : `${id}-help`} onChange={event => {
      setEmail(event.target.value);
      setInvalid(!event.target.validity.valid);
    }} />
    <p id={`${id}-help`}>We only use this to reply to your message.</p>
    {invalid && <p id={`${id}-error`} aria-live="polite">Enter a valid email address.</p>}
  </div>;
}

export const formSource = `${imports}
import { Button } from '@/components/ui/yads-button';

${fieldSource}

export default function SubscribeExample() {
  const id = useId();
  const [result, setResult] = useState('');
  return (
    <form className={fieldClass} onSubmit={event => {
      event.preventDefault();
      const email = String(new FormData(event.currentTarget).get('email'));
      setResult(\`Submitted locally: \${email}\`);
    }} onReset={() => setResult('')}>
      <Label htmlFor={id}>Newsletter email (required)</Label>
      <Input id={id} type="email" name="email" autoComplete="email" required
        defaultValue="reader@example.com" />
      <div className="flex flex-wrap gap-4">
        <Button type="submit">Subscribe</Button>
        <Button type="reset">Reset form</Button>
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
  return <form className={fieldClass} onSubmit={submit} onReset={() => setResult('')}>
    <Label htmlFor={id}>Newsletter email (required)</Label>
    <Input id={id} type="email" name="email" autoComplete="email" required defaultValue="reader@example.com" />
    <div className="flex flex-wrap gap-4"><Button type="submit">Subscribe</Button><Button type="reset">Reset form</Button></div>
    <p role="status">{result}</p>
  </form>;
}

export const customizationSource = `'use client';

import { useId } from 'react';
import { Input } from "@/components/ui/yads-input";
import { Label } from "@/components/ui/yads-label";

export default function CustomEmailExample() {
  const id = useId();
  return (
    <div className="grid gap-3 w-full max-w-sm">
      <style>{\`.contactInput.contactInput { border-style: dashed; border-width: 2px; }\`}</style>
      <Label htmlFor={id}>Work email</Label>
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
      <ExampleFrame source={customizationSource} preview={<div className={fieldClass}>
        <style>{`.contactInput.contactInput { border-style: dashed; border-width: 2px; }`}</style>
        <Label htmlFor={id}>Work email</Label>
        <Input id={id} type="email" name="email" autoComplete="email" className="contactInput" />
      </div>} />
    </section>
  </>;
}
