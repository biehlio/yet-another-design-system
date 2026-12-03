'use client';

import * as React from 'react';
import * as RadioGroupPrimitive from '@radix-ui/react-radio-group';
import '@fontsource-variable/jetbrains-mono';
import styles from './radio-group.module.css';

export type RadioGroupProps = React.ComponentPropsWithoutRef<typeof RadioGroupPrimitive.Root>;
export type RadioGroupItemProps = React.ComponentPropsWithoutRef<typeof RadioGroupPrimitive.Item>;

const RadioGroup = React.forwardRef<React.ComponentRef<typeof RadioGroupPrimitive.Root>, RadioGroupProps>(
  ({ className, ...props }, ref) => <RadioGroupPrimitive.Root
    ref={ref} className={[styles.group, className].filter(Boolean).join(' ')} {...props} />,
);
RadioGroup.displayName = 'RadioGroup';

const RadioGroupItem = React.forwardRef<React.ComponentRef<typeof RadioGroupPrimitive.Item>, RadioGroupItemProps>(
  ({ className, children, asChild, ...props }, ref) => {
    const indicator = <RadioGroupPrimitive.Indicator className={styles.indicator} aria-hidden="true" />;
    // Radix Slot needs one child; keep its element/ref/handlers when composing.
    const content = asChild && React.isValidElement<{ children?: React.ReactNode }>(children)
      ? React.cloneElement(children, {}, indicator, children.props.children)
      : <>{indicator}{children}</>;
    return <RadioGroupPrimitive.Item
      ref={ref} asChild={asChild} className={[styles.item, className].filter(Boolean).join(' ')} {...props}>
      {content}
    </RadioGroupPrimitive.Item>;
  },
);
RadioGroupItem.displayName = 'RadioGroupItem';

export { RadioGroup, RadioGroupItem };
