'use client';

import * as React from 'react';
import * as AccordionPrimitive from '@radix-ui/react-accordion';
import '@fontsource-variable/jetbrains-mono';
import styles from './accordion.module.css';

export type AccordionProps = React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Root>;
export type AccordionItemProps = React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Item>;
export type AccordionTriggerProps = Omit<React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Trigger>, 'asChild'> & {
  /** Match the surrounding document outline; the trigger owns its heading. */
  headingLevel?: 2 | 3 | 4 | 5 | 6;
};
export type AccordionContentProps = React.ComponentPropsWithoutRef<typeof AccordionPrimitive.Content>;

const Accordion = React.forwardRef<HTMLDivElement, AccordionProps>(({ className, ...props }, ref) =>
  <AccordionPrimitive.Root {...props} ref={ref} className={[styles.root, className].filter(Boolean).join(' ')} />);
Accordion.displayName = 'Accordion';

const AccordionItem = React.forwardRef<HTMLDivElement, AccordionItemProps>(({ className, ...props }, ref) =>
  <AccordionPrimitive.Item {...props} ref={ref} className={[styles.item, className].filter(Boolean).join(' ')} />);
AccordionItem.displayName = 'AccordionItem';

const AccordionTrigger = React.forwardRef<HTMLButtonElement, AccordionTriggerProps>(({ className, children, headingLevel = 3, ...props }, ref) => {
  const Heading = `h${headingLevel}` as 'h2' | 'h3' | 'h4' | 'h5' | 'h6';
  return <AccordionPrimitive.Header asChild className={styles.heading}>
    <Heading><AccordionPrimitive.Trigger {...props} ref={ref} className={[styles.trigger, className].filter(Boolean).join(' ')}>
      <span className={styles.label}>{children}</span><span aria-hidden="true" className={styles.chevron} />
    </AccordionPrimitive.Trigger></Heading>
  </AccordionPrimitive.Header>;
});
AccordionTrigger.displayName = 'AccordionTrigger';

const AccordionContent = React.forwardRef<HTMLDivElement, AccordionContentProps>(({ className, children, asChild, ...props }, ref) =>
  <AccordionPrimitive.Content {...props} asChild={asChild} ref={ref} className={[styles.content, asChild && styles.body, className].filter(Boolean).join(' ')}>
    {asChild ? children : <div className={styles.body}>{children}</div>}
  </AccordionPrimitive.Content>);
AccordionContent.displayName = 'AccordionContent';

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent };
