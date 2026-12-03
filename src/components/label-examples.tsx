'use client';

import { useId } from 'react';
import { Label } from '@/components/ui/label';

const fieldClass = 'grid gap-2 w-full max-w-sm';
const inputClass = 'box-border w-full min-w-0 p-2 border border-current rounded-none bg-transparent text-inherit [font:inherit]';

export function LabelUsage() {
  const id = useId();
  return <div className={fieldClass}>
    <Label htmlFor={id}>Display name</Label>
    <input id={id} name="displayName" autoComplete="nickname" type="text" className={inputClass} />
  </div>;
}

export function LabelRequired() {
  const id = useId();
  return <div className={fieldClass}>
    <Label htmlFor={id}>Email (required)</Label>
    <input id={id} name="email" autoComplete="email" type="email" required aria-describedby={`${id}-help`} className={inputClass} />
    <p id={`${id}-help`} className="m-0 text-sm">We only use this address for account updates.</p>
  </div>;
}

export function LabelCustomization() {
  const id = useId();
  return <div className={fieldClass}>
    <style>{`.account-label { display: block; border-inline-start: 3px solid currentColor; padding-inline-start: 0.5rem; letter-spacing: 0.06em; }`}</style>
    <Label htmlFor={id} className="account-label">Account name</Label>
    <input id={id} name="accountName" type="text" className={inputClass} />
  </div>;
}

// Each frame copies a complete installed-path module, including companion styles.
const sourceHeader = `'use client';

import { useId } from 'react';
import { Label } from '@/components/ui/yads-label';

const fieldClass = 'grid gap-2 w-full max-w-sm';
const inputClass = 'box-border w-full min-w-0 p-2 border border-current rounded-none bg-transparent text-inherit [font:inherit]';
`;

export const labelUsageSource = `${sourceHeader}
export default function LabelUsage() {
  const id = useId();
  return <div className={fieldClass}>
    <Label htmlFor={id}>Display name</Label>
    <input id={id} name="displayName" autoComplete="nickname" type="text" className={inputClass} />
  </div>;
}
`;

export const labelRequiredSource = `${sourceHeader}
export default function LabelRequired() {
  const id = useId();
  return <div className={fieldClass}>
    <Label htmlFor={id}>Email (required)</Label>
    <input id={id} name="email" autoComplete="email" type="email" required aria-describedby={id + '-help'} className={inputClass} />
    <p id={id + '-help'} className="m-0 text-sm">We only use this address for account updates.</p>
  </div>;
}
`;

export const labelCustomizationSource = `${sourceHeader}
export default function LabelCustomization() {
  const id = useId();
  return <div className={fieldClass}>
    <style>{'.account-label { display: block; border-inline-start: 3px solid currentColor; padding-inline-start: 0.5rem; letter-spacing: 0.06em; }'}</style>
    <Label htmlFor={id} className="account-label">Account name</Label>
    <input id={id} name="accountName" type="text" className={inputClass} />
  </div>;
}
`;
