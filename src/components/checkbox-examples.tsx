'use client';

import { useId, useState } from 'react';
import { Checkbox } from '@/components/ui/checkbox';
import { ExampleFrame } from '@/components/docs/example-frame';

export const selectAllSource = `'use client';

import { useId, useState } from 'react';
import { Checkbox } from '@/components/ui/yads-checkbox';

export default function SelectAll() {
  const id = useId();
  const [selected, setSelected] = useState([true, false, false]);
  const all = selected.every(Boolean);
  const checked = all ? true : selected.some(Boolean) ? 'indeterminate' : false;
  return (
    <fieldset style={{ border: 0, padding: 0, display: 'grid', gap: 16 }}>
      <legend>Download formats</legend>
      <label style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <Checkbox checked={checked} onCheckedChange={(value) => setSelected(selected.map(() => value === true))} />
        Select all formats
      </label>
      {['PDF', 'EPUB', 'Plain text'].map((format, index) => (
        <div key={format} style={{ display: 'flex', alignItems: 'center', gap: 12, paddingLeft: 24 }}>
          <Checkbox id={id + index} checked={selected[index]} onCheckedChange={(value) => setSelected(selected.map((item, i) => i === index ? value === true : item))} />
          <label htmlFor={id + index}>{format}</label>
        </div>
      ))}
    </fieldset>
  );
}
`;

export function CheckboxSelectAll() {
  const id = useId();
  const [selected, setSelected] = useState([true, false, false]);
  const all = selected.every(Boolean);
  const checked = all ? true : selected.some(Boolean) ? 'indeterminate' : false;
  return (
    <fieldset style={{ border: 0, padding: 0, display: 'grid', gap: 16 }}>
      <legend>Download formats</legend>
      <label style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <Checkbox checked={checked} onCheckedChange={(value) => setSelected(selected.map(() => value === true))} />
        Select all formats
      </label>
      {['PDF', 'EPUB', 'Plain text'].map((format, index) => (
        <div key={format} style={{ display: 'flex', alignItems: 'center', gap: 12, paddingLeft: 24 }}>
          <Checkbox id={id + index} checked={selected[index]} onCheckedChange={(value) => setSelected(selected.map((item, i) => i === index ? value === true : item))} />
          <label htmlFor={id + index}>{format}</label>
        </div>
      ))}
    </fieldset>
  );
}

export const formSource = `'use client';

import { useState } from 'react';
import { Checkbox } from '@/components/ui/yads-checkbox';

export default function PreferencesForm() {
  const [result, setResult] = useState('Not submitted.');
  return (
    <form style={{ display: 'grid', gap: 16 }} onReset={() => setResult('Not submitted.')} onSubmit={(event) => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      setResult('Submitted: ' + JSON.stringify(Array.from(data.entries())));
    }}>
      <label style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <Checkbox name="newsletter" value="weekly" defaultChecked /> Weekly newsletter
      </label>
      <label style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <Checkbox name="terms" value="accepted" required /> Accept terms (required)
      </label>
      <label style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <Checkbox name="unavailable" disabled /> Unavailable option
      </label>
      <label style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <Checkbox name="included" defaultChecked disabled /> Included in your plan
      </label>
      <div style={{ display: 'flex', gap: 16 }}>
        <button type="submit">Save preferences</button>
        <button type="reset">Reset form</button>
      </div>
      <p role="status" style={{ overflowWrap: 'anywhere' }}>{result}</p>
    </form>
  );
}
`;

export function CheckboxForm() {
  const [result, setResult] = useState('Not submitted.');
  return (
    <form style={{ display: 'grid', gap: 16 }} onReset={() => setResult('Not submitted.')} onSubmit={(event) => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      setResult('Submitted: ' + JSON.stringify(Array.from(data.entries())));
    }}>
      <label style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <Checkbox name="newsletter" value="weekly" defaultChecked /> Weekly newsletter
      </label>
      <label style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <Checkbox name="terms" value="accepted" required /> Accept terms (required)
      </label>
      <label style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <Checkbox name="unavailable" disabled /> Unavailable option
      </label>
      <label style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <Checkbox name="included" defaultChecked disabled /> Included in your plan
      </label>
      <div style={{ display: 'flex', gap: 16 }}>
        <button type="submit">Save preferences</button>
        <button type="reset">Reset form</button>
      </div>
      <p role="status" style={{ overflowWrap: 'anywhere' }}>{result}</p>
    </form>
  );
}

export const customizationSource = `import { Checkbox } from '@/components/ui/yads-checkbox';

export default function CustomCheckbox() {
  return (
    <>
      <style>{\`button.review-checkbox { width: 24px; height: 24px; border-style: dashed; }\`}</style>
      <label style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <Checkbox className="review-checkbox" defaultChecked /> Mark as reviewed
      </label>
    </>
  );
}
`;

export function CheckboxCustomization() {
  return <>
    <style>{`button.review-checkbox { width: 24px; height: 24px; border-style: dashed; }`}</style>
    <label style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
      <Checkbox className="review-checkbox" defaultChecked /> Mark as reviewed
    </label>
  </>;
}

export function CheckboxExamples() {
  return <>
    <section id="checkbox-select-all" tabIndex={-1} aria-labelledby="checkbox-select-all-title" className="space-y-4">
      <h2 id="checkbox-select-all-title" className="text-xl font-semibold"><a href="#checkbox-select-all">Indeterminate select all</a></h2>
      <p>Derive the mixed state from the selected children. Activating a mixed parent selects every option; activating a checked parent clears them.</p>
      <ExampleFrame preview={<CheckboxSelectAll />} source={selectAllSource} />
    </section>
    <section id="checkbox-forms" tabIndex={-1} aria-labelledby="checkbox-forms-title" className="space-y-4">
      <h2 id="checkbox-forms-title" className="text-xl font-semibold"><a href="#checkbox-forms">Forms and disabled states</a></h2>
      <p>Uncontrolled inputs reset to defaultChecked. Only enabled, checked, named controls enter FormData; required uses native validation. Disabled controls keep their state and leave the tab order.</p>
      <ExampleFrame preview={<CheckboxForm />} source={formSource} />
    </section>
    <section id="checkbox-customization" tabIndex={-1} aria-labelledby="checkbox-customization-title" className="space-y-4">
      <h2 id="checkbox-customization-title" className="text-xl font-semibold"><a href="#checkbox-customization">Customization</a></h2>
      <p>Add a className with ordinary CSS. This recipe changes dimensions and border style while keeping the checked indicator, disabled treatment and focus ring. Styles are scoped; no global theme installation is required. A dark ancestor selects the dark palette.</p>
      <ExampleFrame preview={<CheckboxCustomization />} source={customizationSource} />
    </section>
  </>;
}
