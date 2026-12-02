const imports = `import { Button } from "@/components/ui/yads-button";
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from "@/components/ui/yads-dialog";`;

export function basicSource(title: string, description: string) {
  return `"use client";

${imports}

export default function WorkspaceInformation() {
  return <Dialog>
    <DialogTrigger asChild><Button type="button" variant="outline">About workspace</Button></DialogTrigger>
    <DialogContent>
      <DialogHeader>
        <DialogTitle>{${JSON.stringify(title)}}</DialogTitle>
        <DialogDescription>{${JSON.stringify(description)}}</DialogDescription>
      </DialogHeader>
      <p style={{ margin: 0 }}>Members can read notes, discuss ideas and keep a record of decisions.</p>
      <DialogFooter><DialogClose asChild><Button type="button">Got it</Button></DialogClose></DialogFooter>
    </DialogContent>
  </Dialog>;
}
`;
}

export const confirmationSource = `"use client";

import { useRef, useState } from "react";
${imports}

export default function ArchiveProject() {
  const [open, setOpen] = useState(false);
  const [archived, setArchived] = useState(false);
  const cancel = useRef<HTMLButtonElement>(null);
  return <div>
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild><Button type="button" variant="outline">Review archive</Button></DialogTrigger>
      <DialogContent onOpenAutoFocus={event => { event.preventDefault(); cancel.current?.focus(); }}>
        <DialogHeader>
          <DialogTitle>Archive Spring launch?</DialogTitle>
          <DialogDescription>The project will leave your active list. Its notes stay available. This demo updates only this page.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild><Button ref={cancel} type="button" variant="outline">Cancel</Button></DialogClose>
          <Button type="button" onClick={() => { setArchived(true); setOpen(false); }}>Archive project</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
    <p role="status">{archived ? "Spring launch archived locally." : "Spring launch is active."}</p>
    {archived && <Button type="button" variant="ghost" onClick={() => setArchived(false)}>Restore project</Button>}
  </div>;
}
`;
