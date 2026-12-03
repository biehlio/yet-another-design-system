'use client';

import { useId, useState } from 'react';
import { Field, FieldGroup, FieldContent, FieldSet, FieldLegend, FieldLabel, FieldDescription, FieldError, FieldSeparator } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Button } from '@/components/ui/button';
import { ExampleFrame } from '@/components/docs/example-frame';
import { PlaygroundChoice } from '@/components/docs/playground-choice';

type Orientation = 'vertical' | 'horizontal' | 'responsive';

export function fieldPlaygroundSource(value: string, orientation: Orientation, invalid: boolean) {
  return `'use client';

import { useId, useState } from 'react';
import { Field, FieldGroup, FieldContent, FieldLabel, FieldDescription, FieldError } from '@/components/ui/yads-field';
import { Input } from '@/components/ui/yads-input';

export default function FieldEmailExample() {
  const id = useId();
  const [email, setEmail] = useState(${JSON.stringify(value)});
  return <FieldGroup>
    <Field orientation=${JSON.stringify(orientation)} data-invalid={${invalid}}>
      <FieldLabel htmlFor={id}>Email (required)</FieldLabel>
      <FieldContent>
        <Input id={id} name="email" type="email" autoComplete="email" required
          value={email} onChange={event => setEmail(event.target.value)}
          aria-invalid={${invalid} || undefined} aria-describedby={\`${'${id}'}-help${invalid ? ' ${id}-error' : ''}\`} />
        <FieldDescription id={\`${'${id}'}-help\`}>We send only account updates.</FieldDescription>
        ${invalid ? '<FieldError id={`${id}-error`}>Enter a valid email address.</FieldError>' : ''}
      </FieldContent>
    </Field>
  </FieldGroup>;
}
`;
}

export function FieldPlayground() {
  const id = useId();
  const [email, setEmail] = useState('hello@example.com');
  const [orientation, setOrientation] = useState<Orientation>('vertical');
  const [invalid, setInvalid] = useState(false);
  return <section id="field-playground" tabIndex={-1} aria-labelledby="field-playground-title" className="space-y-4">
    <h2 id="field-playground-title" className="text-xl font-semibold"><a href="#field-playground">Usage playground</a></h2>
    <p className="text-sm leading-relaxed">Edit a composed email field, change its layout, or show an explicit error. Responsive layout follows the containing FieldGroup, not the viewport. Error preview does not validate the value.</p>
    <ExampleFrame source={fieldPlaygroundSource(email, orientation, invalid)} preview={<FieldGroup>
      <Field orientation={orientation} data-invalid={invalid || undefined}>
        <FieldLabel htmlFor={id}>Email (required)</FieldLabel>
        <FieldContent>
          <Input id={id} name="email" type="email" autoComplete="email" required value={email} onChange={event => setEmail(event.target.value)} aria-invalid={invalid || undefined} aria-describedby={`${id}-help${invalid ? ` ${id}-error` : ''}`} />
          <FieldDescription id={`${id}-help`}>We send only account updates.</FieldDescription>
          {invalid && <FieldError id={`${id}-error`}>Enter a valid email address.</FieldError>}
        </FieldContent>
      </Field>
    </FieldGroup>} controls={<div className="flex flex-wrap items-center gap-4 text-sm">
      <PlaygroundChoice label="Orientation" value={orientation} options={[
        { value: 'vertical', label: 'Vertical' }, { value: 'horizontal', label: 'Horizontal' }, { value: 'responsive', label: 'Responsive' },
      ]} onValueChange={setOrientation} />
      <Button type="button" variant="outline" aria-pressed={invalid} onClick={() => setInvalid(!invalid)}>Show error</Button>
      <Button type="button" variant="ghost" onClick={() => { setEmail('hello@example.com'); setOrientation('vertical'); setInvalid(false); }}>Reset playground</Button>
    </div>} />
  </section>;
}

export const helperSource = `'use client';

import { useId, useState } from 'react';
import { Field, FieldLabel, FieldDescription, FieldError } from '@/components/ui/yads-field';
import { Input } from '@/components/ui/yads-input';

export default function FieldHelperExample() {
  const id = useId();
  const [email, setEmail] = useState('not-an-email');
  const [invalid, setInvalid] = useState(true);
  return <Field data-invalid={invalid || undefined}>
    <FieldLabel htmlFor={id}>Reply email (required)</FieldLabel>
    <Input id={id} name="email" type="email" required autoComplete="email"
      value={email} aria-invalid={invalid || undefined}
      aria-describedby={invalid ? \`\${id}-help \${id}-error\` : \`\${id}-help\`}
      onChange={event => {
        setEmail(event.target.value);
        setInvalid(!event.target.validity.valid);
      }} />
    <FieldDescription id={\`\${id}-help\`}>We only use this to reply to your message.</FieldDescription>
    {invalid && <FieldError id={\`\${id}-error\`} aria-live="polite">Enter a valid email address.</FieldError>}
  </Field>;
}
`;

export function FieldHelperExample() {
  const id = useId();
  const [email, setEmail] = useState('not-an-email');
  const [invalid, setInvalid] = useState(true);
  return <Field data-invalid={invalid || undefined}>
    <FieldLabel htmlFor={id}>Reply email (required)</FieldLabel>
    <Input id={id} name="email" type="email" required autoComplete="email"
      value={email} aria-invalid={invalid || undefined}
      aria-describedby={invalid ? `${id}-help ${id}-error` : `${id}-help`}
      onChange={event => {
        setEmail(event.target.value);
        setInvalid(!event.target.validity.valid);
      }} />
    <FieldDescription id={`${id}-help`}>We only use this to reply to your message.</FieldDescription>
    {invalid && <FieldError id={`${id}-error`} aria-live="polite">Enter a valid email address.</FieldError>}
  </Field>;
}

export const formSource = `'use client';

import { useId, useState } from 'react';
import { Field, FieldGroup, FieldContent, FieldSet, FieldLegend, FieldLabel, FieldDescription, FieldSeparator } from '@/components/ui/yads-field';
import { Input } from '@/components/ui/yads-input';
import { Textarea } from '@/components/ui/yads-textarea';
import { Checkbox } from '@/components/ui/yads-checkbox';
import { Button } from '@/components/ui/yads-button';

export default function FieldFormExample() {
  const id = useId();
  const [result, setResult] = useState('');
  return <form style={{ width: '100%', minWidth: 0 }} onSubmit={event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setResult(\`Saved locally: \${data.get('name')}; updates \${data.has('updates') ? 'on' : 'off'}; \${data.get('message')}\`);
  }} onReset={() => setResult('')}>
    <FieldGroup>
      <FieldSet aria-describedby={\`\${id}-profile-help\`}>
        <FieldLegend>Profile</FieldLegend>
        <FieldDescription id={\`\${id}-profile-help\`}>Your public name and a short introduction.</FieldDescription>
        <FieldGroup style={{ marginTop: '1rem' }}>
          <Field orientation="responsive">
            <FieldLabel htmlFor={\`\${id}-name\`}>Display name (required)</FieldLabel>
            <FieldContent>
              <Input id={\`\${id}-name\`} name="name" required defaultValue="Alex" autoComplete="nickname" />
            </FieldContent>
          </Field>
          <Field orientation="responsive">
            <FieldLabel htmlFor={\`\${id}-message\`}>Introduction</FieldLabel>
            <FieldContent>
              <Textarea id={\`\${id}-message\`} name="message" defaultValue="Hello there" aria-describedby={\`\${id}-message-help\`} />
              <FieldDescription id={\`\${id}-message-help\`}>A sentence is enough.</FieldDescription>
            </FieldContent>
          </Field>
        </FieldGroup>
      </FieldSet>
      <FieldSeparator />
      <FieldSet>
        <FieldLegend>Notifications</FieldLegend>
        <Field orientation="horizontal">
          <Checkbox id={\`\${id}-updates\`} name="updates" defaultChecked aria-describedby={\`\${id}-updates-help\`} />
          <FieldContent>
            <FieldLabel htmlFor={\`\${id}-updates\`}>Product updates</FieldLabel>
            <FieldDescription id={\`\${id}-updates-help\`}>Occasional release notes. Uncheck to opt out.</FieldDescription>
          </FieldContent>
        </Field>
      </FieldSet>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '.75rem' }}>
        <Button type="submit">Save profile</Button>
        <Button type="reset">Reset form</Button>
      </div>
      <p role="status" style={{ margin: 0, overflowWrap: 'anywhere' }}>{result}</p>
    </FieldGroup>
  </form>;
}
`;

export function FieldFormExample() {
  const id = useId();
  const [result, setResult] = useState('');
  return <form style={{ width: '100%', minWidth: 0 }} onSubmit={event => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setResult(`Saved locally: ${data.get('name')}; updates ${data.has('updates') ? 'on' : 'off'}; ${data.get('message')}`);
  }} onReset={() => setResult('')}>
    <FieldGroup>
      <FieldSet aria-describedby={`${id}-profile-help`}>
        <FieldLegend>Profile</FieldLegend>
        <FieldDescription id={`${id}-profile-help`}>Your public name and a short introduction.</FieldDescription>
        <FieldGroup style={{ marginTop: '1rem' }}>
          <Field orientation="responsive">
            <FieldLabel htmlFor={`${id}-name`}>Display name (required)</FieldLabel>
            <FieldContent>
              <Input id={`${id}-name`} name="name" required defaultValue="Alex" autoComplete="nickname" />
            </FieldContent>
          </Field>
          <Field orientation="responsive">
            <FieldLabel htmlFor={`${id}-message`}>Introduction</FieldLabel>
            <FieldContent>
              <Textarea id={`${id}-message`} name="message" defaultValue="Hello there" aria-describedby={`${id}-message-help`} />
              <FieldDescription id={`${id}-message-help`}>A sentence is enough.</FieldDescription>
            </FieldContent>
          </Field>
        </FieldGroup>
      </FieldSet>
      <FieldSeparator />
      <FieldSet>
        <FieldLegend>Notifications</FieldLegend>
        <Field orientation="horizontal">
          <Checkbox id={`${id}-updates`} name="updates" defaultChecked aria-describedby={`${id}-updates-help`} />
          <FieldContent>
            <FieldLabel htmlFor={`${id}-updates`}>Product updates</FieldLabel>
            <FieldDescription id={`${id}-updates-help`}>Occasional release notes. Uncheck to opt out.</FieldDescription>
          </FieldContent>
        </Field>
      </FieldSet>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '.75rem' }}>
        <Button type="submit">Save profile</Button>
        <Button type="reset">Reset form</Button>
      </div>
      <p role="status" style={{ margin: 0, overflowWrap: 'anywhere' }}>{result}</p>
    </FieldGroup>
  </form>;
}

export const customizationSource = `'use client';

import { useId } from 'react';
import { Field, FieldGroup, FieldLabel, FieldDescription } from '@/components/ui/yads-field';
import { Input } from '@/components/ui/yads-input';

export default function FieldCustomExample() {
  const id = useId();
  return <FieldGroup className="compactFields">
    <style>{\`.compactFields.compactFields { gap: .75rem; }
.compactFields .accentLabel.accentLabel { text-decoration: underline; text-underline-offset: .25em; }\`}</style>
    <Field>
      <FieldLabel className="accentLabel" htmlFor={id}>Project name</FieldLabel>
      <Input id={id} name="project" aria-describedby={\`\${id}-help\`} />
      <FieldDescription id={\`\${id}-help\`}>Use a name your team recognizes.</FieldDescription>
    </Field>
  </FieldGroup>;
}
`;

export function FieldCustomExample() {
  const id = useId();
  return <FieldGroup className="compactFields">
    <style>{`.compactFields.compactFields { gap: .75rem; }
.compactFields .accentLabel.accentLabel { text-decoration: underline; text-underline-offset: .25em; }`}</style>
    <Field>
      <FieldLabel className="accentLabel" htmlFor={id}>Project name</FieldLabel>
      <Input id={id} name="project" aria-describedby={`${id}-help`} />
      <FieldDescription id={`${id}-help`}>Use a name your team recognizes.</FieldDescription>
    </Field>
  </FieldGroup>;
}

export function FieldExamples() {
  return <>
    <section id="field-helper" tabIndex={-1} aria-labelledby="field-helper-title" className="space-y-4">
      <h2 id="field-helper-title" className="text-xl font-semibold"><a href="#field-helper">Helper text and errors</a></h2>
      <p className="text-sm leading-relaxed">FieldError presents your message; it does not validate or connect itself. This controlled example starts invalid and uses native email validity while typing. Keep help attached when the error clears.</p>
      <ExampleFrame source={helperSource} preview={<FieldHelperExample />} />
    </section>
    <section id="field-form" tabIndex={-1} aria-labelledby="field-form-title" className="space-y-4">
      <h2 id="field-form-title" className="text-xl font-semibold"><a href="#field-form">Fieldsets and native forms</a></h2>
      <p className="text-sm leading-relaxed">A native fieldset and legend name each related group. Responsive fields stack below 32rem of group width; a horizontal checkbox keeps its label beside it. Submit uses FormData and native required validation, and reset restores uncontrolled defaults. Nothing is sent to a server.</p>
      <ExampleFrame source={formSource} preview={<FieldFormExample />} />
    </section>
    <section id="field-customization" tabIndex={-1} aria-labelledby="field-customization-title" className="space-y-4">
      <h2 id="field-customization-title" className="text-xl font-semibold"><a href="#field-customization">className customization</a></h2>
      <p className="text-sm leading-relaxed">Use ordinary scoped recipe CSS or inline styles on any part. This complete recipe changes spacing and label decoration, without replacing control focus rings or error colors.</p>
      <ExampleFrame source={customizationSource} preview={<FieldCustomExample />} />
    </section>
  </>;
}
