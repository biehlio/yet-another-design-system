'use client';

import * as React from 'react';
import * as CollapsiblePrimitive from '@radix-ui/react-collapsible';
import '@fontsource-variable/jetbrains-mono';
import styles from './collapsible.module.css';

export type CollapsibleProps = React.ComponentPropsWithoutRef<typeof CollapsiblePrimitive.Root>;
export type CollapsibleTriggerProps = React.ComponentPropsWithoutRef<typeof CollapsiblePrimitive.Trigger>;
export type CollapsibleContentProps = React.ComponentPropsWithoutRef<typeof CollapsiblePrimitive.Content>;

const Collapsible = React.forwardRef<React.ComponentRef<typeof CollapsiblePrimitive.Root>, CollapsibleProps>(
  ({ className, ...props }, ref) => <CollapsiblePrimitive.Root {...props} ref={ref} className={[styles.root, className].filter(Boolean).join(' ')} />,
);
Collapsible.displayName = 'Collapsible';

const CollapsibleTrigger = React.forwardRef<React.ComponentRef<typeof CollapsiblePrimitive.Trigger>, CollapsibleTriggerProps>(
  ({ className, ...props }, ref) => <CollapsiblePrimitive.Trigger {...props} ref={ref} className={[styles.trigger, className].filter(Boolean).join(' ')} />,
);
CollapsibleTrigger.displayName = 'CollapsibleTrigger';

const CollapsibleContent = React.forwardRef<React.ComponentRef<typeof CollapsiblePrimitive.Content>, CollapsibleContentProps>(
  ({ className, ...props }, ref) => <CollapsiblePrimitive.Content {...props} ref={ref} className={[styles.content, className].filter(Boolean).join(' ')} />,
);
CollapsibleContent.displayName = 'CollapsibleContent';

export { Collapsible, CollapsibleTrigger, CollapsibleContent };
