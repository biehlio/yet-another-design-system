'use client';

import { useId, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';

export const switchControlledResetSource = `"use client";

import { useId, useState } from "react";
import { Button } from "@/components/ui/yads-button";
import { Switch } from "@/components/ui/yads-switch";
import { Label } from "@/components/ui/yads-label";

export default function Example() {
  const id = useId();
  const [on, setOn] = useState(true);
  const [off, setOff] = useState(false);
  const [result, setResult] = useState("Submit to inspect FormData.");
  return (
    <form id={id + "-form"} className="grid gap-4 w-full min-w-0"
      onReset={() => setResult("Reset requested. Submit to inspect FormData.")}
      onSubmit={(event) => {
        event.preventDefault();
        setResult("Submitted FormData: " + JSON.stringify(Array.from(new FormData(event.currentTarget).entries())));
      }}>
      <div className="flex items-center gap-3">
        <Switch id={id + "-on"} name="initialOn" checked={on} onCheckedChange={setOn} aria-describedby={id + "-on-description"} />
        <div className="min-w-0 break-words">
          <Label htmlFor={id + "-on"}>Initially on</Label>
          <p id={id + "-on-description"} className="mt-1 mb-0 text-sm">Reset restores this setting to on.</p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <Switch id={id + "-off"} name="initialOff" value="weekly" checked={off} onCheckedChange={setOff} aria-describedby={id + "-off-description"} />
        <div className="min-w-0 break-words">
          <Label htmlFor={id + "-off"}>Initially off</Label>
          <p id={id + "-off-description"} className="mt-1 mb-0 text-sm">Reset restores this setting to off; unchecked settings are omitted.</p>
        </div>
      </div>
      <p id={id + "-parent"} role="status" aria-label="Parent state" className="m-0 break-words">Parent state: on={String(on)}, off={String(off)}</p>
      <div className="flex flex-wrap gap-3">
        <Button type="submit">Submit settings</Button>
        <Button type="reset">Reset settings</Button>
      </div>
      <p id={id + "-result"} role="status" aria-label="Form result" className="m-0 break-words">{result}</p>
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
      className="grid gap-4 w-full min-w-0"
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
      <div className="flex items-center gap-3">
        <Switch
          id={id + '-on'}
          name="initialOn"
          checked={on}
          onCheckedChange={setOn}
          aria-describedby={id + '-on-description'}
        />
        <div className="min-w-0 break-words">
          <Label htmlFor={id + '-on'}>Initially on</Label>
          <p
            id={id + '-on-description'}
            className="mt-1 mb-0 text-sm"
          >
            Reset restores this setting to on.
          </p>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <Switch
          id={id + '-off'}
          name="initialOff"
          value="weekly"
          checked={off}
          onCheckedChange={setOff}
          aria-describedby={id + '-off-description'}
        />
        <div className="min-w-0 break-words">
          <Label htmlFor={id + '-off'}>Initially off</Label>
          <p
            id={id + '-off-description'}
            className="mt-1 mb-0 text-sm"
          >
            Reset restores this setting to off; unchecked settings are omitted.
          </p>
        </div>
      </div>
      <p
        id={id + '-parent'}
        role="status"
        aria-label="Parent state"
        className="m-0 break-words"
      >
        Parent state: on={String(on)}, off={String(off)}
      </p>
      <div className="flex flex-wrap gap-3">
        <Button type="submit">
          Submit settings
        </Button>
        <Button type="reset">
          Reset settings
        </Button>
      </div>
      <p
        id={id + '-result'}
        role="status"
        aria-label="Form result"
        className="m-0 break-words"
      >
        {result}
      </p>
    </form>
  );
}
