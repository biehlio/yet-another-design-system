'use client';

import { useId, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { ExampleFrame } from '@/components/docs/example-frame';
import { PlaygroundChoice } from '@/components/docs/playground-choice';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';

const variants = [
  'default',
  'secondary',
  'outline',
  'ghost',
  'link',
  'destructive',
] as const;
const sizes = ['default', 'sm', 'lg', 'icon'] as const;
type IconPlacement = 'none' | 'start' | 'end' | 'only';
const defaults = {
  variant: 'default' as (typeof variants)[number],
  size: 'default' as (typeof sizes)[number],
  label: 'Add item',
  disabled: false,
  loading: false,
  fullWidth: false,
  iconPlacement: 'none' as IconPlacement,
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
      size="${size}"${disabled ? '\n      disabled' : ''}${loading ? '\n      loading' : ''}${fullWidth ? '\n      className="w-full"' : ''}${needsAccessibleLabel ? `\n      aria-label={${jsxString(accessibleLabel)}}` : ''}
    >${leadingIcon ? `\n      ${iconSource}` : ''}${!iconOnly ? `\n      {${jsxString(label)}}` : ''}${trailingIcon ? `\n      ${iconSource}` : ''}
    </Button>
  );
}
`;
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
            className={fullWidth ? 'w-full' : undefined}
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
              <Label>
                Variant
                <PlaygroundChoice label="Variant" value={variant} options={variants}
                  onValueChange={variant => setOptions({ ...options, variant })} />
              </Label>
              <Label>
                Size
                <PlaygroundChoice label="Size" value={size} options={sizes}
                  onValueChange={size => setOptions({ ...options, size })} />
              </Label>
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
              <Label>
                Icon placement
                <PlaygroundChoice label="Icon placement"
                  value={size === 'icon' ? 'only' : iconPlacement}
                  disabled={size === 'icon'}
                  options={[{ value: 'none', label: 'None' }, { value: 'start', label: 'Leading' },
                    { value: 'end', label: 'Trailing' }, { value: 'only', label: 'Icon only' }]}
                  onValueChange={iconPlacement => setOptions({ ...options, iconPlacement })} />
              </Label>
            </div>
            <p className="text-xs">
              Icon-only buttons use the label as their accessible name (or “Add
              item” when blank). Empty or whitespace-only labels always fall
              back to “Add item”, including leading/trailing icons and no icon.
              The icon size always displays only an icon.
            </p>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
              <Label className="flex items-center gap-2">
                <Checkbox checked={disabled}
                  onCheckedChange={value => setOptions({ ...options, disabled: value === true })} />
                Disabled
              </Label>
              <Label className="flex items-center gap-2">
                <Checkbox checked={loading}
                  onCheckedChange={value => setOptions({ ...options, loading: value === true })} />
                Loading
              </Label>
              <Label className="flex items-center gap-2">
                <Checkbox checked={fullWidth}
                  onCheckedChange={value => setOptions({ ...options, fullWidth: value === true })} />
                Full width
              </Label>
              <Button type="button" variant="ghost" className="ml-auto"
                onClick={() => setOptions(defaults)}>
                Reset playground
              </Button>
            </div>
          </div>
        }
      />
    </section>
  );
}
