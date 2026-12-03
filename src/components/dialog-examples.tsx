'use client';

import { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from '@/components/ui/yads-dialog';
import { ExampleFrame } from '@/components/docs/example-frame';
import { basicSource, confirmationSource } from '@/components/dialog-sources';

export function BasicDialog({ title = 'About this workspace', description = 'A shared home for project notes and decisions.' }: { title?: string; description?: string }) {
  return <Dialog>
    <DialogTrigger asChild><Button type="button" variant="outline">About workspace</Button></DialogTrigger>
    <DialogContent>
      <DialogHeader><DialogTitle>{title}</DialogTitle><DialogDescription>{description}</DialogDescription></DialogHeader>
      <p className="m-0">Members can read notes, discuss ideas and keep a record of decisions.</p>
      <DialogFooter><DialogClose asChild><Button type="button">Got it</Button></DialogClose></DialogFooter>
    </DialogContent>
  </Dialog>;
}

export function ConfirmationDialog() {
  const [open, setOpen] = useState(false);
  const [archived, setArchived] = useState(false);
  const cancel = useRef<HTMLButtonElement>(null);
  return <div> 
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button type="button" variant="outline">Review archive</Button></DialogTrigger>
      <DialogContent onOpenAutoFocus={event => {
        event.preventDefault();
        cancel.current?.focus();
      }}>
        <DialogHeader><DialogTitle>Archive Spring launch?</DialogTitle><DialogDescription>The project will leave your active list. Its notes stay available. This demo updates only this page.</DialogDescription></DialogHeader>
        <DialogFooter>
          <DialogClose asChild><Button ref={cancel} type="button" variant="outline">Cancel</Button></DialogClose>
          <Button type="button" onClick={() => { setArchived(true); setOpen(false); }}>Archive project</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
    <p role="status">{archived ? 'Spring launch archived locally.' : 'Spring launch is active.'}</p>
    {archived && <Button type="button" variant="ghost" onClick={() => setArchived(false)}>Restore project</Button>}
  </div>;
}

export function DialogPlayground() {
  const [title, setTitle] = useState('About this workspace');
  const [description, setDescription] = useState('A shared home for project notes and decisions.');
  const safeTitle = title.trim() || 'About this workspace';
  const safeDescription = description.trim() || 'A shared home for project notes and decisions.';
  return <section id="dialog-playground" tabIndex={-1} aria-labelledby="dialog-playground-title" className="space-y-4">
    <h2 id="dialog-playground-title" className="text-xl font-semibold"><a href="#dialog-playground">Usage playground</a></h2>
    <p>Open a focused information panel. Change the accessible title and description, then copy the complete example.</p>
    <ExampleFrame source={basicSource(safeTitle, safeDescription)} preview={<BasicDialog title={safeTitle} description={safeDescription} />} controls={<div className="grid gap-4">
      <Label className="grid gap-2">Title<Input value={title} onChange={event => setTitle(event.target.value)} /></Label>
      <Label className="grid gap-2">Description<Input value={description} onChange={event => setDescription(event.target.value)} /></Label>
      <Button type="button" variant="ghost" className="justify-self-start" onClick={() => { setTitle('About this workspace'); setDescription('A shared home for project notes and decisions.'); }}>Reset playground</Button>
    </div>} />
  </section>;
}

export function DialogConfirmationExample() {
  return <section id="dialog-confirmation" tabIndex={-1} aria-labelledby="dialog-confirmation-title" className="space-y-4">
    <h2 id="dialog-confirmation-title" className="text-xl font-semibold"><a href="#dialog-confirmation">Controlled confirmation</a></h2>
    <p>Review a reversible local action. Cancel, Escape and clicking the overlay dismiss without changing the project. Confirm closes the controlled dialog and announces completion. For urgent, blocking decisions that must not dismiss outside, use AlertDialog instead.</p>
    <ExampleFrame source={confirmationSource} preview={<ConfirmationDialog />} />
  </section>;
}
