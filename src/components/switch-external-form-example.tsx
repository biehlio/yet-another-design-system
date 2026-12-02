'use client';

import { useId, useRef, useState } from 'react';
import { Switch } from '@/components/ui/switch';

const buttonStyle = {
  padding: '0.5rem 0.75rem',
  border: '1px solid currentColor',
  background: 'transparent',
  color: 'inherit',
  font: 'inherit',
};

export const switchExternalFormSource = `"use client";

import { useId, useRef, useState } from "react";
import { Switch } from "@/components/ui/yads-switch";

const buttonStyle = { padding: "0.5rem 0.75rem", border: "1px solid currentColor", background: "transparent", color: "inherit", font: "inherit" };

export default function Example() {
  const id = useId();
  const control = useRef<HTMLButtonElement>(null);
  const [error, setError] = useState("");
  const [result, setResult] = useState("Submit to try the external required setting.");
  return (
    <div style={{ display: "grid", gap: "1rem", width: "100%", minWidth: 0 }}
        onInvalid={(event) => {
          // External invalid events follow the DOM, not form ownership.
          event.preventDefault();
          setError("Enable external safety alerts before submitting.");
          setResult("Submission blocked.");
          control.current?.focus();
        }}>
      <form id={id + "-form"} style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem" }}
        onReset={() => {
          setError("");
          setResult("Reset requested. Submit to inspect FormData.");
        }}
        onSubmit={(event) => {
          event.preventDefault();
          setError("");
          setResult("Submitted FormData: " + JSON.stringify(Array.from(new FormData(event.currentTarget).entries())));
        }}>
        <button type="submit" style={buttonStyle}>Submit external setting</button>
        <button type="reset" style={buttonStyle}>Reset external setting</button>
      </form>
      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
        <Switch ref={control} id={id + "-switch"} form={id + "-form"}
          name="externalSafety" value="enabled" required defaultChecked={false}
          aria-invalid={error ? true : undefined}
          aria-describedby={id + "-description" + (error ? " " + id + "-error" : "")}
          onCheckedChange={() => setError("")} />
        <div style={{ minWidth: 0, overflowWrap: "anywhere" }}>
          <label htmlFor={id + "-switch"}>External safety alerts</label>
          <p id={id + "-description"} style={{ margin: "0.25rem 0 0", fontSize: "0.875rem" }}>Outside the form, but required by its generated form ID. Reset restores off.</p>
        </div>
      </div>
      {error && <p id={id + "-error"} role="alert" style={{ margin: 0, overflowWrap: "anywhere" }}>{error}</p>}
      <p id={id + "-result"} role="status" aria-label="Form result" style={{ margin: 0, overflowWrap: "anywhere" }}>{result}</p>
    </div>
  );
}
`;

export function SwitchExternalFormExample() {
  const id = useId();
  const control = useRef<HTMLButtonElement>(null);
  const [error, setError] = useState('');
  const [result, setResult] = useState(
    'Submit to try the external required setting.',
  );
  return (
    <div
      style={{ display: 'grid', gap: '1rem', width: '100%', minWidth: 0 }}
      onInvalid={(event) => {
        // External invalid events follow the DOM, not form ownership.
        event.preventDefault();
        setError('Enable external safety alerts before submitting.');
        setResult('Submission blocked.');
        control.current?.focus();
      }}
    >
      <form
        id={id + '-form'}
        style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}
        onReset={() => {
          setError('');
          setResult('Reset requested. Submit to inspect FormData.');
        }}
        onSubmit={(event) => {
          event.preventDefault();
          setError('');
          setResult(
            'Submitted FormData: ' +
              JSON.stringify(
                Array.from(new FormData(event.currentTarget).entries()),
              ),
          );
        }}
      >
        <button type="submit" style={buttonStyle}>
          Submit external setting
        </button>
        <button type="reset" style={buttonStyle}>
          Reset external setting
        </button>
      </form>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <Switch
          ref={control}
          id={id + '-switch'}
          form={id + '-form'}
          name="externalSafety"
          value="enabled"
          required
          defaultChecked={false}
          aria-invalid={error ? true : undefined}
          aria-describedby={
            id + '-description' + (error ? ' ' + id + '-error' : '')
          }
          onCheckedChange={() => setError('')}
        />
        <div style={{ minWidth: 0, overflowWrap: 'anywhere' }}>
          <label htmlFor={id + '-switch'}>External safety alerts</label>
          <p
            id={id + '-description'}
            style={{ margin: '0.25rem 0 0', fontSize: '0.875rem' }}
          >
            Outside the form, but required by its generated form ID. Reset
            restores off.
          </p>
        </div>
      </div>
      {error && (
        <p
          id={id + '-error'}
          role="alert"
          style={{ margin: 0, overflowWrap: 'anywhere' }}
        >
          {error}
        </p>
      )}
      <p
        id={id + '-result'}
        role="status"
        aria-label="Form result"
        style={{ margin: 0, overflowWrap: 'anywhere' }}
      >
        {result}
      </p>
    </div>
  );
}
