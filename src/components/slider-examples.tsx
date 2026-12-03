'use client';

import { useId, useState } from 'react';
import { Slider } from '@/components/ui/slider';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { ExampleFrame } from '@/components/docs/example-frame';
import { PlaygroundChoice } from '@/components/docs/playground-choice';

const fieldClass = 'grid w-full max-w-sm gap-3';
const imports = `'use client';

import { useId, useState } from 'react';
import { Slider } from '@/components/ui/yads-slider';
`;

type Mode = 'single' | 'range';
type Orientation = 'horizontal' | 'vertical';

export function sliderPlaygroundSource(values: number[], orientation: Orientation, disabled: boolean) {
  const range = values.length === 2;
  return `${imports}
export default function VolumeExample() {
  const id = useId();
  const [values, setValues] = useState(${JSON.stringify(values)});
  return <div className="${fieldClass}">
    <span id={id}>${range ? 'Volume range' : 'Volume'}</span>
    <Slider value={values} onValueChange={setValues} min={0} max={100} step={5}
      orientation="${orientation}"${disabled ? ' disabled' : ''}
      aria-labelledby={id} aria-describedby={\`\${id}-help\`}${range ? '\n      thumbLabels={[\'Minimum volume\', \'Maximum volume\']}' : ''} />
    <output>{values.map(value => value + '%').join(' – ')}</output>
    <p id={\`\${id}-help\`}>Choose ${range ? 'a range' : 'a level'} in steps of 5%.${disabled ? ' Volume is currently unavailable.' : ''}</p>
  </div>;
}
`;
}

export function SliderPlayground() {
  const id = useId();
  const [values, setValues] = useState([40]);
  const [orientation, setOrientation] = useState<Orientation>('horizontal');
  const [availability, setAvailability] = useState<'enabled' | 'disabled'>('enabled');
  const range = values.length === 2;
  const disabled = availability === 'disabled';
  return <section id="slider-playground" tabIndex={-1} aria-labelledby="slider-playground-title" className="space-y-4">
    <h2 id="slider-playground-title" className="text-xl font-semibold"><a href="#slider-playground">Usage playground</a></h2>
    <p className="text-sm leading-relaxed">Adjust a volume or a two-thumb range with a pointer or keyboard. Visible feedback follows the controlled value; every thumb has its own accessible name.</p>
    <ExampleFrame source={sliderPlaygroundSource(values, orientation, disabled)} preview={<div className={fieldClass}>
      <span id={id}>{range ? 'Volume range' : 'Volume'}</span>
      <Slider value={values} onValueChange={setValues} min={0} max={100} step={5} orientation={orientation} disabled={disabled}
        aria-labelledby={id} aria-describedby={`${id}-help`} thumbLabels={range ? ['Minimum volume', 'Maximum volume'] : undefined} />
      <output>{values.map(value => value + '%').join(' – ')}</output>
      <p id={`${id}-help`}>Choose {range ? 'a range' : 'a level'} in steps of 5%.{disabled ? ' Volume is currently unavailable.' : ''}</p>
    </div>} controls={<div className="flex flex-wrap items-center gap-4 text-sm">
      <Label className="flex flex-wrap items-center gap-2">Thumbs<PlaygroundChoice label="Thumbs" value={range ? 'range' : 'single'} options={[{ value: 'single', label: 'Single' }, { value: 'range', label: 'Range' }]} onValueChange={(mode: Mode) => setValues(mode === 'range' ? [25, 75] : [40])} /></Label>
      <Label className="flex flex-wrap items-center gap-2">Orientation<PlaygroundChoice label="Orientation" value={orientation} options={[{ value: 'horizontal', label: 'Horizontal' }, { value: 'vertical', label: 'Vertical' }]} onValueChange={setOrientation} /></Label>
      <Label className="flex flex-wrap items-center gap-2">Availability<PlaygroundChoice label="Availability" value={availability} options={[{ value: 'enabled', label: 'Enabled' }, { value: 'disabled', label: 'Disabled' }]} onValueChange={setAvailability} /></Label>
      <Button type="button" variant="ghost" onClick={() => { setValues([40]); setOrientation('horizontal'); setAvailability('enabled'); }}>Reset playground</Button>
    </div>} />
  </section>;
}

export const rangeSource = `${imports}
export default function PriceRangeExample() {
  const id = useId();
  const [values, setValues] = useState([200, 800]);
  const [failed, setFailed] = useState(true);
  return <div className="${fieldClass}">
    <span id={id}>Price range</span>
    <Slider value={values} onValueChange={next => { setValues(next); setFailed(false); }}
      min={0} max={1000} step={10} minStepsBetweenThumbs={2} preserveThumbOrder
      thumbLabels={['Minimum price', 'Maximum price']} aria-labelledby={id}
      aria-describedby={failed ? \`\${id}-help \${id}-error\` : \`\${id}-help\`}
      aria-invalid={failed || undefined} />
    <output>{'$' + values[0] + ' – $' + values[1]}</output>
    <p id={\`\${id}-help\`}>Choose prices at least $20 apart, in $10 steps.</p>
    {failed && <p id={\`\${id}-error\`} role="status">Could not save this range. Adjust it before retrying.</p>}
  </div>;
}
`;

export function SliderRangeExample() {
  const id = useId();
  const [values, setValues] = useState([200, 800]);
  const [failed, setFailed] = useState(true);
  return <div className={fieldClass}>
    <span id={id}>Price range</span>
    <Slider value={values} onValueChange={next => { setValues(next); setFailed(false); }} min={0} max={1000} step={10} minStepsBetweenThumbs={2} preserveThumbOrder
      thumbLabels={['Minimum price', 'Maximum price']} aria-labelledby={id} aria-describedby={failed ? `${id}-help ${id}-error` : `${id}-help`} aria-invalid={failed || undefined} />
    <output>{'$' + values[0] + ' – $' + values[1]}</output>
    <p id={`${id}-help`}>Choose prices at least $20 apart, in $10 steps.</p>
    {failed && <p id={`${id}-error`} role="status">Could not save this range. Adjust it before retrying.</p>}
  </div>;
}

export const formSource = `${imports}
import { Button } from '@/components/ui/yads-button';

export default function PreferencesExample() {
  const id = useId();
  const [display, setDisplay] = useState([30]);
  const [result, setResult] = useState('');
  return <form className="grid w-full max-w-sm gap-3" onSubmit={event => {
    event.preventDefault();
    setResult('Submitted locally: ' + JSON.stringify([...new FormData(event.currentTarget)]));
  }} onReset={() => { setDisplay([30]); setResult(''); }}>
    <span id={id}>Preferred volume</span>
    <Slider name="volume" defaultValue={[30]} step={5} aria-labelledby={id}
      aria-describedby={\`\${id}-help\`} onValueChange={setDisplay} />
    <output>{display[0] + '%'}</output>
    <p id={\`\${id}-help\`}>This uncontrolled slider resets to 30%.</p>
    <span id={\`\${id}-fixed\`}>Fixed volume (unavailable)</span>
    <Slider name="fixedVolume" defaultValue={[50]} disabled aria-labelledby={\`\${id}-fixed\`}
      aria-describedby={\`\${id}-disabled-help\`} />
    <p id={\`\${id}-disabled-help\`}>50%. Radix still includes this named disabled value in FormData.</p>
    <div className="flex flex-wrap gap-4"><Button type="submit">Save preferences</Button><Button type="reset">Reset form</Button></div>
    <p role="status" className="break-all">{result}</p>
  </form>;
}
`;

export function SliderFormExample() {
  const id = useId();
  const [display, setDisplay] = useState([30]);
  const [result, setResult] = useState('');
  return <form className={fieldClass} onSubmit={event => {
    event.preventDefault(); setResult('Submitted locally: ' + JSON.stringify([...new FormData(event.currentTarget)]));
  }} onReset={() => { setDisplay([30]); setResult(''); }}>
    <span id={id}>Preferred volume</span>
    <Slider name="volume" defaultValue={[30]} step={5} aria-labelledby={id} aria-describedby={`${id}-help`} onValueChange={setDisplay} />
    <output>{display[0] + '%'}</output>
    <p id={`${id}-help`}>This uncontrolled slider resets to 30%.</p>
    <span id={`${id}-fixed`}>Fixed volume (unavailable)</span>
    <Slider name="fixedVolume" defaultValue={[50]} disabled aria-labelledby={`${id}-fixed`} aria-describedby={`${id}-disabled-help`} />
    <p id={`${id}-disabled-help`}>50%. Radix still includes this named disabled value in FormData.</p>
    <div className="flex flex-wrap gap-4"><Button type="submit">Save preferences</Button><Button type="reset">Reset form</Button></div>
    <p role="status" className="break-all">{result}</p>
  </form>;
}

export const customizationSource = `${imports}
export default function CustomSliderExample() {
  const id = useId();
  const [values, setValues] = useState([60]);
  return <div className="${fieldClass}">
    <style>{\`.contrastSlider.contrastSlider { --yads-slider-fill: #aa2222; }
.dark .contrastSlider.contrastSlider { --yads-slider-fill: #ffaaa3; }\`}</style>
    <span id={id}>Playback volume</span>
    <Slider className="contrastSlider" value={values} onValueChange={setValues} aria-labelledby={id} />
    <output>{values[0] + '%'}</output>
  </div>;
}
`;

export function SliderExamples() {
  const id = useId();
  const [values, setValues] = useState([60]);
  return <>
    <section id="slider-range" tabIndex={-1} aria-labelledby="slider-range-title" className="space-y-4">
      <h2 id="slider-range-title" className="text-xl font-semibold"><a href="#slider-range">Range, help and errors</a></h2>
      <p className="text-sm leading-relaxed">Use distinct thumbLabels; labeling the Root alone does not name each Radix thumb. Shared descriptions reach both thumbs. This example shows application-owned save feedback, not automatic validation. Arrow keys respect a $20 minimum gap; preserveThumbOrder keeps each thumb on its side.</p>
      <ExampleFrame source={rangeSource} preview={<SliderRangeExample />} />
    </section>
    <section id="slider-form" tabIndex={-1} aria-labelledby="slider-form-title" className="space-y-4">
      <h2 id="slider-form-title" className="text-xl font-semibold"><a href="#slider-form">Native form submission</a></h2>
      <p className="text-sm leading-relaxed">Radix renders hidden inputs for named sliders: a single value uses name, a range uses repeated name[] entries. Uncontrolled form reset restores the initial values. This local demo sends no request.</p>
      <p className="text-sm leading-relaxed"><strong>Disabled is not native input exclusion.</strong> With the tested Radix 1.6.1, named disabled sliders still serialize. Filter application FormData or conditionally omit the slider if its value must not be sent. Required, readOnly and native text-input validity are not supported.</p>
      <ExampleFrame source={formSource} preview={<SliderFormExample />} />
    </section>
    <section id="slider-customization" tabIndex={-1} aria-labelledby="slider-customization-title" className="space-y-4">
      <h2 id="slider-customization-title" className="text-xl font-semibold"><a href="#slider-customization">className customization</a></h2>
      <p className="text-sm leading-relaxed">Override the scoped fill variable with a sufficiently specific class, keeping thumb contrast and the keyboard outline. Root className and inline style pass through. The complete sample includes both-theme recipe CSS.</p>
      <ExampleFrame source={customizationSource} preview={<div className={fieldClass}>
        <style>{`.contrastSlider.contrastSlider { --yads-slider-fill: #aa2222; }
.dark .contrastSlider.contrastSlider { --yads-slider-fill: #ffaaa3; }`}</style>
        <span id={id}>Playback volume</span>
        <Slider className="contrastSlider" value={values} onValueChange={setValues} aria-labelledby={id} />
        <output>{values[0] + '%'}</output>
      </div>} />
    </section>
  </>;
}
