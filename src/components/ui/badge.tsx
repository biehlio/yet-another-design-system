'use client';

import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import '@fontsource-variable/jetbrains-mono';
import styles from './badge.module.css';

export type BadgeVariant = 'default' | 'secondary' | 'destructive' | 'outline';
export type BadgeProps = React.HTMLAttributes<HTMLElement> & {
  variant?: BadgeVariant;
  asChild?: boolean;
};

// asChild deliberately supports only one direct native anchor, not arbitrary controls.
const Badge = React.forwardRef<HTMLElement, BadgeProps>(
  ({ className, variant = 'default', asChild = false, children, ...props }, ref) => {
    const classes = [styles.badge, styles[variant], className].filter(Boolean).join(' ');
    if (asChild) {
      if (!React.isValidElement(children) || children.type !== 'a') {
        throw new Error('Badge asChild requires one direct native <a> child.');
      }
      return <Slot {...props} ref={ref} className={classes}>{children}</Slot>;
    }
    return <span {...props} ref={ref} className={classes}>{children}</span>;
  },
);
Badge.displayName = 'Badge';

export { Badge };
