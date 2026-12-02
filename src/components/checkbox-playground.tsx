'use client';

import { useId, useState } from 'react';
import { Checkbox, type CheckboxProps } from '@/components/ui/checkbox';
import { ExampleFrame } from '@/components/docs/example-frame';

type Checked = NonNullable<CheckboxProps['checked']>;

export function CheckboxPlayground() {
  const id = useId();
  const [checked, setChecked] = useState<Checked>(false);
  const [disabled, setDisabled] = useState(false);
  const source = `'use client';

import { useId, useState } from 'react';
import { Checkbox } from '@/components/ui/yads-checkbox';

export default function CheckboxExample() {
  const id = useId();
  const [checked, setChecked] = useState<boolean | 'indeterminate'>(${JSON.stringify(checked)});
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <Checkbox id={id} checked={checked} onCheckedChange={setChecked}${disabled ? ' disabled' : ''} />
      <label htmlFor={id}>Email me product updates</label>
    </div>
  );
}
`;
  return <section id="checkbox-playground" tabIndex={-1} aria-labelledby="checkbox-playground-title" className="space-y-4">
    <h2 id="checkbox-playground-title" className="text-xl font-semibold"><a href="#checkbox-playground">Usage playground</a></h2>
    <p>A labeled choice with checked, unchecked and mixed states. Change the controls or activate the live checkbox; copied source always matches the current settings.</p>
    <ExampleFrame
      preview={<div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <Checkbox id={id} checked={checked} onCheckedChange={setChecked} disabled={disabled} />
        <label htmlFor={id}>Email me product updates</label>
      </div>}
      source={source}
      controls={<div className="flex flex-wrap items-center gap-4 text-sm">
        <label className="flex items-center gap-2">State
          <select className="border bg-background p-2" value={String(checked)} onChange={event => setChecked(event.target.value === 'indeterminate' ? 'indeterminate' : event.target.value === 'true')}>
            <option value="false">Unchecked</option><option value="true">Checked</option><option value="indeterminate">Indeterminate</option>
          </select>
        </label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={disabled} onChange={event => setDisabled(event.target.checked)} />Disabled</label>
        <button type="button" className="underline underline-offset-4" onClick={() => { setChecked(false); setDisabled(false); }}>Reset playground</button>
      </div>}
    />
  </section>;
}
