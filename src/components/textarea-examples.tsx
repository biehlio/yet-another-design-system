'use client';

import { useId, useState } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { ExampleFrame } from '@/components/docs/example-frame';

const imports = `'use client';

import { useId, useState } from 'react';
import { Textarea } from '@/components/ui/yads-textarea';
import { Label } from '@/components/ui/yads-label';`;

export const textareaHelperSource = `${imports}

export default function MessageHelp() {
  const id = useId();
  const [message, setMessage] = useState('');
  const [invalid, setInvalid] = useState(true);
  return <div className="grid gap-3 w-full max-w-sm">
    <Label htmlFor={id}>Project message (required)</Label>
    <Textarea id={id} required value={message}
      aria-invalid={invalid || undefined}
      aria-describedby={id + '-help' + (invalid ? ' ' + id + '-error' : '')}
      onChange={event => {
        setMessage(event.target.value);
        setInvalid(!event.target.validity.valid);
      }} />
    <p id={id + '-help'}>Include the details we need to reply.</p>
    {invalid && <p id={id + '-error'} aria-live="polite">Write a message before continuing.</p>}
  </div>;
}
`;

export function TextareaHelperExample() {
  const id = useId();
  const [message, setMessage] = useState('');
  const [invalid, setInvalid] = useState(true);
  return <div className="grid gap-3 w-full max-w-sm">
    <Label htmlFor={id}>Project message (required)</Label>
    <Textarea id={id} required value={message} aria-invalid={invalid || undefined}
      aria-describedby={`${id}-help${invalid ? ` ${id}-error` : ''}`}
      onChange={event => { setMessage(event.target.value); setInvalid(!event.target.validity.valid); }} />
    <p id={`${id}-help`}>Include the details we need to reply.</p>
    {invalid && <p id={`${id}-error`} aria-live="polite">Write a message before continuing.</p>}
  </div>;
}

export const textareaFormSource = `${imports}
import { Button } from '@/components/ui/yads-button';

export default function MessageForm() {
  const id = useId();
  const formId = id + '-form';
  const [result, setResult] = useState('');
  return <div className="grid gap-3 w-full max-w-sm">
    <form id={formId} className="grid gap-3" onReset={() => setResult('')} onSubmit={event => {
      event.preventDefault();
      setResult(JSON.stringify(Object.fromEntries(new FormData(event.currentTarget))));
    }}>
      <Label htmlFor={id}>Message (required)</Label>
      <Textarea id={id} name="message" required defaultValue="" />
      <div className="flex flex-wrap gap-4">
        <Button type="submit">Send message</Button>
        <Button type="reset">Reset form</Button>
      </div>
    </form>
    <Label htmlFor={id + '-context'}>Additional context</Label>
    <Textarea id={id + '-context'} name="context" form={formId} defaultValue="" />
    <p role="status" className="whitespace-pre-wrap break-words">{result}</p>
  </div>;
}
`;

export function TextareaFormExample() {
  const id = useId();
  const formId = `${id}-form`;
  const [result, setResult] = useState('');
  return <div className="grid gap-3 w-full max-w-sm">
    <form id={formId} className="grid gap-3" onReset={() => setResult('')} onSubmit={event => {
      event.preventDefault();
      setResult(JSON.stringify(Object.fromEntries(new FormData(event.currentTarget))));
    }}>
      <Label htmlFor={id}>Message (required)</Label>
      <Textarea id={id} name="message" required defaultValue="" />
      <div className="flex flex-wrap gap-4">
        <Button type="submit">Send message</Button>
        <Button type="reset">Reset form</Button>
      </div>
    </form>
    <Label htmlFor={`${id}-context`}>Additional context</Label>
    <Textarea id={`${id}-context`} name="context" form={formId} defaultValue="" />
    <p role="status" className="whitespace-pre-wrap break-words">{result}</p>
  </div>;
}

const customizationCss = `.message-details.message-details {
  border-width: 2px;
  border-style: dashed;
  resize: none;
}`;

export const textareaCustomizationSource = `'use client';

import { useId } from 'react';
import { Textarea } from '@/components/ui/yads-textarea';
import { Label } from '@/components/ui/yads-label';

export default function MessageDetails() {
  const id = useId();
  return <div className="grid gap-3 w-full max-w-sm">
    <style>{\`${customizationCss}\`}</style>
    <Label htmlFor={id}>Project details</Label>
    <Textarea id={id} rows={5} className="message-details" placeholder="Add context" />
  </div>;
}
`;

export function TextareaCustomizationExample() {
  const id = useId();
  return <div className="grid gap-3 w-full max-w-sm">
    <style>{customizationCss}</style>
    <Label htmlFor={id}>Project details</Label>
    <Textarea id={id} rows={5} className="message-details" placeholder="Add context" />
  </div>;
}

export function TextareaExamples() {
  return <>
    <section id="textarea-helper" tabIndex={-1} aria-labelledby="textarea-helper-title" className="space-y-4">
      <h2 id="textarea-helper-title" className="text-xl font-semibold"><a href="#textarea-helper">Helper text and errors</a></h2>
      <p>Compose Label, help and error text around the control. This application starts with an explicit error and checks native required validity as you type. Textarea does not decide when to show feedback.</p>
      <ExampleFrame source={textareaHelperSource} preview={<TextareaHelperExample />} />
    </section>
    <section id="textarea-form" tabIndex={-1} aria-labelledby="textarea-form-title" className="space-y-4">
      <h2 id="textarea-form-title" className="text-xl font-semibold"><a href="#textarea-form">Native form submission</a></h2>
      <p>Required uses browser validation. Enter inserts a newline; use the submit button to send. The additional field is outside the form but associated by its generated form ID. Reset restores both uncontrolled fields. This local demonstration sends no network request.</p>
      <ExampleFrame source={textareaFormSource} preview={<TextareaFormExample />} />
    </section>
    <section id="textarea-customization" tabIndex={-1} aria-labelledby="textarea-customization-title" className="space-y-4">
      <h2 id="textarea-customization-title" className="text-xl font-semibold"><a href="#textarea-customization">className customization</a></h2>
      <p>Supply rows to change the initial height. The default is three rows; this field uses five. A repeated class selector overrides the scoped border and resize rules without removing theme colors or focus. Long content still scrolls; there is no autosize mode.</p>
      <ExampleFrame source={textareaCustomizationSource} preview={<TextareaCustomizationExample />} />
    </section>
  </>;
}
