const imports = `import { Button } from "@/components/ui/yads-button";
import { AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction } from "@/components/ui/yads-alert-dialog";`;

export function basicAlertSource(title: string, description: string) {
  return `"use client";

${imports}

export default function DeleteConfirmation() {
  return <AlertDialog>
    <AlertDialogTrigger asChild><Button type="button" variant="outline">Delete workspace</Button></AlertDialogTrigger>
    <AlertDialogContent>
      <AlertDialogHeader>
        <AlertDialogTitle>{${JSON.stringify(title)}}</AlertDialogTitle>
        <AlertDialogDescription>{${JSON.stringify(description)}}</AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel>Cancel</AlertDialogCancel>
        <AlertDialogAction>Continue</AlertDialogAction>
      </AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>;
}
`;
}

export const controlledAlertSource = `"use client";

import { useState } from "react";
${imports}

export default function ControlledDeletion() {
  const [open, setOpen] = useState(false);
  const [deleted, setDeleted] = useState(false);
  return <div>
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild><Button type="button" variant="outline">Review deletion</Button></AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete Spring launch?</AlertDialogTitle>
          <AlertDialogDescription>Its notes will be removed. This demonstration only changes local state.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={() => setDeleted(true)}>Delete project</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
    <p role="status">{deleted ? "Spring launch deleted locally." : "Spring launch is unchanged."}</p>
    <Button type="button" variant="ghost" onClick={() => setDeleted(false)}>Reset local result</Button>
  </div>;
}
`;

export const asyncAlertSource = `"use client";

import { useRef, useState } from "react";
${imports}

export default function AsyncDeletion() {
  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [fail, setFail] = useState(true);
  const [error, setError] = useState("");
  const [deleted, setDeleted] = useState(false);
  const attempt = useRef(0);
  function changeOpen(next: boolean) {
    attempt.current += 1;
    setPending(false);
    setError("");
    setOpen(next);
  }
  async function confirm() {
    const current = ++attempt.current;
    setError("");
    setPending(true);
    // A local delay, not a request. Ignore completion after cancellation/reopening.
    await new Promise(resolve => setTimeout(resolve, 600));
    if (current !== attempt.current) return;
    setPending(false);
    if (fail) {
      setError("Deletion failed locally. Clear Simulate failure and retry.");
      return;
    }
    setDeleted(true);
    changeOpen(false);
  }
  return <div>
    <AlertDialog open={open} onOpenChange={changeOpen}>
      <AlertDialogTrigger asChild><Button type="button" variant="outline">Try async deletion</Button></AlertDialogTrigger>
      <AlertDialogContent aria-busy={pending}>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete saved reports?</AlertDialogTitle>
          <AlertDialogDescription>Reports cannot be restored. This demo waits locally and sends no request.</AlertDialogDescription>
        </AlertDialogHeader>
        <label><input type="checkbox" checked={fail} disabled={pending} onChange={event => setFail(event.target.checked)} /> Simulate failure</label>
        {error && <p role="alert">{error}</p>}
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction disabled={pending} onClick={event => { event.preventDefault(); void confirm(); }}>{pending ? "Deleting…" : "Delete reports"}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
    <p role="status">{deleted ? "Reports deleted locally." : "Reports are unchanged."}</p>
  </div>;
}
`;

export const customAlertSource = `"use client";

${imports}

export default function CustomConfirmation() {
  return <>
    <style>{\`.wide-confirmation.wide-confirmation { width: min(40rem, calc(100% - 2rem)); border-width: 2px; border-style: dashed; }\`}</style>
    <AlertDialog>
      <AlertDialogTrigger asChild><Button type="button" variant="outline">Review backup</Button></AlertDialogTrigger>
      <AlertDialogContent className="wide-confirmation">
        <AlertDialogHeader>
          <AlertDialogTitle>Remove this backup?</AlertDialogTitle>
          <AlertDialogDescription>You will no longer be able to restore from this backup. No data is removed in this preview.</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel asChild><Button type="button" variant="outline">Keep backup</Button></AlertDialogCancel>
          <AlertDialogAction>Remove backup</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </>;
}
`;
