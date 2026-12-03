import { createRoot } from 'react-dom/client';
import { useRef, useState } from 'react';
import { Slider } from '../../../src/components/ui/slider';

export function SliderContract() {
  const ref = useRef<HTMLSpanElement>(null);
  const [values, setValues] = useState([20]);
  const [commit, setCommit] = useState('');
  const [result, setResult] = useState('');
  const [resetValue, setResetValue] = useState([25]);
  return <main style={{ display: 'grid', gap: '2rem', padding: '1rem', maxWidth: '40rem', margin: 'auto', overflowWrap: 'anywhere' }}>
    <section aria-label="Default"><Slider /></section>
    <section aria-label="Controlled">
      <span id="contract-label">Volume</span><p id="contract-help">Choose in steps of five.</p>
      <Slider ref={ref} tabIndex={-1} data-contract="forwarded" className="consumer-slider" style={{ maxWidth: '400px' }}
        aria-labelledby="contract-label" aria-describedby="contract-help" value={values} onValueChange={setValues}
        onValueCommit={value => setCommit(value.join(','))} min={10} max={90} step={5} />
      <output aria-label="Current value">{values.join(',')}</output><output aria-label="Committed value">{commit}</output>
      <button onClick={() => ref.current?.focus()}>Focus root ref</button>
    </section>
    <section aria-label="Range"><span id="range-label">Budget</span><p id="range-help">Minimum gap: twenty.</p>
      <Slider defaultValue={[20, 60]} min={0} max={100} step={10} minStepsBetweenThumbs={2} preserveThumbOrder
        aria-labelledby="range-label" aria-describedby="range-help" thumbLabels={['Minimum budget', 'Maximum budget']} />
    </section>
    <section aria-label="Vertical"><Slider defaultValue={[30]} orientation="vertical" aria-label="Height" /></section>
    <section aria-label="Disabled"><Slider defaultValue={[40]} disabled aria-label="Unavailable" /></section>
    <section aria-label="Custom minimum"><Slider min={20} max={80} /></section>
    <section aria-label="Empty"><Slider value={[]} /></section>
    <section aria-label="Fraction"><Slider defaultValue={[0.2]} min={0.1} max={0.9} step={0.1} aria-label="Fraction" /></section>
    <section aria-label="Crossing"><Slider defaultValue={[20, 60]} step={10} /></section>
    <section aria-label="RTL"><Slider defaultValue={[30]} dir="rtl" aria-label="RTL level" /></section>
    <section aria-label="Inverted"><Slider defaultValue={[30]} inverted aria-label="Inverted level" /></section>
    <form id="external-slider-form" aria-label="Controlled reset"><Slider value={resetValue} onValueChange={setResetValue} aria-label="Reset controlled" /><button type="reset">Reset controlled values</button></form>
    <Slider form="external-slider-form" name="external" defaultValue={[15]} aria-label="External value" />
    <section aria-label="Many"><Slider defaultValue={[10, 30, 80]} aria-label="Levels" /></section>
    <form aria-label="Native form" onSubmit={event => { event.preventDefault(); setResult(JSON.stringify([...new FormData(event.currentTarget)])); }}>
      <Slider name="amount" defaultValue={[30]} aria-label="Amount" />
      <Slider name="budget" defaultValue={[20, 80]} thumbLabels={['Lower budget', 'Upper budget']} />
      <Slider name="excluded" disabled defaultValue={[50]} aria-label="Excluded" />
      <Slider name="disabledRange" disabled defaultValue={[10, 90]} />
      <Slider defaultValue={[45]} aria-label="Unnamed" />
      <button type="submit">Submit values</button><button type="reset">Reset values</button><output aria-label="Submitted values">{result}</output>
    </form>
  </main>;
}

createRoot(document.getElementById('root')!).render(<SliderContract />);
