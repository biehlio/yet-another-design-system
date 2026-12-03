'use client';

import * as React from 'react';
import * as AlertDialogPrimitive from '@radix-ui/react-alert-dialog';
import '@fontsource-variable/jetbrains-mono';
import styles from './alert-dialog.module.css';

const AlertDialogTheme = React.createContext<'light' | 'dark'>('light');

/** Carry the nearest explicit theme across the body portal, including scoped canvases. */
function AlertDialog(props: React.ComponentProps<typeof AlertDialogPrimitive.Root>) {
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
  return <AlertDialogTheme.Provider value={theme}>
    <span hidden ref={anchor} />
    <AlertDialogPrimitive.Root {...props} />
  </AlertDialogTheme.Provider>;
}

const AlertDialogTrigger = AlertDialogPrimitive.Trigger;

export type AlertDialogContentProps = Omit<React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Content>, 'forceMount'>;

const AlertDialogContent = React.forwardRef<
  React.ComponentRef<typeof AlertDialogPrimitive.Content>,
  AlertDialogContentProps
>(({ className, ...props }, ref) => {
  const theme = React.useContext(AlertDialogTheme);
  // The owned body portal follows open state, even for untyped callers.
  const contentProps: React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Content> = { ...props };
  delete contentProps.forceMount;
  return <AlertDialogPrimitive.Portal>
    <AlertDialogPrimitive.Overlay className={styles.overlay} />
    <AlertDialogPrimitive.Content {...contentProps} ref={ref} data-yads-alert-dialog-theme={theme}
      className={`${styles.content} ${theme} ${className ?? ''}`} />
  </AlertDialogPrimitive.Portal>;
});
AlertDialogContent.displayName = 'AlertDialogContent';

const AlertDialogAction = React.forwardRef<
  React.ComponentRef<typeof AlertDialogPrimitive.Action>,
  React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Action>
>(({ className, ...props }, ref) => (
  <AlertDialogPrimitive.Action {...props} ref={ref} className={`${styles.action} ${className ?? ''}`} />
));
AlertDialogAction.displayName = 'AlertDialogAction';
const AlertDialogCancel = React.forwardRef<
  React.ComponentRef<typeof AlertDialogPrimitive.Cancel>,
  React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Cancel>
>(({ className, ...props }, ref) => (
  <AlertDialogPrimitive.Cancel {...props} ref={ref} className={`${styles.cancel} ${className ?? ''}`} />
));
AlertDialogCancel.displayName = 'AlertDialogCancel';

const AlertDialogHeader = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(({ className, ...props }, ref) => (
  <div {...props} ref={ref} className={`${styles.header} ${className ?? ''}`} />
));
AlertDialogHeader.displayName = 'AlertDialogHeader';
const AlertDialogFooter = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(({ className, ...props }, ref) => (
  <div {...props} ref={ref} className={`${styles.footer} ${className ?? ''}`} />
));
AlertDialogFooter.displayName = 'AlertDialogFooter';
const AlertDialogTitle = React.forwardRef<
  React.ComponentRef<typeof AlertDialogPrimitive.Title>,
  React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Title>
>(({ className, ...props }, ref) => (
  <AlertDialogPrimitive.Title {...props} ref={ref} className={`${styles.title} ${className ?? ''}`} />
));
AlertDialogTitle.displayName = 'AlertDialogTitle';
const AlertDialogDescription = React.forwardRef<
  React.ComponentRef<typeof AlertDialogPrimitive.Description>,
  React.ComponentPropsWithoutRef<typeof AlertDialogPrimitive.Description>
>(({ className, ...props }, ref) => (
  <AlertDialogPrimitive.Description {...props} ref={ref} className={`${styles.description} ${className ?? ''}`} />
));
AlertDialogDescription.displayName = 'AlertDialogDescription';

export { AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogHeader, AlertDialogFooter, AlertDialogTitle, AlertDialogDescription, AlertDialogAction, AlertDialogCancel };
