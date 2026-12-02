'use client';

import { useId, useState } from 'react';
import { Button } from '@/components/ui/button';
import { ExampleFrame } from '@/components/docs/example-frame';

const variants = [
  'default',
  'secondary',
  'outline',
  'ghost',
  'link',
  'destructive',
] as const;
const sizes = ['default', 'sm', 'lg', 'icon'] as const;
const iconPlacements = ['none', 'start', 'end', 'only'] as const;
const defaults = {
  variant: 'secondary' as (typeof variants)[number],
  size: 'default' as (typeof sizes)[number],
  label: 'Add item',
  disabled: false,
  loading: false,
  fullWidth: false,
  iconPlacement: 'none' as (typeof iconPlacements)[number],
};

// JSON string expressions keep quotes, braces, newlines and markup literal in JSX.
const jsxString = (value: string) =>
  JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
const iconSource =
  '<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M12 5v14M5 12h14" /></svg>';

function AddIcon() {
  return (
    <svg
      aria-hidden="true"
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

export function ButtonPlayground() {
  const titleId = useId();
  const [options, setOptions] = useState(defaults);
  const { variant, size, label, disabled, loading, fullWidth, iconPlacement } = options;
  const iconOnly = size === 'icon' || iconPlacement === 'only';
  const accessibleLabel = label.trim() ? label : 'Add item';
  const needsAccessibleLabel = iconOnly || !label.trim();
  const leadingIcon = iconOnly || iconPlacement === 'start';
  const trailingIcon = !iconOnly && iconPlacement === 'end';
  const source = `import { Button } from "@/components/ui/yads-button";

export default function Example() {
  return (
    <Button
      variant="${variant}"
      size="${size}"${disabled ? '\n      disabled' : ''}${loading ? '\n      loading' : ''}${fullWidth ? '\n      style={{ width: "100%" }}' : ''}${needsAccessibleLabel ? `\n      aria-label={${jsxString(accessibleLabel)}}` : ''}
    >${leadingIcon ? `\n      ${iconSource}` : ''}${!iconOnly ? `\n      {${jsxString(label)}}` : ''}${trailingIcon ? `\n      ${iconSource}` : ''}
    </Button>
  );
}
`;
  const fieldClass =
    'mt-2 block w-full min-w-0 border border-input bg-background p-2 text-sm';
  return (
    <section id="button-playground" tabIndex={-1} aria-labelledby={titleId} className="min-w-0 space-y-4">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 id={titleId} className="text-xl font-semibold">
          <a href="#button-playground" className="underline-offset-4 hover:underline">Usage playground</a>
        </h2>
        <span className="text-xs">Configure. Preview. Copy.</span>
      </div>
      <ExampleFrame
        source={source}
        preview={
          <Button
            variant={variant}
            size={size}
            disabled={disabled}
            loading={loading}
            style={fullWidth ? { width: '100%' } : undefined}
            aria-label={needsAccessibleLabel ? accessibleLabel : undefined}
          >
            {leadingIcon && <AddIcon />}
            {!iconOnly && label}
            {trailingIcon && <AddIcon />}
          </Button>
        }
        controls={
          <div className="space-y-5 text-sm">
            <div className="grid gap-4 sm:grid-cols-2">
              <label>
                Variant
                <select
                  className={fieldClass}
                  value={variant}
                  onChange={(event) =>
                    setOptions({
                      ...options,
                      variant:
                        variants.find(
                          (value) => value === event.target.value,
                        ) ?? defaults.variant,
                    })
                  }
                >
                  {variants.map((value) => (
                    <option key={value}>{value}</option>
                  ))}
                </select>
              </label>
              <label>
                Size
                <select
                  className={fieldClass}
                  value={size}
                  onChange={(event) =>
                    setOptions({
                      ...options,
                      size:
                        sizes.find((value) => value === event.target.value) ??
                        defaults.size,
                    })
                  }
                >
                  {sizes.map((value) => (
                    <option key={value}>{value}</option>
                  ))}
                </select>
              </label>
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
              <label>
                Icon placement
                <select
                  className={fieldClass}
                  value={size === 'icon' ? 'only' : iconPlacement}
                  disabled={size === 'icon'}
                  onChange={(event) =>
                    setOptions({
                      ...options,
                      iconPlacement:
                        iconPlacements.find(
                          (value) => value === event.target.value,
                        ) ?? defaults.iconPlacement,
                    })
                  }
                >
                  <option value="none">None</option>
                  <option value="start">Leading</option>
                  <option value="end">Trailing</option>
                  <option value="only">Icon only</option>
                </select>
              </label>
            </div>
            <p className="text-xs">
              Icon-only buttons use the label as their accessible name (or “Add
              item” when blank). Empty or whitespace-only labels always fall
              back to “Add item”, including leading/trailing icons and no icon.
              The icon size always displays only an icon.
            </p>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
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
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={loading}
                  onChange={(event) =>
                    setOptions({ ...options, loading: event.target.checked })
                  }
                />
                Loading
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={fullWidth}
                  onChange={(event) =>
                    setOptions({ ...options, fullWidth: event.target.checked })
                  }
                />
                Full width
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
