'use client';

import { useId, useState } from 'react';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { ExampleFrame } from '@/components/docs/example-frame';
import { PlaygroundChoice } from '@/components/docs/playground-choice';

type GroupState = 'enabled' | 'disabled' | 'invalid';
type Orientation = 'vertical' | 'horizontal';
const fieldClass = 'grid w-full max-w-md gap-3';
const rowClass = 'flex min-h-11 items-center gap-3';

function DeliveryChoices({ id }: { id: string }) {
  return <>
    <div className={rowClass}><RadioGroupItem id={`${id}-standard`} value="standard" /><Label htmlFor={`${id}-standard`}>Standard</Label></div>
    <div className={rowClass}><RadioGroupItem id={`${id}-express`} value="express" /><Label htmlFor={`${id}-express`}>Express</Label></div>
    <div className={rowClass}><RadioGroupItem id={`${id}-priority`} value="priority" disabled /><Label htmlFor={`${id}-priority`}>Priority (unavailable)</Label></div>
  </>;
}

const imports = `'use client';

import { useId, useState } from 'react';
import { RadioGroup, RadioGroupItem } from '@/components/ui/yads-radio-group';
import { Label } from '@/components/ui/yads-label';
`;
const sharedSource = `const fieldClass = 'grid w-full max-w-md gap-3';
const rowClass = 'flex min-h-11 items-center gap-3';

function DeliveryChoices({ id }: { id: string }) {
  return <>
    <div className={rowClass}><RadioGroupItem id={\`\${id}-standard\`} value="standard" /><Label htmlFor={\`\${id}-standard\`}>Standard</Label></div>
    <div className={rowClass}><RadioGroupItem id={\`\${id}-express\`} value="express" /><Label htmlFor={\`\${id}-express\`}>Express</Label></div>
    <div className={rowClass}><RadioGroupItem id={\`\${id}-priority\`} value="priority" disabled /><Label htmlFor={\`\${id}-priority\`}>Priority (unavailable)</Label></div>
  </>;
}
`;

export function radioGroupPlaygroundSource(value: string, orientation: Orientation, state: GroupState) {
  return `${imports}
${sharedSource}
export default function DeliveryExample() {
  const id = useId();
  const [value, setValue] = useState(${JSON.stringify(value)});
  return <div className={fieldClass}>
    <p id={\`\${id}-label\`}>Delivery speed</p>
    <RadioGroup aria-labelledby={\`\${id}-label\`} value={value} onValueChange={setValue}
      orientation=${JSON.stringify(orientation)}${state === 'disabled' ? ' disabled' : ''}${state === 'invalid' ? '\n      aria-invalid="true" aria-describedby={`${id}-error`}' : ''}>
      <DeliveryChoices id={id} />
    </RadioGroup>
    ${state === 'invalid' ? '<p id={`${id}-error`}>This delivery speed is not available for your address.</p>' : ''}
  </div>;
}
`;
}

export function RadioGroupPlayground() {
  const id = useId();
  const [value, setValue] = useState('standard');
  const [orientation, setOrientation] = useState<Orientation>('vertical');
  const [state, setState] = useState<GroupState>('enabled');
  return <section id="radio-group-playground" tabIndex={-1} aria-labelledby="radio-group-playground-title" className="space-y-4">
    <h2 id="radio-group-playground-title" className="text-xl font-semibold"><a href="#radio-group-playground">Usage playground</a></h2>
    <p>Choose one delivery speed. Try arrow keys and Space, change orientation, or preview disabled and explicitly invalid states. Priority is unavailable in every preview.</p>
    <ExampleFrame source={radioGroupPlaygroundSource(value, orientation, state)} preview={<div className={fieldClass}>
      <p id={`${id}-label`}>Delivery speed</p>
      <RadioGroup aria-labelledby={`${id}-label`} value={value} onValueChange={setValue} orientation={orientation} disabled={state === 'disabled'} aria-invalid={state === 'invalid' || undefined} aria-describedby={state === 'invalid' ? `${id}-error` : undefined}>
        <DeliveryChoices id={id} />
      </RadioGroup>
      {state === 'invalid' && <p id={`${id}-error`}>This delivery speed is not available for your address.</p>}
    </div>} controls={<div className="flex flex-wrap items-center gap-4 text-sm">
      <Label className="grid gap-2">Orientation<PlaygroundChoice label="Orientation" value={orientation} options={['vertical', 'horizontal']} onValueChange={setOrientation} /></Label>
      <Label className="grid gap-2">Group state<PlaygroundChoice label="Group state" value={state} options={['enabled', 'disabled', 'invalid']} onValueChange={setState} /></Label>
      <Button type="button" variant="ghost" onClick={() => { setValue('standard'); setOrientation('vertical'); setState('enabled'); }}>Reset playground</Button>
    </div>} />
  </section>;
}

export const helperSource = `${imports}
${sharedSource}
export default function DeliveryHelpExample() {
  const id = useId();
  const [value, setValue] = useState('');
  const invalid = value === '';
  return <div className={fieldClass}>
    <p id={\`\${id}-label\`}>Delivery speed (required)</p>
    <RadioGroup aria-labelledby={\`\${id}-label\`} required value={value} onValueChange={setValue}
      aria-invalid={invalid || undefined}
      aria-describedby={invalid ? \`\${id}-help \${id}-error\` : \`\${id}-help\`}>
      <DeliveryChoices id={id} />
    </RadioGroup>
    <p id={\`\${id}-help\`}>Standard arrives in 3–5 working days; Express in 1–2.</p>
    {invalid && <p id={\`\${id}-error\`} aria-live="polite">Choose a delivery speed.</p>}
  </div>;
}
`;

export function RadioGroupHelperExample() {
  const id = useId();
  const [value, setValue] = useState('');
  const invalid = value === '';
  return <div className={fieldClass}>
    <p id={`${id}-label`}>Delivery speed (required)</p>
    <RadioGroup aria-labelledby={`${id}-label`} required value={value} onValueChange={setValue} aria-invalid={invalid || undefined} aria-describedby={invalid ? `${id}-help ${id}-error` : `${id}-help`}>
      <DeliveryChoices id={id} />
    </RadioGroup>
    <p id={`${id}-help`}>Standard arrives in 3–5 working days; Express in 1–2.</p>
    {invalid && <p id={`${id}-error`} aria-live="polite">Choose a delivery speed.</p>}
  </div>;
}

export const formSource = `${imports}import { Button } from '@/components/ui/yads-button';

${sharedSource}
export default function DeliveryFormExample() {
  const id = useId();
  const [result, setResult] = useState('');
  return <form className={fieldClass} onSubmit={event => {
    event.preventDefault();
    setResult(\`Submitted locally: \${new FormData(event.currentTarget).get('delivery')}\`);
  }} onReset={() => setResult('')}>
    <p id={\`\${id}-label\`}>Delivery speed (required)</p>
    <RadioGroup name="delivery" required defaultValue="standard" aria-labelledby={\`\${id}-label\`}>
      <DeliveryChoices id={id} />
    </RadioGroup>
    <div className="flex flex-wrap gap-4"><Button type="submit">Save delivery</Button><Button type="reset">Reset form</Button></div>
    <p role="status">{result}</p>
  </form>;
}
`;

export function RadioGroupFormExample() {
  const id = useId();
  const [result, setResult] = useState('');
  return <form className={fieldClass} onSubmit={event => {
    event.preventDefault();
    setResult(`Submitted locally: ${new FormData(event.currentTarget).get('delivery')}`);
  }} onReset={() => setResult('')}>
    <p id={`${id}-label`}>Delivery speed (required)</p>
    <RadioGroup name="delivery" required defaultValue="standard" aria-labelledby={`${id}-label`}><DeliveryChoices id={id} /></RadioGroup>
    <div className="flex flex-wrap gap-4"><Button type="submit">Save delivery</Button><Button type="reset">Reset form</Button></div>
    <p role="status">{result}</p>
  </form>;
}

export const customizationSource = `'use client';

import { useId } from 'react';
import { RadioGroup, RadioGroupItem } from '@/components/ui/yads-radio-group';
import { Label } from '@/components/ui/yads-label';

export default function CustomRadioExample() {
  const id = useId();
  return <div className="grid w-full max-w-md gap-3">
    <style>{\`.deliveryRadio.deliveryRadio { width: 1.5rem; height: 1.5rem; border-width: 2px; }\`}</style>
    <p id={\`\${id}-label\`}>Receipt format</p>
    <RadioGroup defaultValue="digital" aria-labelledby={\`\${id}-label\`}>
      <div className="flex min-h-11 items-center gap-3"><RadioGroupItem className="deliveryRadio" id={\`\${id}-digital\`} value="digital" /><Label htmlFor={\`\${id}-digital\`}>Digital</Label></div>
      <div className="flex min-h-11 items-center gap-3"><RadioGroupItem className="deliveryRadio" id={\`\${id}-paper\`} value="paper" /><Label htmlFor={\`\${id}-paper\`}>Paper</Label></div>
    </RadioGroup>
  </div>;
}
`;

export function RadioGroupCustomizationExample() {
  const id = useId();
  return <div className={fieldClass}>
    <style>{`.deliveryRadio.deliveryRadio { width: 1.5rem; height: 1.5rem; border-width: 2px; }`}</style>
    <p id={`${id}-label`}>Receipt format</p>
    <RadioGroup defaultValue="digital" aria-labelledby={`${id}-label`}>
      <div className={rowClass}><RadioGroupItem className="deliveryRadio" id={`${id}-digital`} value="digital" /><Label htmlFor={`${id}-digital`}>Digital</Label></div>
      <div className={rowClass}><RadioGroupItem className="deliveryRadio" id={`${id}-paper`} value="paper" /><Label htmlFor={`${id}-paper`}>Paper</Label></div>
    </RadioGroup>
  </div>;
}

export function RadioGroupExamples() {
  return <>
    <section id="radio-group-helper" tabIndex={-1} aria-labelledby="radio-group-helper-title" className="space-y-4">
      <h2 id="radio-group-helper-title" className="text-xl font-semibold"><a href="#radio-group-helper">Helper text and errors</a></h2>
      <p>Name the group with aria-labelledby and each item with an external label. Connect help and errors using aria-describedby on the group. This application-owned example starts with an error and removes it when you choose; the primitive generates no feedback.</p>
      <ExampleFrame source={helperSource} preview={<RadioGroupHelperExample />} />
    </section>
    <section id="radio-group-form" tabIndex={-1} aria-labelledby="radio-group-form-title" className="space-y-4">
      <h2 id="radio-group-form-title" className="text-xl font-semibold"><a href="#radio-group-form">Native form submission</a></h2>
      <p>Uncontrolled defaultValue, required and name work with Radix’s internal native radio inputs. Only the enabled selected value enters FormData. A required group with no selection blocks browser submission. This local demo sends no request.</p>
      <p>Reset restores Standard and clears the result. Verified with Radix 1.5.1: native form reset restores the group’s initial value, including an explicitly form-associated external group. Controlled groups must accept onValueChange updates; this wrapper adds no reset logic.</p>
      <ExampleFrame source={formSource} preview={<RadioGroupFormExample />} />
    </section>
    <section id="radio-group-customization" tabIndex={-1} aria-labelledby="radio-group-customization-title" className="space-y-4">
      <h2 id="radio-group-customization-title" className="text-xl font-semibold"><a href="#radio-group-customization">className customization</a></h2>
      <p>Increase the circular target and border using ordinary CSS. Keep the dot, theme colors, disabled treatment and focus ring. className and style pass through independently on the group and item; the copied module includes the recipe CSS.</p>
      <ExampleFrame source={customizationSource} preview={<RadioGroupCustomizationExample />} />
    </section>
  </>;
}
