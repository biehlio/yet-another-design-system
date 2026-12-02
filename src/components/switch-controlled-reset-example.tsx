'use client';

import { useId, useState } from 'react';
import { Switch } from '@/components/ui/switch';

const buttonStyle = {
  padding: '0.5rem 0.75rem',
  border: '1px solid currentColor',
  background: 'transparent',
  color: 'inherit',
  font: 'inherit',
};

export const switchControlledResetSource = `"use client";

import { useId, useState } from "react";
import { Switch } from "@/components/ui/yads-switch";

const buttonStyle = { padding: "0.5rem 0.75rem", border: "1px solid currentColor", background: "transparent", color: "inherit", font: "inherit" };

export default function Example() {
  const id = useId();
  const [on, setOn] = useState(true);
  const [off, setOff] = useState(false);
  const [result, setResult] = useState("Submit to inspect FormData.");
  return (
    <form id={id + "-form"} style={{ display: "grid", gap: "1rem", width: "100%", minWidth: 0 }}
      onReset={() => setResult("Reset requested. Submit to inspect FormData.")}
      onSubmit={(event) => {
        event.preventDefault();
        setResult("Submitted FormData: " + JSON.stringify(Array.from(new FormData(event.currentTarget).entries())));
      }}>
      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
        <Switch id={id + "-on"} name="initialOn" checked={on} onCheckedChange={setOn} aria-describedby={id + "-on-description"} />
        <div style={{ minWidth: 0, overflowWrap: "anywhere" }}>
          <label htmlFor={id + "-on"}>Initially on</label>
          <p id={id + "-on-description"} style={{ margin: "0.25rem 0 0", fontSize: "0.875rem" }}>Reset restores this setting to on.</p>
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
        <Switch id={id + "-off"} name="initialOff" value="weekly" checked={off} onCheckedChange={setOff} aria-describedby={id + "-off-description"} />
        <div style={{ minWidth: 0, overflowWrap: "anywhere" }}>
          <label htmlFor={id + "-off"}>Initially off</label>
          <p id={id + "-off-description"} style={{ margin: "0.25rem 0 0", fontSize: "0.875rem" }}>Reset restores this setting to off; unchecked settings are omitted.</p>
        </div>
      </div>
      <p id={id + "-parent"} role="status" aria-label="Parent state" style={{ margin: 0, overflowWrap: "anywhere" }}>Parent state: on={String(on)}, off={String(off)}</p>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem" }}>
        <button type="submit" style={buttonStyle}>Submit settings</button>
        <button type="reset" style={buttonStyle}>Reset settings</button>
      </div>
      <p id={id + "-result"} role="status" aria-label="Form result" style={{ margin: 0, overflowWrap: "anywhere" }}>{result}</p>
    </form>
  );
}
`;

export function SwitchControlledResetExample() {
  const id = useId();
  const [on, setOn] = useState(true);
  const [off, setOff] = useState(false);
  const [result, setResult] = useState('Submit to inspect FormData.');
  return (
    <form
      id={id + '-form'}
      style={{ display: 'grid', gap: '1rem', width: '100%', minWidth: 0 }}
      onReset={() => setResult('Reset requested. Submit to inspect FormData.')}
      onSubmit={(event) => {
        event.preventDefault();
        setResult(
          'Submitted FormData: ' +
            JSON.stringify(
              Array.from(new FormData(event.currentTarget).entries()),
            ),
        );
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <Switch
          id={id + '-on'}
          name="initialOn"
          checked={on}
          onCheckedChange={setOn}
          aria-describedby={id + '-on-description'}
        />
        <div style={{ minWidth: 0, overflowWrap: 'anywhere' }}>
          <label htmlFor={id + '-on'}>Initially on</label>
          <p
            id={id + '-on-description'}
            style={{ margin: '0.25rem 0 0', fontSize: '0.875rem' }}
          >
            Reset restores this setting to on.
          </p>
        </div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <Switch
          id={id + '-off'}
          name="initialOff"
          value="weekly"
          checked={off}
          onCheckedChange={setOff}
          aria-describedby={id + '-off-description'}
        />
        <div style={{ minWidth: 0, overflowWrap: 'anywhere' }}>
          <label htmlFor={id + '-off'}>Initially off</label>
          <p
            id={id + '-off-description'}
            style={{ margin: '0.25rem 0 0', fontSize: '0.875rem' }}
          >
            Reset restores this setting to off; unchecked settings are omitted.
          </p>
        </div>
      </div>
      <p
        id={id + '-parent'}
        role="status"
        aria-label="Parent state"
        style={{ margin: 0, overflowWrap: 'anywhere' }}
      >
        Parent state: on={String(on)}, off={String(off)}
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
        <button type="submit" style={buttonStyle}>
          Submit settings
        </button>
        <button type="reset" style={buttonStyle}>
          Reset settings
        </button>
      </div>
      <p
        id={id + '-result'}
        role="status"
        aria-label="Form result"
        style={{ margin: 0, overflowWrap: 'anywhere' }}
      >
        {result}
      </p>
    </form>
  );
}
