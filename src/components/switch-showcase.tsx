"use client";

import { useState } from 'react';
import { Switch } from '@/components/ui/switch';
import { ShowcaseInstall } from './showcase-install';

export function SwitchShowcase() {
  const [checked, setChecked] = useState(false);
  const [disabled, setDisabled] = useState(false);
  const snippet = `import { Switch } from "@/components/ui/yads-switch";

export default function Example() {
  return (
    <div className="flex items-center gap-3">
      <Switch id="notifications" defaultChecked={${checked}}${disabled ? ' disabled' : ''} />
      <label htmlFor="notifications">Push notifications</label>
    </div>
  );
}`;

  return <section id="switch" aria-labelledby="switch-title" className="mx-auto max-w-3xl space-y-6">
    <h2 id="switch-title" className="text-5xl font-bold tracking-tight">Switch</h2>
    <p>Turn a setting on or off. Click the label or use Tab and Space to try the control.</p>
    <div className="flex min-h-32 flex-wrap items-center justify-center gap-3 border border-border p-8">
      <Switch id="switch-notifications" checked={checked} onCheckedChange={setChecked} disabled={disabled} />
      <label htmlFor="switch-notifications">Push notifications</label>
      <span className="text-sm" role="status">{checked ? 'On' : 'Off'}</span>
    </div>
    <label className="flex items-center gap-2 text-sm">
      <input type="checkbox" checked={disabled} onChange={e => setDisabled(e.target.checked)} /> Disabled
    </label>
    <ShowcaseInstall item="switch" snippet={snippet} />
  </section>;
}
