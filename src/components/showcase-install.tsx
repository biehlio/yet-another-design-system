"use client";

import { useState, type ReactNode } from 'react';

export function ShowcaseInstall({ item, snippet, heading = 'Install from GitHub' }: { item: 'button' | 'card' | 'switch' | 'dialog' | 'dropdown-menu' | 'input' | 'label' | 'checkbox'; snippet?: string; heading?: ReactNode }) {
  const [notice, setNotice] = useState('');
  const command = `pnpm dlx shadcn@4.23.1 add biehlio/yet-another-design-system/${item}#${process.env.YADS_REGISTRY_REVISION}`;
  async function copy() {
    try {
      await navigator.clipboard.writeText(command);
      setNotice('Install command copied.');
    } catch {
      setNotice('Select and copy the command above.');
    }
  }
  return <>
    <h2 className="text-lg font-semibold">{heading}</h2>
    <div className="space-y-2"><code className="block break-all border p-3 text-sm" data-install-command>{command}</code>
      <button className="underline underline-offset-4" onClick={copy}>Copy command</button>
      <span className="ml-2 text-sm" role="status">{notice}</span>
    </div>
    {snippet !== undefined && <><h2 className="text-lg font-semibold">Use in React</h2>
      <pre className="overflow-auto border p-3 text-sm"><code>{snippet}</code></pre></>}
  </>;
}
