'use client';

import { useId, useState } from 'react';
import { Switch } from '@/components/ui/switch';

const fields = [
  {
    key: 'updates',
    label: 'Product updates',
    description: 'Uses the default value when checked.',
    name: 'updates',
    checked: true,
    disabled: false,
  },
  {
    key: 'digest',
    label: 'Weekly digest',
    description: 'Uses the custom value weekly when checked.',
    name: 'digest',
    value: 'weekly',
    checked: true,
    disabled: false,
  },
  {
    key: 'tips',
    label: 'Usage tips',
    description: 'Unchecked settings are omitted, not sent as false.',
    name: 'tips',
    checked: false,
    disabled: false,
  },
  {
    key: 'managed',
    label: 'Managed alerts',
    description: 'Disabled settings are omitted even when checked.',
    name: 'managed',
    checked: true,
    disabled: true,
  },
  {
    key: 'preview',
    label: 'Preview only',
    description: 'Without a name, this setting is omitted.',
    name: '',
    checked: true,
    disabled: false,
  },
] as const;

export const switchSubmissionSource = `"use client";

import { useId, useState } from "react";
import { Switch } from "@/components/ui/yads-switch";

const fields = ${JSON.stringify(fields, null, 2)} as const;

export default function Example() {
  const id = useId();
  const [result, setResult] = useState("Submit to inspect the successful controls.");

  return (
    <form id={id + "-form"} style={{ display: "grid", gap: "1rem", width: "100%", minWidth: 0 }}
      onSubmit={(event) => {
        event.preventDefault();
        // Read the browser's successful controls, not React state.
        const entries = Array.from(new FormData(event.currentTarget).entries());
        setResult("Submitted FormData: " + JSON.stringify(entries));
      }}>
      {fields.map((field) => (
        <div key={field.key} style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
          <Switch id={id + "-" + field.key} name={field.name || undefined}
            value={"value" in field ? field.value : undefined}
            defaultChecked={field.checked} disabled={field.disabled}
            aria-describedby={id + "-" + field.key + "-description"} />
          <div style={{ minWidth: 0, overflowWrap: "anywhere" }}>
            <label htmlFor={id + "-" + field.key}>{field.label}</label>
            <p id={id + "-" + field.key + "-description"} style={{ margin: "0.25rem 0 0", fontSize: "0.875rem" }}>{field.description}</p>
          </div>
        </div>
      ))}
      <button type="submit" style={{ justifySelf: "start", padding: "0.5rem 0.75rem", border: "1px solid currentColor", background: "transparent", color: "inherit", font: "inherit" }}>Submit preferences</button>
      <p id={id + "-result"} role="status" style={{ margin: 0, overflowWrap: "anywhere" }}>{result}</p>
    </form>
  );
}
`;

export function SwitchSubmissionExample() {
  const id = useId();
  const [result, setResult] = useState(
    'Submit to inspect the successful controls.',
  );

  return (
    <form
      id={`${id}-form`}
      style={{ display: 'grid', gap: '1rem', width: '100%', minWidth: 0 }}
      onSubmit={(event) => {
        event.preventDefault();
        const entries = Array.from(new FormData(event.currentTarget).entries());
        setResult('Submitted FormData: ' + JSON.stringify(entries));
      }}
    >
      {fields.map((field) => (
        <div
          key={field.key}
          style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}
        >
          <Switch
            id={`${id}-${field.key}`}
            name={field.name || undefined}
            value={'value' in field ? field.value : undefined}
            defaultChecked={field.checked}
            disabled={field.disabled}
            aria-describedby={`${id}-${field.key}-description`}
          />
          <div style={{ minWidth: 0, overflowWrap: 'anywhere' }}>
            <label htmlFor={`${id}-${field.key}`}>{field.label}</label>
            <p
              id={`${id}-${field.key}-description`}
              style={{ margin: '0.25rem 0 0', fontSize: '0.875rem' }}
            >
              {field.description}
            </p>
          </div>
        </div>
      ))}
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
        Submit preferences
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
