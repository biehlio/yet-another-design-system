import { createRef } from 'react';
import { AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogHeader, AlertDialogFooter, AlertDialogTitle, AlertDialogDescription, AlertDialogAction, AlertDialogCancel, type AlertDialogContentProps } from '../src/components/ui/alert-dialog';
import { Button } from '../src/components/ui/button';

const contentProps: AlertDialogContentProps = { 'aria-busy': true, onEscapeKeyDown: event => event.preventDefault() };
export const supported = <AlertDialog defaultOpen onOpenChange={open => { void open; }}>
  <AlertDialogTrigger asChild ref={createRef<HTMLButtonElement>()}><Button disabled={false}>Review</Button></AlertDialogTrigger>
  <AlertDialogContent {...contentProps} ref={createRef<HTMLDivElement>()} asChild><div data-contract="content">
    <AlertDialogHeader ref={createRef<HTMLDivElement>()}><AlertDialogTitle ref={createRef<HTMLHeadingElement>()} id="title">Delete?</AlertDialogTitle><AlertDialogDescription ref={createRef<HTMLParagraphElement>()}>Cannot restore.</AlertDialogDescription></AlertDialogHeader>
    <AlertDialogFooter ref={createRef<HTMLDivElement>()}><AlertDialogCancel asChild ref={createRef<HTMLButtonElement>()}><Button>Cancel</Button></AlertDialogCancel><AlertDialogAction ref={createRef<HTMLButtonElement>()} disabled onClick={event => event.preventDefault()}>Delete</AlertDialogAction></AlertDialogFooter>
  </div></AlertDialogContent>
</AlertDialog>;
// @ts-expect-error Always modal; Alert Dialog is not general Dialog.
export const nonModal = <AlertDialog modal={false} />;
// @ts-expect-error Content owns the portal lifecycle.
export const forced = <AlertDialogContent forceMount />;
// @ts-expect-error Outside dismissal is not part of Radix Alert Dialog's API.
export const outside = <AlertDialogContent onPointerDownOutside={() => {}} />;
// @ts-expect-error Header is a layout div, not a Slot.
export const headerSlot = <AlertDialogHeader asChild />;
