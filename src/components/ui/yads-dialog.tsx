'use client';

import * as React from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import '@fontsource-variable/jetbrains-mono';
import styles from './dialog.module.css';

const DialogTheme = React.createContext<'light' | 'dark'>('light');

/** Carry the nearest explicit theme across the body portal, including scoped canvases. */
function Dialog(props: React.ComponentProps<typeof DialogPrimitive.Root>) {
  const anchor = React.useRef<HTMLSpanElement>(null);
  const [theme, setTheme] = React.useState<'light' | 'dark'>('light');
  React.useLayoutEffect(() => {
    const update = () => setTheme(anchor.current?.closest('.dark, .light')?.classList.contains('dark') ? 'dark' : 'light');
    update();
    const observer = new MutationObserver(update);
    for (let node = anchor.current?.parentElement; node; node = node.parentElement) {
      observer.observe(node, { attributes: true, attributeFilter: ['class'] });
    }
    return () => observer.disconnect();
  }, []);
  return <DialogTheme.Provider value={theme}>
    <span hidden ref={anchor} />
    <DialogPrimitive.Root {...props} />
  </DialogTheme.Provider>;
}

const DialogTrigger = DialogPrimitive.Trigger;
const DialogClose = DialogPrimitive.Close;
const DialogPortal = DialogPrimitive.Portal;

const DialogOverlay = React.forwardRef<
  React.ComponentRef<typeof DialogPrimitive.Overlay>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Overlay>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Overlay {...props} ref={ref} className={`${styles.overlay} ${className ?? ''}`} />
));
DialogOverlay.displayName = 'DialogOverlay';

const DialogContent = React.forwardRef<
  React.ComponentRef<typeof DialogPrimitive.Content>,
  Omit<React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content>, 'asChild' | 'forceMount'>
>(({ className, children, ...props }, ref) => {
  const theme = React.useContext(DialogTheme);
  // The built-in close requires a div, and the owned portal follows open state.
  // Discard unsupported props from untyped callers as well as excluding them in TS.
  const contentProps: React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content> = { ...props };
  delete contentProps.asChild;
  delete contentProps.forceMount;
  return <DialogPortal>
    <DialogOverlay />
    <DialogPrimitive.Content {...contentProps} ref={ref} data-yads-dialog-theme={theme} className={`${styles.content} ${theme} ${className ?? ''}`}>
      {children}
      <DialogPrimitive.Close type="button" className={styles.close} aria-label="Close dialog">
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="m6 6 12 12M6 18 18 6" /></svg>
      </DialogPrimitive.Close>
    </DialogPrimitive.Content>
  </DialogPortal>;
});
DialogContent.displayName = 'DialogContent';

const DialogHeader = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(({ className, ...props }, ref) => (
  <div {...props} ref={ref} className={`${styles.header} ${className ?? ''}`} />
));
DialogHeader.displayName = 'DialogHeader';
const DialogFooter = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(({ className, ...props }, ref) => (
  <div {...props} ref={ref} className={`${styles.footer} ${className ?? ''}`} />
));
DialogFooter.displayName = 'DialogFooter';
const DialogTitle = React.forwardRef<
  React.ComponentRef<typeof DialogPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Title>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Title {...props} ref={ref} className={`${styles.title} ${className ?? ''}`} />
));
DialogTitle.displayName = 'DialogTitle';
const DialogDescription = React.forwardRef<
  React.ComponentRef<typeof DialogPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Description>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Description {...props} ref={ref} className={`${styles.description} ${className ?? ''}`} />
));
DialogDescription.displayName = 'DialogDescription';

export { Dialog, DialogTrigger, DialogClose, DialogPortal, DialogOverlay, DialogContent, DialogHeader, DialogFooter, DialogTitle, DialogDescription };
