'use client';

import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction } from '@/components/ui/alert-dialog';
import { ExampleFrame } from '@/components/docs/example-frame';
import { basicAlertSource, controlledAlertSource, asyncAlertSource, customAlertSource } from './alert-dialog-sources';

export const alertTitle = 'Are you absolutely sure?';
export const alertDescription = 'This action cannot be undone. This will permanently delete your workspace and its saved notes.';

export function BasicAlertDialog({ title = alertTitle, description = alertDescription }: { title?: string; description?: string }) {
  return <AlertDialog>
    <AlertDialogTrigger asChild><Button type="button" variant="outline">Delete workspace</Button></AlertDialogTrigger>
    <AlertDialogContent>
      <AlertDialogHeader><AlertDialogTitle>{title}</AlertDialogTitle><AlertDialogDescription>{description}</AlertDialogDescription></AlertDialogHeader>
      <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction>Continue</AlertDialogAction></AlertDialogFooter>
    </AlertDialogContent>
  </AlertDialog>;
}

export function ControlledDeletion() {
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

export function AsyncDeletion() {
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

export function CustomConfirmation() {
  return <>
    <style>{`.wide-confirmation.wide-confirmation { width: min(40rem, calc(100% - 2rem)); border-width: 2px; border-style: dashed; }`}</style>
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

export function AlertDialogPlayground() {
  const [title, setTitle] = useState(alertTitle);
  const [description, setDescription] = useState(alertDescription);
  const safeTitle = title.trim() || alertTitle;
  const safeDescription = description.trim() || alertDescription;
  return <section id="alert-dialog-playground" tabIndex={-1} aria-labelledby="alert-dialog-playground-title" className="space-y-4">
    <h2 id="alert-dialog-playground-title" className="text-xl font-semibold"><a href="#alert-dialog-playground">Usage playground</a></h2>
    <p>Write the decision and its consequence. Cancel receives focus; Continue only closes this uncontrolled preview and deletes nothing.</p>
    <ExampleFrame source={basicAlertSource(safeTitle, safeDescription)} preview={<BasicAlertDialog title={safeTitle} description={safeDescription} />} controls={<div className="grid gap-4">
      <label className="grid gap-2">Title<Input value={title} onChange={event => setTitle(event.target.value)} /></label>
      <label className="grid gap-2">Description<Input value={description} onChange={event => setDescription(event.target.value)} /></label>
      <Button type="button" variant="ghost" className="justify-self-start" onClick={() => { setTitle(alertTitle); setDescription(alertDescription); }}>Reset playground</Button>
    </div>} />
  </section>;
}

export function AlertDialogExamples() {
  return <>
    <section id="alert-dialog-controlled" tabIndex={-1} aria-labelledby="alert-dialog-controlled-title" className="space-y-4">
      <h2 id="alert-dialog-controlled-title" className="text-xl font-semibold"><a href="#alert-dialog-controlled">Controlled confirmation</a></h2>
      <p>Only Delete project changes local state. Action closes through onOpenChange; Cancel and Escape close without changing the result. Clicking outside never dismisses. Reset restores the demonstration, not real deleted data.</p>
      <ExampleFrame source={controlledAlertSource} preview={<ControlledDeletion />} />
    </section>
    <section id="alert-dialog-async" tabIndex={-1} aria-labelledby="alert-dialog-async-title" className="space-y-4">
      <h2 id="alert-dialog-async-title" className="text-xl font-semibold"><a href="#alert-dialog-async">Async confirmation</a></h2>
      <p>Action normally closes immediately; an async handler alone does not delay it. This example calls preventDefault synchronously, then waits 600ms locally. Failure stays open with an announced error; success explicitly closes. Cancel and Escape remain available while pending and invalidate that attempt, so its later completion cannot change the result or close a newly opened dialog. No request is sent.</p>
      <ExampleFrame source={asyncAlertSource} preview={<AsyncDeletion />} />
    </section>
    <section id="alert-dialog-customization" tabIndex={-1} aria-labelledby="alert-dialog-customization-title" className="space-y-4">
      <h2 id="alert-dialog-customization-title" className="text-xl font-semibold"><a href="#alert-dialog-customization">Customization</a></h2>
      <p>Content accepts className and style. This complete recipe widens the panel and changes its border while keeping focus and theme colors. Cancel composes a separately installed Button through asChild; use one ref-forwarding child that accepts native button props. Action and Cancel are already styled native buttons without Button.</p>
      <ExampleFrame source={customAlertSource} preview={<CustomConfirmation />} />
      <p>The nearest explicit .light or .dark ancestor of the root is carried into the body portal and observed live, including light islands. Light is the fallback. Content exposes --yads-alert-dialog-background, --yads-alert-dialog-foreground, --yads-alert-dialog-muted, --yads-alert-dialog-border and --yads-alert-dialog-ring. Check contrast in both themes. Target Content’s own class, not a page-wrapper descendant: the panel is portalled.</p>
    </section>
  </>;
}
