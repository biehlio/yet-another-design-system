'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { ExampleFrame } from '@/components/docs/example-frame';
import { Checkbox } from '@/components/ui/checkbox';

const linksSource = `import { Button } from "@/components/ui/yads-button";

export default function Example() {
  return (
    <div className="flex flex-wrap gap-4 w-full">
      <Button asChild><a href="#button-link-destination">Visit destination</a></Button>
      <Button asChild disabled><a href="#button-link-destination">Unavailable destination</a></Button>
      <p id="button-link-destination">Link destination</p>
    </div>
  );
}
`;

const pendingSource = `'use client';

import { useState } from "react";
import { Button } from "@/components/ui/yads-button";
import { Label } from "@/components/ui/yads-label";
import { Checkbox } from "@/components/ui/yads-checkbox";

export default function Example() {
  const [loading, setLoading] = useState(true);
  return (
    <div className="grid gap-4">
      <Label>
        <Checkbox checked={loading} onCheckedChange={value => setLoading(value === true)} />
        Navigation pending
      </Label>
      <Button asChild loading={loading}>
        <a href="#button-pending-destination">Continue to destination</a>
      </Button>
      <p role="status">{loading ? "Navigation pending." : "Ready to navigate."}</p>
      <p id="button-pending-destination">Pending link destination</p>
    </div>
  );
}
`;

export function ButtonPendingLink() {
  const [loading, setLoading] = useState(true);
  return (
    <div className="grid gap-4">
      <Label>
        <Checkbox checked={loading} onCheckedChange={value => setLoading(value === true)} />
        Navigation pending
      </Label>
      <Button asChild loading={loading}>
        <a href="#button-pending-destination">Continue to destination</a>
      </Button>
      <p role="status">{loading ? 'Navigation pending.' : 'Ready to navigate.'}</p>
      <p id="button-pending-destination">Pending link destination</p>
    </div>
  );
}

export function ButtonLinkExamples() {
  return <>
    <section id="button-links" tabIndex={-1} aria-labelledby="button-links-title" className="min-w-0 scroll-mt-24 space-y-4">
      <h2 id="button-links-title" className="text-xl font-semibold">
        <a href="#button-links" className="underline-offset-4 hover:underline">Link composition</a>
      </h2>
      <p className="text-sm leading-relaxed">
        Use <code>asChild</code> with one direct semantic <code>a</code> child
        for navigation, and a native button for an action. Enabled anchors keep
        their href, link semantics, child handlers and normal browser navigation.
        Disabled anchors expose <code>aria-disabled</code>, omit href and leave
        the tab order (<code>tabIndex=-1</code>); they remain programmatically
        focusable, unlike natively disabled buttons. Clicks (including child
        handlers), Enter and Space cannot activate them. No native
        <code> disabled</code> attribute is sent to the anchor. The disabled
        and loading guarantees require the direct anchor shown here, not a
        nested Slot or custom component that could override the blocking props.
      </p>
      <ExampleFrame source={linksSource} preview={
        <div className="flex flex-wrap gap-4 w-full">
          <Button asChild><a href="#button-link-destination">Visit destination</a></Button>
          <Button asChild disabled><a href="#button-link-destination">Unavailable destination</a></Button>
          <p id="button-link-destination">Link destination</p>
        </div>
      } />
    </section>
    <section id="button-loading-links" tabIndex={-1} aria-labelledby="button-loading-links-title" className="min-w-0 scroll-mt-24 space-y-4">
      <h2 id="button-loading-links-title" className="text-xl font-semibold">
        <a href="#button-loading-links" className="underline-offset-4 hover:underline">Pending links</a>
      </h2>
      <p className="text-sm leading-relaxed">
        A pending anchor retains focus, its accessible name and dimensions,
        exposes <code>aria-busy</code> and <code>aria-disabled</code>, and stays
        in the tab order by default (an explicit author tabIndex is respected).
        Its href is temporarily omitted so pointer, keyboard,
        auxiliary clicks and context-menu navigation cannot follow it. Child
        click and activation-key handlers are suppressed too. Clear loading on
        success and failure to restore the original link. Keep children and
        labels stable and announce results separately. Explicit disabled wins
        over loading for tab order. This checkbox simulates external pending
        state; Button does not start requests or perform routing for you.
      </p>
      <ExampleFrame source={pendingSource} preview={<ButtonPendingLink />} />
    </section>
  </>;
}
