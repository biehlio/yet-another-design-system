'use client';

import { useId, useRef, useState } from 'react';
import { Switch } from '@/components/ui/switch';

export const switchRequiredSource = `"use client";

import { useId, useRef, useState } from "react";
import { Switch } from "@/components/ui/yads-switch";

export default function Example() {
  const id = useId();
  const control = useRef<HTMLButtonElement>(null);
  const [disabled, setDisabled] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState("Submit to try native required validation.");

  return (
    <form id={id + "-form"} style={{ display: "grid", gap: "1rem", width: "100%", minWidth: 0 }}
      onInvalid={(event) => {
        // Native constraint validation has already blocked submission.
        // Suppress the hidden checkbox's tooltip/focus, not validation itself.
        event.preventDefault();
        setError("Enable safety alerts before submitting, or disable this setting to exclude it.");
        setResult("Submission blocked.");
        control.current?.focus();
      }}
      onSubmit={(event) => {
        event.preventDefault();
        setError("");
        const entries = Array.from(new FormData(event.currentTarget).entries());
        setResult("Submitted FormData: " + JSON.stringify(entries));
      }}>
      <label style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
        <input id={id + "-disabled"} type="checkbox" checked={disabled}
          onChange={(event) => { setDisabled(event.target.checked); setError(""); }} />
        Disable required setting
      </label>
      <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
        <Switch ref={control} id={id + "-switch"} name="safety" required disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={id + "-description" + (error ? " " + id + "-error" : "")}
          onCheckedChange={() => setError("")} />
        <div style={{ minWidth: 0, overflowWrap: "anywhere" }}>
          <label htmlFor={id + "-switch"}>Enable safety alerts</label>
          <p id={id + "-description"} style={{ margin: "0.25rem 0 0", fontSize: "0.875rem" }}>Required while enabled. Disabled settings are excluded from validation and submission.</p>
        </div>
      </div>
      {error && <p id={id + "-error"} role="alert" style={{ margin: 0, overflowWrap: "anywhere" }}>{error}</p>}
      <button type="submit" style={{ justifySelf: "start", padding: "0.5rem 0.75rem", border: "1px solid currentColor", background: "transparent", color: "inherit", font: "inherit" }}>Submit required setting</button>
      <p id={id + "-result"} role="status" style={{ margin: 0, overflowWrap: "anywhere" }}>{result}</p>
    </form>
  );
}
`;

export function SwitchRequiredExample() {
  const id = useId();
  const control = useRef<HTMLButtonElement>(null);
  const [disabled, setDisabled] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(
    'Submit to try native required validation.',
  );

  return (
    <form
      id={`${id}-form`}
      style={{ display: 'grid', gap: '1rem', width: '100%', minWidth: 0 }}
      onInvalid={(event) => {
        // Keep native validation; replace its hidden-checkbox focus and tooltip.
        event.preventDefault();
        setError(
          'Enable safety alerts before submitting, or disable this setting to exclude it.',
        );
        setResult('Submission blocked.');
        control.current?.focus();
      }}
      onSubmit={(event) => {
        event.preventDefault();
        setError('');
        const entries = Array.from(new FormData(event.currentTarget).entries());
        setResult('Submitted FormData: ' + JSON.stringify(entries));
      }}
    >
      <label style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
        <input
          id={`${id}-disabled`}
          type="checkbox"
          checked={disabled}
          onChange={(event) => {
            setDisabled(event.target.checked);
            setError('');
          }}
        />
        Disable required setting
      </label>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
        <Switch
          ref={control}
          id={`${id}-switch`}
          name="safety"
          required
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={`${id}-description${error ? ` ${id}-error` : ''}`}
          onCheckedChange={() => setError('')}
        />
        <div style={{ minWidth: 0, overflowWrap: 'anywhere' }}>
          <label htmlFor={`${id}-switch`}>Enable safety alerts</label>
          <p
            id={`${id}-description`}
            style={{ margin: '0.25rem 0 0', fontSize: '0.875rem' }}
          >
            Required while enabled. Disabled settings are excluded from
            validation and submission.
          </p>
        </div>
      </div>
      {error && (
        <p
          id={`${id}-error`}
          role="alert"
          style={{ margin: 0, overflowWrap: 'anywhere' }}
        >
          {error}
        </p>
      )}
      <button
        type="submit"
        style={{
          justifySelf: 'start',
          padding: '0.5rem 0.75rem',
          border: '1px solid currentColor',
          background: 'transparent',
          color: 'inherit',
          font: 'inherit',
        }}
      >
        Submit required setting
      </button>
      <p
        id={`${id}-result`}
        role="status"
        style={{ margin: 0, overflowWrap: 'anywhere' }}
      >
        {result}
      </p>
    </form>
  );
}
