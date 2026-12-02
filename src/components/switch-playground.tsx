'use client';

import { useId, useState } from 'react';
import { Switch } from '@/components/ui/switch';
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

export default function Example() {
  const id = useId();
  const controlId = id + "-switch";
  const descriptionId = id + "-description";
  const [checked, setChecked] = useState(${checked});

  return (
    <div style={{ display: "flex", flexDirection: "${labelPosition === 'start' ? 'row-reverse' : 'row'}", alignItems: "center", gap: "0.75rem", width: "100%", maxWidth: "28rem" }}>
      <Switch
        id={controlId}
        checked={checked}
        onCheckedChange={setChecked}${disabled ? '\n        disabled' : ''}${!hasLabel ? '\n        aria-label={"Push notifications"}' : ''}${hasDescription ? '\n        aria-describedby={descriptionId}' : ''}
      />
      <div style={{ flex: 1, minWidth: 0, overflowWrap: "anywhere", whiteSpace: "pre-wrap" }}>${
        hasLabel
          ? `
        <label htmlFor={controlId}>{${jsxString(label)}}</label>`
          : ''
      }${
        hasDescription
          ? `
        <p id={descriptionId} style={{ margin: "0.25rem 0 0", fontSize: "0.875rem" }}>{${jsxString(description)}}</p>`
          : ''
      }
        <span role="status" style={{ display: "block", marginTop: "0.25rem", fontSize: "0.875rem" }}>{checked ? "On" : "Off"}</span>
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
        This playground is controlled: <code>checked</code> and{' '}
        <code>onCheckedChange</code> keep the preview and controls in sync. Copy
        source starts with the current checked state. Defaults: off, enabled,
        “Push notifications”, “Receive updates about your account.”, label after
        the switch.
      </p>
      <ExampleFrame
        source={source}
        preview={
          <div
            style={{
              display: 'flex',
              flexDirection: labelPosition === 'start' ? 'row-reverse' : 'row',
              alignItems: 'center',
              gap: '0.75rem',
              width: '100%',
              maxWidth: '28rem',
            }}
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
              style={{
                flex: 1,
                minWidth: 0,
                overflowWrap: 'anywhere',
                whiteSpace: 'pre-wrap',
              }}
            >
              {hasLabel && <label htmlFor={controlId}>{label}</label>}
              {hasDescription && (
                <p
                  id={descriptionId}
                  style={{ margin: '0.25rem 0 0', fontSize: '0.875rem' }}
                >
                  {description}
                </p>
              )}
              <span
                role="status"
                style={{
                  display: 'block',
                  marginTop: '0.25rem',
                  fontSize: '0.875rem',
                }}
              >
                {checked ? 'On' : 'Off'}
              </span>
            </div>
          </div>
        }
        controls={
          <div className="space-y-5 text-sm">
            <div className="grid gap-4 sm:grid-cols-2">
              <label>
                Label
                <input
                  className={fieldClass}
                  value={label}
                  onChange={(event) =>
                    setOptions({ ...options, label: event.target.value })
                  }
                />
              </label>
              <div>
                <label htmlFor={`${id}-description-input`}>Description</label>
                <textarea
                  id={`${id}-description-input`}
                  className={fieldClass}
                  value={description}
                  onChange={(event) =>
                    setOptions({ ...options, description: event.target.value })
                  }
                />
              </div>
              <label>
                Label position
                <select
                  className={fieldClass}
                  value={labelPosition}
                  onChange={(event) =>
                    setOptions({
                      ...options,
                      labelPosition:
                        event.target.value === 'start' ? 'start' : 'end',
                    })
                  }
                >
                  <option value="end">After switch</option>
                  <option value="start">Before switch</option>
                </select>
              </label>
            </div>
            <p className="text-xs leading-relaxed">
              Label, description and label position are composition controls,
              not Switch props. Blank or whitespace-only labels use “Push
              notifications” as the accessible name. Blank descriptions are
              omitted. Click the visible label or use Tab, Space and Enter to
              try the switch.
            </p>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={(event) =>
                    setOptions({ ...options, checked: event.target.checked })
                  }
                />
                Checked
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={disabled}
                  onChange={(event) =>
                    setOptions({ ...options, disabled: event.target.checked })
                  }
                />
                Disabled
              </label>
              <button
                type="button"
                className="ml-auto underline underline-offset-4"
                onClick={() => setOptions(defaults)}
              >
                Reset playground
              </button>
            </div>
          </div>
        }
      />
    </section>
  );
}
