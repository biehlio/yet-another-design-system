'use client';

import { useId, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';

export const switchExternalFormSource = `"use client";

import { useId, useRef, useState } from "react";
import { Button } from "@/components/ui/yads-button";
import { Switch } from "@/components/ui/yads-switch";
import { Label } from "@/components/ui/yads-label";

export default function Example() {
  const id = useId();
  const control = useRef<HTMLButtonElement>(null);
  const [error, setError] = useState("");
  const [result, setResult] = useState("Submit to try the external required setting.");
  return (
    <div className="grid gap-4 w-full min-w-0"
        onInvalid={(event) => {
          // External invalid events follow the DOM, not form ownership.
          event.preventDefault();
          setError("Enable external safety alerts before submitting.");
          setResult("Submission blocked.");
          control.current?.focus();
        }}>
      <form id={id + "-form"} className="flex flex-wrap gap-3"
        onReset={() => {
          setError("");
          setResult("Reset requested. Submit to inspect FormData.");
        }}
        onSubmit={(event) => {
          event.preventDefault();
          setError("");
          setResult("Submitted FormData: " + JSON.stringify(Array.from(new FormData(event.currentTarget).entries())));
        }}>
        <Button type="submit">Submit external setting</Button>
        <Button type="reset">Reset external setting</Button>
      </form>
      <div className="flex items-center gap-3">
        <Switch ref={control} id={id + "-switch"} form={id + "-form"}
          name="externalSafety" value="enabled" required defaultChecked={false}
          aria-invalid={error ? true : undefined}
          aria-describedby={id + "-description" + (error ? " " + id + "-error" : "")}
          onCheckedChange={() => setError("")} />
        <div className="min-w-0 break-words">
          <Label htmlFor={id + "-switch"}>External safety alerts</Label>
          <p id={id + "-description"} className="mt-1 mb-0 text-sm">Outside the form, but required by its generated form ID. Reset restores off.</p>
        </div>
      </div>
      {error && <p id={id + "-error"} role="alert" className="m-0 break-words">{error}</p>}
      <p id={id + "-result"} role="status" aria-label="Form result" className="m-0 break-words">{result}</p>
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
      className="grid gap-4 w-full min-w-0"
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
        className="flex flex-wrap gap-3"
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
        <Button type="submit">
          Submit external setting
        </Button>
        <Button type="reset">
          Reset external setting
        </Button>
      </form>
      <div className="flex items-center gap-3">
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
        <div className="min-w-0 break-words">
          <Label htmlFor={id + '-switch'}>External safety alerts</Label>
          <p
            id={id + '-description'}
            className="mt-1 mb-0 text-sm"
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
          className="m-0 break-words"
        >
          {error}
        </p>
      )}
      <p
        id={id + '-result'}
        role="status"
        aria-label="Form result"
        className="m-0 break-words"
      >
        {result}
      </p>
    </div>
  );
}
