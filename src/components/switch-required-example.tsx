'use client';

import { useId, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';

export const switchRequiredSource = `"use client";

import { useId, useRef, useState } from "react";
import { Button } from "@/components/ui/yads-button";
import { Switch } from "@/components/ui/yads-switch";
import { Label } from "@/components/ui/yads-label";
import { Checkbox } from "@/components/ui/yads-checkbox";

export default function Example() {
  const id = useId();
  const control = useRef<HTMLButtonElement>(null);
  const [disabled, setDisabled] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState("Submit to try native required validation.");

  return (
    <form id={id + "-form"} className="grid gap-4 w-full min-w-0"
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
      <Label className="flex gap-2 items-center">
        <Checkbox id={id + "-disabled"} checked={disabled}
          onCheckedChange={(value) => { setDisabled(value === true); setError(""); }} />
        Disable required setting
      </Label>
      <div className="flex items-center gap-3">
        <Switch ref={control} id={id + "-switch"} name="safety" required disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={id + "-description" + (error ? " " + id + "-error" : "")}
          onCheckedChange={() => setError("")} />
        <div className="min-w-0 break-words">
          <Label htmlFor={id + "-switch"}>Enable safety alerts</Label>
          <p id={id + "-description"} className="mt-1 mb-0 text-sm">Required while enabled. Disabled settings are excluded from validation and submission.</p>
        </div>
      </div>
      {error && <p id={id + "-error"} role="alert" className="m-0 break-words">{error}</p>}
      <Button type="submit" className="justify-self-start">Submit required setting</Button>
      <p id={id + "-result"} role="status" className="m-0 break-words">{result}</p>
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
      className="grid gap-4 w-full min-w-0"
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
      <Label className="flex gap-2 items-center">
        <Checkbox id={`${id}-disabled`} checked={disabled}
          onCheckedChange={value => { setDisabled(value === true); setError(''); }} />
        Disable required setting
      </Label>
      <div className="flex items-center gap-3">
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
        <div className="min-w-0 break-words">
          <Label htmlFor={`${id}-switch`}>Enable safety alerts</Label>
          <p
            id={`${id}-description`}
            className="mt-1 mb-0 text-sm"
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
          className="m-0 break-words"
        >
          {error}
        </p>
      )}
      <Button
        type="submit"
        className="justify-self-start"
      >
        Submit required setting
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
