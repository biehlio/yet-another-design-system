'use client';

import { useId, useState } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { ExampleFrame } from '@/components/docs/example-frame';
import { PlaygroundChoice } from '@/components/docs/playground-choice';

type FieldState = 'editable' | 'disabled' | 'readOnly' | 'invalid';
const initialMessage = 'Tell us about your project.\nInclude any useful details.';

// Keep arbitrary reader text literal in the copied JavaScript expression.
function jsxString(value: string) {
  return JSON.stringify(value).replace(/</g, '\\u003c').replace(/>/g, '\\u003e')
    .replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029');
}

export function textareaPlaygroundSource(value: string, state: FieldState) {
  return `'use client';

import { useId, useState } from 'react';
import { Textarea } from '@/components/ui/yads-textarea';
import { Label } from '@/components/ui/yads-label';

export default function MessageExample() {
  const id = useId();
  const [message, setMessage] = useState(${jsxString(value)});
  return (
    <div className="grid gap-3 w-full max-w-sm">
      <Label htmlFor={id}>Message</Label>
      <Textarea id={id} name="message" placeholder="Write a message"
        value={message} onChange={event => setMessage(event.target.value)}${state === 'disabled' ? '\n        disabled' : state === 'readOnly' ? '\n        readOnly' : state === 'invalid' ? '\n        aria-invalid="true" aria-describedby={id + "-error"}' : ''} />${state === 'invalid' ? '\n      <p id={id + "-error"}>Explain what needs correcting.</p>' : ''}
    </div>
  );
}
`;
}

export function TextareaPlayground() {
  const id = useId();
  const [message, setMessage] = useState(initialMessage);
  const [state, setState] = useState<FieldState>('editable');
  return <section id="textarea-playground" tabIndex={-1} aria-labelledby={`${id}-title`} className="min-w-0 space-y-4">
    <h2 id={`${id}-title`} className="text-xl font-semibold"><a href="#textarea-playground">Usage playground</a></h2>
    <p className="text-sm leading-relaxed">Write a multiline message. Three rows and vertical resizing are the defaults; long content scrolls without automatically growing. The invalid state demonstrates presentation, not validation.</p>
    <ExampleFrame source={textareaPlaygroundSource(message, state)} preview={
      <div className="grid gap-3 w-full max-w-sm">
        <Label htmlFor={id}>Message</Label>
        <Textarea id={id} name="message" placeholder="Write a message" value={message} onChange={event => setMessage(event.target.value)}
          disabled={state === 'disabled'} readOnly={state === 'readOnly'}
          aria-invalid={state === 'invalid' || undefined} aria-describedby={state === 'invalid' ? `${id}-error` : undefined} />
        {state === 'invalid' && <p id={`${id}-error`}>Explain what needs correcting.</p>}
      </div>
    } controls={<div className="flex flex-wrap items-center gap-4 text-sm">
      <Label>Field state
        <PlaygroundChoice label="Field state" value={state}
          options={[{ value: 'editable', label: 'Editable' }, { value: 'disabled', label: 'Disabled' },
            { value: 'readOnly', label: 'Read only' }, { value: 'invalid', label: 'Invalid' }]}
          onValueChange={setState} />
      </Label>
      <Button type="button" variant="ghost" onClick={() => { setMessage(initialMessage); setState('editable'); }}>Reset playground</Button>
    </div>} />
  </section>;
}
