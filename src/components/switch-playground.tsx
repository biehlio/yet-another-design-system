'use client';

import { useId, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { PlaygroundChoice } from '@/components/docs/playground-choice';
import { ExampleFrame } from '@/components/docs/example-frame';

const defaults = {
  checked: false,
  disabled: false,
  label: 'Push notifications',
  description: 'Receive updates about your account.',
  labelPosition: 'end' as 'start' | 'end',
};

// String expressions preserve arbitrary reader text without interpreting it as JSX.
const jsxString = (value: string) =>
  JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');

export function SwitchPlayground() {
  const id = useId();
  const controlId = `${id}-switch`;
  const descriptionId = `${id}-description`;
  const titleId = `${id}-title`;
  const [options, setOptions] = useState(defaults);
  const { checked, disabled, label, description, labelPosition } = options;
  const hasLabel = Boolean(label.trim());
  const hasDescription = Boolean(description.trim());
  const source = `"use client";

import { useId, useState } from "react";
import { Switch } from "@/components/ui/yads-switch";
import { Label } from "@/components/ui/yads-label";

export default function Example() {
  const id = useId();
  const controlId = id + "-switch";
  const descriptionId = id + "-description";
  const [checked, setChecked] = useState(${checked});

  return (
    <div className="flex ${labelPosition === 'start' ? 'flex-row-reverse' : 'flex-row'} items-center gap-3 w-full max-w-md">
      <Switch
        id={controlId}
        checked={checked}
        onCheckedChange={setChecked}${disabled ? '\n        disabled' : ''}${!hasLabel ? '\n        aria-label={"Push notifications"}' : ''}${hasDescription ? '\n        aria-describedby={descriptionId}' : ''}
      />
      <div className="flex-1 min-w-0 break-words whitespace-pre-wrap">${
        hasLabel
          ? `
        <Label htmlFor={controlId}>{${jsxString(label)}}</Label>`
          : ''
      }${
        hasDescription
          ? `
        <p id={descriptionId} className="mt-1 mb-0 text-sm">{${jsxString(description)}}</p>`
          : ''
      }
        <span role="status" className="block mt-1 text-sm">{checked ? "On" : "Off"}</span>
      </div>
    </div>
  );
}
`;
  const fieldClass =
    'mt-2 block w-full min-w-0 border border-input bg-background p-2 text-sm';
  return (
    <section
      id="switch-playground"
      tabIndex={-1}
      aria-labelledby={titleId}
      className="min-w-0 space-y-4"
    >
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id={titleId} className="text-xl font-semibold">
          <a
            href="#switch-playground"
            className="underline-offset-4 hover:underline"
          >
            Usage playground
          </a>
        </h2>
        <span className="text-xs">Configure. Preview. Copy.</span>
      </div>
      <p className="text-sm leading-relaxed">
        Configure this controlled switch, then copy its current state.{' '}
        <a href="#switch-api" className="underline underline-offset-4">Defaults and API</a>.
      </p>
      <ExampleFrame
        source={source}
        preview={
          <div
            className={`flex ${labelPosition === 'start' ? 'flex-row-reverse' : 'flex-row'} items-center gap-3 w-full max-w-md`}
          >
            <Switch
              id={controlId}
              checked={checked}
              onCheckedChange={(value) =>
                setOptions({ ...options, checked: value })
              }
              disabled={disabled}
              aria-label={!hasLabel ? 'Push notifications' : undefined}
              aria-describedby={hasDescription ? descriptionId : undefined}
            />
            <div
              className="flex-1 min-w-0 break-words whitespace-pre-wrap"
            >
              {hasLabel && <Label htmlFor={controlId}>{label}</Label>}
              {hasDescription && (
                <p
                  id={descriptionId}
                  className="mt-1 mb-0 text-sm"
                >
                  {description}
                </p>
              )}
              <span
                role="status"
                className="block mt-1 text-sm"
              >
                {checked ? 'On' : 'Off'}
              </span>
            </div>
          </div>
        }
        controls={
          <div className="space-y-5 text-sm">
            <div className="grid gap-4 sm:grid-cols-2">
              <Label>
                Label
                <Input
                  className="mt-2 w-full"
                  value={label}
                  onChange={(event) =>
                    setOptions({ ...options, label: event.target.value })
                  }
                />
              </Label>
              <div>
                <Label htmlFor={`${id}-description-input`}>Description</Label>
                <textarea
                  id={`${id}-description-input`}
                  className={fieldClass}
                  value={description}
                  onChange={(event) =>
                    setOptions({ ...options, description: event.target.value })
                  }
                />
              </div>
              <Label>
                Label position
                <PlaygroundChoice label="Label position" value={labelPosition}
                  options={[{ value: 'end', label: 'After switch' }, { value: 'start', label: 'Before switch' }]}
                  onValueChange={labelPosition => setOptions({ ...options, labelPosition })} />
              </Label>
            </div>
            <p className="text-xs leading-relaxed">
              Label, description and label position are composition controls,
              not Switch props. Blank or whitespace-only labels use “Push
              notifications” as the accessible name. Blank descriptions are
              omitted. Click the visible label or use Tab, Space and Enter to
              try the switch.
            </p>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
              <Label className="flex items-center gap-2">
                <Checkbox checked={checked}
                  onCheckedChange={value => setOptions({ ...options, checked: value === true })} />
                Checked
              </Label>
              <Label className="flex items-center gap-2">
                <Checkbox checked={disabled}
                  onCheckedChange={value => setOptions({ ...options, disabled: value === true })} />
                Disabled
              </Label>
              <Button
                type="button"
                variant="ghost" className="ml-auto"
                onClick={() => setOptions(defaults)}
              >
                Reset playground
              </Button>
            </div>
          </div>
        }
      />
    </section>
  );
}
