'use client';

import { useId, useState } from 'react';
import { Checkbox, type CheckboxProps } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { ExampleFrame } from '@/components/docs/example-frame';
import { PlaygroundChoice } from '@/components/docs/playground-choice';
import { Button } from '@/components/ui/button';

type Checked = NonNullable<CheckboxProps['checked']>;

export function CheckboxPlayground() {
  const id = useId();
  const [checked, setChecked] = useState<Checked>(false);
  const [disabled, setDisabled] = useState(false);
  const source = `'use client';

import { useId, useState } from 'react';
import { Checkbox } from '@/components/ui/yads-checkbox';
import { Label } from '@/components/ui/yads-label';

export default function CheckboxExample() {
  const id = useId();
  const [checked, setChecked] = useState<boolean | 'indeterminate'>(${JSON.stringify(checked)});
  return (
    <div className="flex items-center gap-3">
      <Checkbox id={id} checked={checked} onCheckedChange={setChecked}${disabled ? ' disabled' : ''} />
      <Label htmlFor={id}>Email me product updates</Label>
    </div>
  );
}
`;
  return <section id="checkbox-playground" tabIndex={-1} aria-labelledby="checkbox-playground-title" className="space-y-4">
    <h2 id="checkbox-playground-title" className="text-xl font-semibold"><a href="#checkbox-playground">Usage playground</a></h2>
    <p>A labeled choice with checked, unchecked and mixed states. Change the controls or activate the live checkbox; copied sample always matches the current settings.</p>
    <ExampleFrame
      preview={<div className="flex items-center gap-3">
        <Checkbox id={id} checked={checked} onCheckedChange={setChecked} disabled={disabled} />
        <Label htmlFor={id}>Email me product updates</Label>
      </div>}
      source={source}
      controls={<div className="flex flex-wrap items-center gap-4 text-sm">
        <Label className="flex items-center gap-2">State
          <PlaygroundChoice label="State" value={String(checked)}
            options={[{ value: 'false', label: 'Unchecked' }, { value: 'true', label: 'Checked' }, { value: 'indeterminate', label: 'Indeterminate' }]}
            onValueChange={value => setChecked(value === 'indeterminate' ? 'indeterminate' : value === 'true')} />
        </Label>
        <Label className="flex items-center gap-2"><Checkbox checked={disabled} onCheckedChange={value => setDisabled(value === true)} />Disabled</Label>
        <Button type="button" variant="ghost" onClick={() => { setChecked(false); setDisabled(false); }}>Reset playground</Button>
      </div>}
    />
  </section>;
}
