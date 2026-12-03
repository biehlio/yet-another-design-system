'use client';

import { useId, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';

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
import { Button } from "@/components/ui/yads-button";
import { Switch } from "@/components/ui/yads-switch";
import { Label } from "@/components/ui/yads-label";

const fields = ${JSON.stringify(fields, null, 2)} as const;

export default function Example() {
  const id = useId();
  const [result, setResult] = useState("Submit to inspect the successful controls.");

  return (
    <form id={id + "-form"} className="grid gap-4 w-full min-w-0"
      onSubmit={(event) => {
        event.preventDefault();
        // Read the browser's successful controls, not React state.
        const entries = Array.from(new FormData(event.currentTarget).entries());
        setResult("Submitted FormData: " + JSON.stringify(entries));
      }}>
      {fields.map((field) => (
        <div key={field.key} className="flex items-center gap-3">
          <Switch id={id + "-" + field.key} name={field.name || undefined}
            value={"value" in field ? field.value : undefined}
            defaultChecked={field.checked} disabled={field.disabled}
            aria-describedby={id + "-" + field.key + "-description"} />
          <div className="min-w-0 break-words">
            <Label htmlFor={id + "-" + field.key}>{field.label}</Label>
            <p id={id + "-" + field.key + "-description"} className="mt-1 mb-0 text-sm">{field.description}</p>
          </div>
        </div>
      ))}
      <Button type="submit" className="justify-self-start">Submit preferences</Button>
      <p id={id + "-result"} role="status" className="m-0 break-words">{result}</p>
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
      className="grid gap-4 w-full min-w-0"
      onSubmit={(event) => {
        event.preventDefault();
        const entries = Array.from(new FormData(event.currentTarget).entries());
        setResult('Submitted FormData: ' + JSON.stringify(entries));
      }}
    >
      {fields.map((field) => (
        <div
          key={field.key}
          className="flex items-center gap-3"
        >
          <Switch
            id={`${id}-${field.key}`}
            name={field.name || undefined}
            value={'value' in field ? field.value : undefined}
            defaultChecked={field.checked}
            disabled={field.disabled}
            aria-describedby={`${id}-${field.key}-description`}
          />
          <div className="min-w-0 break-words">
            <Label htmlFor={`${id}-${field.key}`}>{field.label}</Label>
            <p
              id={`${id}-${field.key}-description`}
              className="mt-1 mb-0 text-sm"
            >
              {field.description}
            </p>
          </div>
        </div>
      ))}
      <Button
        type="submit"
        className="justify-self-start"
      >
        Submit preferences
      </Button>
      <p
        id={`${id}-result`}
        role="status"
        className="m-0 break-words"
      >
        {result}
      </p>
    </form>
  );
}
