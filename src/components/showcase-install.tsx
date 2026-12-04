"use client";

import { useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/button';

<<<<<<< HEAD
export function ShowcaseInstall({ item, snippet, heading = 'Install from GitHub' }: { item: 'alert' | 'progress' | 'alert-dialog' | 'popover' | 'tooltip' | 'accordion' | 'field' | 'input-group' | 'button' | 'card' | 'switch' | 'dialog' | 'checkbox' | 'input' | 'radio-group' | 'textarea' | 'label' | 'dropdown-menu' | 'select' | 'native-select' | 'slider' | 'tabs'; snippet?: string; heading?: ReactNode }) {
=======
export function ShowcaseInstall({ item, snippet, heading = 'Install from GitHub' }: { item: 'badge' | 'progress' | 'alert-dialog' | 'popover' | 'tooltip' | 'accordion' | 'field' | 'input-group' | 'button' | 'card' | 'switch' | 'dialog' | 'checkbox' | 'input' | 'radio-group' | 'textarea' | 'label' | 'dropdown-menu' | 'select' | 'native-select' | 'slider' | 'tabs'; snippet?: string; heading?: ReactNode }) {
>>>>>>> 6c3df18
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
      <Button type="button" variant="ghost" onClick={copy}>Copy command</Button>
      <span className="ml-2 text-sm" role="status">{notice}</span>
    </div>
<<<<<<< HEAD
    {item !== 'alert' && item !== 'progress' && item !== 'field' && item !== 'tabs' && <p className="text-sm">{item === 'alert-dialog' ? 'Alert Dialog samples include their layout styles. Install Button separately when imported by a sample.' : item === 'popover' ? 'Popover samples include their layout styles. Install Button, Input and Field separately when imported by a sample.' : item === 'tooltip' ? 'Tooltip samples include their layout styles. Install Button separately when imported by a sample.' : item === 'input-group' ? 'Input Group samples include their layout styles and need only this registry item.' : 'Documentation samples use basic Tailwind utilities for layout. Install each YADS component imported by the sample.'}</p>}
=======
    {item !== 'badge' && item !== 'progress' && item !== 'field' && item !== 'tabs' && <p className="text-sm">{item === 'alert-dialog' ? 'Alert Dialog samples include their layout styles. Install Button separately when imported by a sample.' : item === 'popover' ? 'Popover samples include their layout styles. Install Button, Input and Field separately when imported by a sample.' : item === 'tooltip' ? 'Tooltip samples include their layout styles. Install Button separately when imported by a sample.' : item === 'input-group' ? 'Input Group samples include their layout styles and need only this registry item.' : 'Documentation samples use basic Tailwind utilities for layout. Install each YADS component imported by the sample.'}</p>}
>>>>>>> 6c3df18
    {snippet !== undefined && <><h2 className="text-lg font-semibold">Use in React</h2>
      <pre className="overflow-auto border p-3 text-sm"><code>{snippet}</code></pre></>}
  </>;
}
