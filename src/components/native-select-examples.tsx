'use client';

import { useId, useState } from 'react';
import { NativeSelect } from "@/components/ui/native-select";
import { Label } from "@/components/ui/label";
import { Button } from '@/components/ui/button';
import { ExampleFrame } from '@/components/docs/example-frame';
import { PlaygroundChoice } from '@/components/docs/playground-choice';

const fieldClass = 'grid gap-3 w-full max-w-sm';

export const helperSource = `'use client';

import { useId, useState } from 'react';
import { NativeSelect } from "@/components/ui/yads-native-select";
import { Label } from "@/components/ui/yads-label";

const fieldClass = 'grid gap-3 w-full max-w-sm';

export default function NativeSelectHelperExample() {
  const id = useId();
  const [role, setRole] = useState('');
  const [invalid, setInvalid] = useState(true);
  return <div className={fieldClass}>
    <Label htmlFor={id}>Role (required)</Label>
    <NativeSelect id={id} name="role" required value={role}
      aria-invalid={invalid || undefined}
      aria-describedby={invalid ? \`\${id}-help \${id}-error\` : \`\${id}-help\`}
      onChange={event => { setRole(event.target.value); setInvalid(!event.target.validity.valid); }}>
      <option value="">Choose a role</option>
      <option value="editor">Editor</option><option value="viewer">Viewer</option>
    </NativeSelect>
    <p id={\`\${id}-help\`}>Choose the access needed for this project.</p>
    {invalid && <p id={\`\${id}-error\`} aria-live="polite">Choose a role.</p>}
  </div>;
}
`;

export function NativeSelectHelperExample() {
  const id = useId();
  const [role, setRole] = useState('');
  const [invalid, setInvalid] = useState(true);
  return <div className={fieldClass}>
    <Label htmlFor={id}>Role (required)</Label>
    <NativeSelect id={id} name="role" required value={role}
      aria-invalid={invalid || undefined}
      aria-describedby={invalid ? `${id}-help ${id}-error` : `${id}-help`}
      onChange={event => { setRole(event.target.value); setInvalid(!event.target.validity.valid); }}>
      <option value="">Choose a role</option>
      <option value="editor">Editor</option><option value="viewer">Viewer</option>
    </NativeSelect>
    <p id={`${id}-help`}>Choose the access needed for this project.</p>
    {invalid && <p id={`${id}-error`} aria-live="polite">Choose a role.</p>}
  </div>;
}

export const groupsSource = `'use client';

import { useId } from 'react';
import { NativeSelect } from "@/components/ui/yads-native-select";
import { Label } from "@/components/ui/yads-label";

const fieldClass = 'grid gap-3 w-full max-w-sm';

export default function NativeSelectGroupsExample() {
  const id = useId();
  return <div className={fieldClass}>
    <Label htmlFor={id}>Department</Label>
    <NativeSelect id={id} name="department" defaultValue="engineering" aria-describedby={\`\${id}-help\`}>
      <optgroup label="Product">
        <option value="design">Design</option><option value="engineering">Engineering</option>
        <option value="security" disabled>Security (unavailable)</option>
      </optgroup>
      <optgroup label="Operations" disabled><option value="finance">Finance</option><option value="support">Support</option></optgroup>
    </NativeSelect>
    <p id={\`\${id}-help\`}>Security and Operations are not accepting requests.</p>
  </div>;
}
`;

export function NativeSelectGroupsExample() {
  const id = useId();
  return <div className={fieldClass}>
    <Label htmlFor={id}>Department</Label>
    <NativeSelect id={id} name="department" defaultValue="engineering" aria-describedby={`${id}-help`}>
      <optgroup label="Product">
        <option value="design">Design</option><option value="engineering">Engineering</option>
        <option value="security" disabled>Security (unavailable)</option>
      </optgroup>
      <optgroup label="Operations" disabled><option value="finance">Finance</option><option value="support">Support</option></optgroup>
    </NativeSelect>
    <p id={`${id}-help`}>Security and Operations are not accepting requests.</p>
  </div>;
}

export const formSource = `'use client';

import { useId, useState } from 'react';
import { NativeSelect } from "@/components/ui/yads-native-select";
import { Label } from "@/components/ui/yads-label";
import { Button } from '@/components/ui/yads-button';

const fieldClass = 'grid gap-3 w-full max-w-sm';

export default function NativeSelectFormExample() {
  const id = useId();
  const [result, setResult] = useState('');
  return <form className={fieldClass} onSubmit={event => {
    event.preventDefault();
    setResult(\`Submitted locally: \${new FormData(event.currentTarget).get('priority')}\`);
  }} onReset={() => setResult('')}>
    <Label htmlFor={id}>Priority (required)</Label>
    <NativeSelect id={id} name="priority" required defaultValue="normal">
      <option value="">Choose a priority</option><option value="normal">Normal</option><option value="high">High</option>
    </NativeSelect>
    <div className="flex flex-wrap gap-4"><Button type="submit">Save priority</Button><Button type="reset">Reset form</Button></div>
    <p role="status">{result}</p>
  </form>;
}
`;

export function NativeSelectFormExample() {
  const id = useId();
  const [result, setResult] = useState('');
  return <form className={fieldClass} onSubmit={event => {
    event.preventDefault();
    setResult(`Submitted locally: ${new FormData(event.currentTarget).get('priority')}`);
  }} onReset={() => setResult('')}>
    <Label htmlFor={id}>Priority (required)</Label>
    <NativeSelect id={id} name="priority" required defaultValue="normal">
      <option value="">Choose a priority</option><option value="normal">Normal</option><option value="high">High</option>
    </NativeSelect>
    <div className="flex flex-wrap gap-4"><Button type="submit">Save priority</Button><Button type="reset">Reset form</Button></div>
    <p role="status">{result}</p>
  </form>;
}

export const multipleSource = `'use client';

import { useId, useState } from 'react';
import { NativeSelect } from "@/components/ui/yads-native-select";
import { Label } from "@/components/ui/yads-label";
import { Button } from '@/components/ui/yads-button';

const fieldClass = 'grid gap-3 w-full max-w-sm';

export default function NativeSelectMultipleExample() {
  const id = useId();
  const [result, setResult] = useState('');
  return <form className={fieldClass} onSubmit={event => {
    event.preventDefault();
    setResult(new FormData(event.currentTarget).getAll('topics').join(', '));
  }} onReset={() => setResult('')}>
    <Label htmlFor={id}>Topics</Label>
    <NativeSelect id={id} name="topics" multiple size={4} defaultValue={['design']} aria-describedby={\`\${id}-help\`}>
      <option value="design">Design</option><option value="engineering">Engineering</option>
      <option value="research">Research</option><option value="support" disabled>Support (unavailable)</option>
    </NativeSelect>
    <p id={\`\${id}-help\`}>Choose one or more. Use your platform’s modifier keys to select several options; touch selection varies by browser.</p>
    <div className="flex flex-wrap gap-4"><Button type="submit">Show topics</Button><Button type="reset">Reset topics</Button></div>
    <p role="status">{result}</p>
  </form>;
}
`;

export function NativeSelectMultipleExample() {
  const id = useId();
  const [result, setResult] = useState('');
  return <form className={fieldClass} onSubmit={event => {
    event.preventDefault();
    setResult(new FormData(event.currentTarget).getAll('topics').join(', '));
  }} onReset={() => setResult('')}>
    <Label htmlFor={id}>Topics</Label>
    <NativeSelect id={id} name="topics" multiple size={4} defaultValue={['design']} aria-describedby={`${id}-help`}>
      <option value="design">Design</option><option value="engineering">Engineering</option>
      <option value="research">Research</option><option value="support" disabled>Support (unavailable)</option>
    </NativeSelect>
    <p id={`${id}-help`}>Choose one or more. Use your platform’s modifier keys to select several options; touch selection varies by browser.</p>
    <div className="flex flex-wrap gap-4"><Button type="submit">Show topics</Button><Button type="reset">Reset topics</Button></div>
    <p role="status">{result}</p>
  </form>;
}

export const customizationSource = `'use client';

import { useId } from 'react';
import { NativeSelect } from "@/components/ui/yads-native-select";
import { Label } from "@/components/ui/yads-label";

const fieldClass = 'grid gap-3 w-full max-w-sm';

export default function NativeSelectCustomizationExample() {
  const id = useId();
  return <div className={fieldClass}>
    <style>{\`.departmentSelect.departmentSelect { border-style: dashed; border-width: 2px; }\`}</style>
    <Label htmlFor={id}>Office</Label>
    <NativeSelect id={id} name="office" className="departmentSelect" defaultValue="remote">
      <option value="remote">Remote</option><option value="onsite">On site</option>
    </NativeSelect>
  </div>;
}
`;

export function NativeSelectCustomizationExample() {
  const id = useId();
  return <div className={fieldClass}>
    <style>{`.departmentSelect.departmentSelect { border-style: dashed; border-width: 2px; }`}</style>
    <Label htmlFor={id}>Office</Label>
    <NativeSelect id={id} name="office" className="departmentSelect" defaultValue="remote">
      <option value="remote">Remote</option><option value="onsite">On site</option>
    </NativeSelect>
  </div>;
}

type FieldState = 'enabled' | 'disabled' | 'invalid';

export function nativeSelectPlaygroundSource(value: string, state: FieldState) {
  return `'use client';

import { useId, useState } from 'react';
import { NativeSelect } from "@/components/ui/yads-native-select";
import { Label } from "@/components/ui/yads-label";

export default function StatusExample() {
  const id = useId();
  const [status, setStatus] = useState(${JSON.stringify(value)});
  return <div className="grid gap-3 w-full max-w-sm">
    <Label htmlFor={id}>Status</Label>
    <NativeSelect id={id} name="status" value={status} onChange={event => setStatus(event.target.value)}${state === 'disabled' ? ' disabled' : state === 'invalid' ? ' aria-invalid="true" aria-describedby={`${id}-error`}' : ''}>
      <option value="todo">To do</option><option value="doing">In progress</option><option value="done">Done</option>
    </NativeSelect>
    ${state === 'invalid' ? '<p id={`${id}-error`}>Choose an available status.</p>' : ''}
  </div>;
}
`;
}

export function NativeSelectPlayground() {
  const id = useId();
  const [status, setStatus] = useState('todo');
  const [state, setState] = useState<FieldState>('enabled');
  return <section id="native-select-playground" tabIndex={-1} aria-labelledby="native-select-playground-title" className="space-y-4">
    <h2 id="native-select-playground-title" className="text-xl font-semibold"><a href="#native-select-playground">Usage playground</a></h2>
    <p className="text-sm leading-relaxed">Choose a status in a controlled native select. Preview disabled or explicit invalid presentation; your application owns the value and validation.</p>
    <ExampleFrame source={nativeSelectPlaygroundSource(status, state)} preview={<div className={fieldClass}>
      <Label htmlFor={id}>Status</Label>
      <NativeSelect id={id} name="status" value={status} onChange={event => setStatus(event.target.value)} disabled={state === 'disabled'} aria-invalid={state === 'invalid' || undefined} aria-describedby={state === 'invalid' ? `${id}-error` : undefined}>
        <option value="todo">To do</option><option value="doing">In progress</option><option value="done">Done</option>
      </NativeSelect>
      {state === 'invalid' && <p id={`${id}-error`}>Choose an available status.</p>}
    </div>} controls={<div className="flex flex-wrap items-center gap-4 text-sm">
      <Label className="flex flex-wrap items-center gap-2">Field state
        <PlaygroundChoice label="Field state" value={state} options={[{ value: 'enabled', label: 'Enabled' }, { value: 'disabled', label: 'Disabled' }, { value: 'invalid', label: 'Invalid' }]} onValueChange={setState} />
      </Label>
      <Button type="button" variant="ghost" onClick={() => { setStatus('todo'); setState('enabled'); }}>Reset playground</Button>
    </div>} />
  </section>;
}

export function NativeSelectExamples() {
  return <>
    <section id="native-select-groups" tabIndex={-1} aria-labelledby="native-select-groups-title" className="space-y-4">
      <h2 id="native-select-groups-title" className="text-xl font-semibold"><a href="#native-select-groups">Groups and disabled options</a></h2>
      <p className="text-sm leading-relaxed">Compose native option and optgroup elements. Disable the whole select, individual options or groups; explain unavailable choices nearby. The browser owns the popup and may style it differently on each OS.</p>
      <ExampleFrame source={groupsSource} preview={<NativeSelectGroupsExample />} />
    </section>
    <section id="native-select-helper" tabIndex={-1} aria-labelledby="native-select-helper-title" className="space-y-4">
      <h2 id="native-select-helper-title" className="text-xl font-semibold"><a href="#native-select-helper">Helper text and errors</a></h2>
      <p className="text-sm leading-relaxed">Connect helper and error IDs with aria-describedby. This example starts invalid and checks native required validity on change; the application decides when to show feedback. aria-invalid alone does not block submission.</p>
      <ExampleFrame source={helperSource} preview={<NativeSelectHelperExample />} />
    </section>
    <section id="native-select-form" tabIndex={-1} aria-labelledby="native-select-form-title" className="space-y-4">
      <h2 id="native-select-form-title" className="text-xl font-semibold"><a href="#native-select-form">Native form submission</a></h2>
      <p className="text-sm leading-relaxed">An uncontrolled defaultValue, required validation, name/FormData and browser reset. This local demo reports a result without sending a request. The empty first option is a native required placeholder, not a custom placeholder API.</p>
      <ExampleFrame source={formSource} preview={<NativeSelectFormExample />} />
    </section>
    <section id="native-select-multiple" tabIndex={-1} aria-labelledby="native-select-multiple-title" className="space-y-4">
      <h2 id="native-select-multiple-title" className="text-xl font-semibold"><a href="#native-select-multiple">Native size and multiple</a></h2>
      <p className="text-sm leading-relaxed">size remains the native numeric row count, not a custom visual variant. multiple uses an array defaultValue and repeated FormData entries (getAll). Listboxes omit the decorative dropdown chevron.</p>
      <ExampleFrame source={multipleSource} preview={<NativeSelectMultipleExample />} />
    </section>
    <section id="native-select-customization" tabIndex={-1} aria-labelledby="native-select-customization-title" className="space-y-4">
      <h2 id="native-select-customization-title" className="text-xl font-semibold"><a href="#native-select-customization">className customization</a></h2>
      <p className="text-sm leading-relaxed">Add ordinary CSS with sufficient specificity. This border recipe preserves scoped light/dark colors, invalid styling and keyboard focus. className and style reach the select itself. The copied module includes the recipe CSS.</p>
      <ExampleFrame source={customizationSource} preview={<NativeSelectCustomizationExample />} />
    </section>
  </>;
}
