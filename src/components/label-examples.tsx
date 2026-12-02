'use client';

import { useId } from 'react';
import { Label } from '@/components/ui/label';

const fieldStyle = { display: 'grid', gap: '0.5rem', width: '100%', maxWidth: '22rem' };
const inputStyle = { boxSizing: 'border-box' as const, width: '100%', minWidth: 0, padding: '0.5rem', border: '1px solid currentColor', borderRadius: 0, background: 'transparent', color: 'inherit', font: 'inherit' };

export function LabelUsage() {
  const id = useId();
  return <div style={fieldStyle}>
    <Label htmlFor={id}>Display name</Label>
    <input id={id} name="displayName" autoComplete="nickname" type="text" style={inputStyle} />
  </div>;
}

export function LabelRequired() {
  const id = useId();
  return <div style={fieldStyle}>
    <Label htmlFor={id}>Email (required)</Label>
    <input id={id} name="email" autoComplete="email" type="email" required aria-describedby={`${id}-help`} style={inputStyle} />
    <p id={`${id}-help`} style={{ margin: 0, fontSize: '0.875rem' }}>We only use this address for account updates.</p>
  </div>;
}

export function LabelCustomization() {
  const id = useId();
  return <div style={fieldStyle}>
    <style>{`.account-label { display: block; border-inline-start: 3px solid currentColor; padding-inline-start: 0.5rem; letter-spacing: 0.06em; }`}</style>
    <Label htmlFor={id} className="account-label">Account name</Label>
    <input id={id} name="accountName" type="text" style={inputStyle} />
  </div>;
}

// Each frame copies a complete installed-path module, including companion styles.
const sourceHeader = `'use client';

import { useId } from 'react';
import { Label } from '@/components/ui/yads-label';

const fieldStyle = { display: 'grid', gap: '0.5rem', width: '100%', maxWidth: '22rem' };
const inputStyle = { boxSizing: 'border-box' as const, width: '100%', minWidth: 0, padding: '0.5rem', border: '1px solid currentColor', borderRadius: 0, background: 'transparent', color: 'inherit', font: 'inherit' };
`;

export const labelUsageSource = `${sourceHeader}
export default function LabelUsage() {
  const id = useId();
  return <div style={fieldStyle}>
    <Label htmlFor={id}>Display name</Label>
    <input id={id} name="displayName" autoComplete="nickname" type="text" style={inputStyle} />
  </div>;
}
`;

export const labelRequiredSource = `${sourceHeader}
export default function LabelRequired() {
  const id = useId();
  return <div style={fieldStyle}>
    <Label htmlFor={id}>Email (required)</Label>
    <input id={id} name="email" autoComplete="email" type="email" required aria-describedby={id + '-help'} style={inputStyle} />
    <p id={id + '-help'} style={{ margin: 0, fontSize: '0.875rem' }}>We only use this address for account updates.</p>
  </div>;
}
`;

export const labelCustomizationSource = `${sourceHeader}
export default function LabelCustomization() {
  const id = useId();
  return <div style={fieldStyle}>
    <style>{'.account-label { display: block; border-inline-start: 3px solid currentColor; padding-inline-start: 0.5rem; letter-spacing: 0.06em; }'}</style>
    <Label htmlFor={id} className="account-label">Account name</Label>
    <input id={id} name="accountName" type="text" style={inputStyle} />
  </div>;
}
`;
