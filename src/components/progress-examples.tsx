'use client';

import { useId, useState } from 'react';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { ExampleFrame } from '@/components/docs/example-frame';
import { PlaygroundChoice } from '@/components/docs/playground-choice';

const layout = { display: 'grid', gap: '.75rem', width: '100%', maxWidth: '24rem', minWidth: 0 } as const;
const imports = `'use client';

import { useId, useState } from 'react';
import { Progress } from "@/components/ui/yads-progress";
`;
const layoutSource = `const layout = { display: 'grid', gap: '.75rem', width: '100%', maxWidth: '24rem', minWidth: 0 } as const;`;

export function progressPlaygroundSource(value: number | null, max: number) {
  return `${imports}
${layoutSource}

export default function CompletionExample() {
  const id = useId();
  const [value, setValue] = useState<number | null>(${value === null ? 'null' : value});
  const max = ${max};
  return <div style={layout}>
    <span id={id}>Review completion</span>
    <Progress value={value} max={max} aria-labelledby={id} />
    <p>{value === null ? 'Amount unknown' : \`\${value} of \${max} reviewed\`}</p>
    <button type="button" onClick={() => setValue(current => current === null ? 0 : Math.min(max, current + max / 10))}>Advance example</button>
  </div>;
}
`;
}

export function ProgressPlayground() {
  const id = useId();
  const [value, setValue] = useState<number | null>(40);
  const [max, setMax] = useState(100);
  const state = value === null ? 'indeterminate' : value === 0 ? 'zero' : value === max ? 'complete' : 'partial';
  return <section id="progress-playground" tabIndex={-1} aria-labelledby="progress-playground-title" className="space-y-4">
    <h2 id="progress-playground-title" className="text-xl font-semibold"><a href="#progress-playground">Usage playground</a></h2>
    <p className="text-sm leading-relaxed">Change a local example value or its maximum. Advance example adds one tenth of the maximum; it does not start an upload, request or background task.</p>
    <ExampleFrame source={progressPlaygroundSource(value, max)} preview={<div style={layout}>
      <span id={id}>Review completion</span>
      <Progress value={value} max={max} aria-labelledby={id} />
      <p>{value === null ? 'Amount unknown' : `${value} of ${max} reviewed`}</p>
      <Button type="button" onClick={() => setValue(current => current === null ? 0 : Math.min(max, current + max / 10))}>Advance example</Button>
    </div>} controls={<div className="flex flex-wrap items-center gap-4 text-sm">
      <label className="flex flex-wrap items-center gap-2">Value
        <PlaygroundChoice label="Value" value={state} options={[{ value: 'zero', label: 'Zero' }, { value: 'partial', label: 'Partial' }, { value: 'complete', label: 'Complete' }, { value: 'indeterminate', label: 'Indeterminate' }]}
          onValueChange={next => setValue(next === 'indeterminate' ? null : next === 'zero' ? 0 : next === 'complete' ? max : max * .4)} />
      </label>
      <label className="flex flex-wrap items-center gap-2">Maximum
        <PlaygroundChoice label="Maximum" value={String(max)} options={[{ value: '100', label: '100' }, { value: '8', label: '8 items' }]}
          onValueChange={next => { const maximum = Number(next); setValue(current => current === null ? null : current / max * maximum); setMax(maximum); }} />
      </label>
      <Button type="button" variant="ghost" onClick={() => { setValue(40); setMax(100); }}>Reset playground</Button>
    </div>} />
  </section>;
}

export const valuesSource = `${imports}
${layoutSource}

export default function ValuesExample() {
  const id = useId();
  return <div style={layout}>
    {[0, 3, 8].map(value => <div key={value} style={layout}>
      <span id={\`\${id}-\${value}\`}>{value} of 8 chapters reviewed</span>
      <Progress value={value} max={8} aria-labelledby={\`\${id}-\${value}\`}
        getValueLabel={(current, max) => \`\${current} of \${max} chapters\`} />
    </div>)}
  </div>;
}
`;
export function ProgressValuesExample() {
  const id = useId();
  return <div style={layout}>{[0, 3, 8].map(value => <div key={value} style={layout}>
    <span id={`${id}-${value}`}>{value} of 8 chapters reviewed</span>
    <Progress value={value} max={8} aria-labelledby={`${id}-${value}`} getValueLabel={(current, max) => `${current} of ${max} chapters`} />
  </div>)}</div>;
}

export const indeterminateSource = `${imports}
${layoutSource}

export default function UnknownAmountExample() {
  const id = useId();
  return <div style={layout}>
    <span id={id}>Index preparation</span>
    <Progress value={null} aria-labelledby={id} aria-describedby={\`\${id}-help\`} />
    <p id={\`\${id}-help\`}>Example of an unknown amount of work; no task is running.</p>
  </div>;
}
`;
export function ProgressIndeterminateExample() {
  const id = useId();
  return <div style={layout}>
    <span id={id}>Index preparation</span>
    <Progress value={null} aria-labelledby={id} aria-describedby={`${id}-help`} />
    <p id={`${id}-help`}>Example of an unknown amount of work; no task is running.</p>
  </div>;
}

export const customizationSource = `${imports}
${layoutSource}

export default function CustomProgressExample() {
  const id = useId();
  return <div style={layout}>
    <style>{\`.chapterProgress.chapterProgress { height: .875rem; max-width: 18rem; }\`}</style>
    <span id={id}>Chapter review</span>
    <Progress value={60} className="chapterProgress" aria-labelledby={id} />
    <p>60% reviewed</p>
  </div>;
}
`;

export function ProgressExamples() {
  const id = useId();
  return <>
    <section id="progress-values" tabIndex={-1} aria-labelledby="progress-values-title" className="space-y-4">
      <h2 id="progress-values-title" className="text-xl font-semibold"><a href="#progress-values">Values and maximum</a></h2>
      <p className="text-sm leading-relaxed">Zero is a known value, not an unknown amount. A value equal to max is complete. Custom units use a positive max and getValueLabel for meaningful value text; the visible text is authored separately.</p>
      <ExampleFrame source={valuesSource} preview={<ProgressValuesExample />} />
    </section>
    <section id="progress-indeterminate" tabIndex={-1} aria-labelledby="progress-indeterminate-title" className="space-y-4">
      <h2 id="progress-indeterminate-title" className="text-xl font-semibold"><a href="#progress-indeterminate">Indeterminate progress</a></h2>
      <p className="text-sm leading-relaxed">Pass null (or omit value) when completion cannot be measured. There is no aria-valuenow or percentage value text. Reduced motion keeps a stationary segment instead of moving it; visible context still explains the unknown amount.</p>
      <ExampleFrame source={indeterminateSource} preview={<ProgressIndeterminateExample />} />
    </section>
    <section id="progress-customization" tabIndex={-1} aria-labelledby="progress-customization-title" className="space-y-4">
      <h2 id="progress-customization-title" className="text-xl font-semibold"><a href="#progress-customization">className customization</a></h2>
      <p className="text-sm leading-relaxed">Use ordinary CSS to change root height or width without replacing scoped theme colors or state styling. The copied module includes this recipe. Inline style also passes through.</p>
      <ExampleFrame source={customizationSource} preview={<div style={layout}>
        <style>{`.chapterProgress.chapterProgress { height: .875rem; max-width: 18rem; }`}</style>
        <span id={id}>Chapter review</span><Progress value={60} className="chapterProgress" aria-labelledby={id} /><p>60% reviewed</p>
      </div>} />
    </section>
  </>;
}
