'use client';

import * as React from 'react';
import * as TabsPrimitive from '@radix-ui/react-tabs';
import '@fontsource-variable/jetbrains-mono';
import styles from './tabs.module.css';

export type TabsProps = React.ComponentPropsWithoutRef<typeof TabsPrimitive.Root>;
export type TabsListProps = React.ComponentPropsWithoutRef<typeof TabsPrimitive.List>;
export type TabsTriggerProps = React.ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>;
export type TabsContentProps = React.ComponentPropsWithoutRef<typeof TabsPrimitive.Content>;

const Tabs = React.forwardRef<React.ComponentRef<typeof TabsPrimitive.Root>, TabsProps>(
  ({ className, ...props }, ref) => <TabsPrimitive.Root ref={ref}
    className={[styles.root, className].filter(Boolean).join(' ')} {...props} />,
);
Tabs.displayName = 'Tabs';

const TabsList = React.forwardRef<React.ComponentRef<typeof TabsPrimitive.List>, TabsListProps>(
  ({ className, ...props }, ref) => <TabsPrimitive.List ref={ref}
    className={[styles.list, className].filter(Boolean).join(' ')} {...props} />,
);
TabsList.displayName = 'TabsList';

const TabsTrigger = React.forwardRef<React.ComponentRef<typeof TabsPrimitive.Trigger>, TabsTriggerProps>(
  ({ className, ...props }, ref) => <TabsPrimitive.Trigger ref={ref}
    className={[styles.trigger, className].filter(Boolean).join(' ')} {...props} />,
);
TabsTrigger.displayName = 'TabsTrigger';

const TabsContent = React.forwardRef<React.ComponentRef<typeof TabsPrimitive.Content>, TabsContentProps>(
  ({ className, ...props }, ref) => <TabsPrimitive.Content ref={ref}
    className={[styles.content, className].filter(Boolean).join(' ')} {...props} />,
);
TabsContent.displayName = 'TabsContent';

export { Tabs, TabsList, TabsTrigger, TabsContent };
