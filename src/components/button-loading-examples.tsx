'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ExampleFrame } from '@/components/docs/example-frame';

const staticSource = `import { Button } from "@/components/ui/yads-button";

export default function Example() {
  return <Button loading>Save changes</Button>;
}
`;

const interactiveSource = `'use client';

import { useState } from "react";
import { Button } from "@/components/ui/yads-button";

export default function Example() {
  const [loading, setLoading] = useState(false);
  const [completed, setCompleted] = useState(0);

  async function save() {
    if (loading) return;
    setLoading(true);
    // Simulate a request. Replace this delay with your own async operation.
    await new Promise((resolve) => setTimeout(resolve, 1500));
    setCompleted((count) => count + 1);
    setLoading(false);
  }

  return (
    <div style={{ width: "100%" }}>
      <Button type="button" loading={loading} onClick={save}>
        Save changes
      </Button>
      <p role="status">
        {loading ? "Saving changes…" : completed
          ? "Changes saved. Completed saves: " + completed + "."
          : "Ready to save."}
      </p>
    </div>
  );
}
`;

export function ButtonLoadingAction() {
  const [loading, setLoading] = useState(false);
  const [completed, setCompleted] = useState(0);

  async function save() {
    if (loading) return;
    setLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 1500));
    setCompleted((count) => count + 1);
    setLoading(false);
  }

  return (
    <div style={{ width: "100%" }}>
      <Button type="button" loading={loading} onClick={save}>
        Save changes
      </Button>
      <p role="status">
        {loading ? 'Saving changes…' : completed
          ? `Changes saved. Completed saves: ${completed}.`
          : 'Ready to save.'}
      </p>
    </div>
  );
}

export function ButtonLoadingExamples() {
  return (
    <>
      <section id="loading" tabIndex={-1} aria-labelledby="loading-title" className="min-w-0 scroll-mt-24 space-y-4">
        <h2 id="loading-title" className="text-xl font-semibold">
          <a href="#loading" className="underline-offset-4 hover:underline">Static loading</a>
        </h2>
        <p className="text-sm leading-relaxed">
          <code>loading</code> is a boolean, defaulting to <code>false</code>.
          Native buttons retain focus, their accessible name and their width
          while busy. Repeated clicks, Enter and Space are suppressed. Keep
          children and labels unchanged during the request; announce progress
          and completion in a separate status region. Spinner motion stops when
          reduced motion is preferred.
        </p>
        <p className="text-sm leading-relaxed">
          Native <code>disabled</code> still takes precedence, including when
          combined with loading: it removes the button from the tab order.
          Composed anchors also support loading: they keep focus and link
          semantics while navigation is blocked. See <a href="#button-loading-links" className="underline">Pending links</a>.
          Use an ordinary button for async actions, not an anchor.
        </p>
        <ExampleFrame source={staticSource} preview={<Button loading>Save changes</Button>} />
      </section>
      <section id="loading-action" tabIndex={-1} aria-labelledby="loading-action-title" className="min-w-0 scroll-mt-24 space-y-4">
        <h2 id="loading-action-title" className="text-xl font-semibold">
          <a href="#loading-action" className="underline-offset-4 hover:underline">Interactive loading</a>
        </h2>
        <p className="text-sm leading-relaxed">
          Try Save changes. This simulated request completes after 1.5 seconds;
          the status below reports its outcome. In your app, clear loading on
          success and failure and report the real result.
        </p>
        <ExampleFrame source={interactiveSource} preview={<ButtonLoadingAction />} />
      </section>
    </>
  );
}
