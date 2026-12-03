'use client';

import * as React from 'react';
import * as ProgressPrimitive from '@radix-ui/react-progress';
import '@fontsource-variable/jetbrains-mono';
import styles from './progress.module.css';

export type ProgressProps = Omit<React.ComponentPropsWithoutRef<typeof ProgressPrimitive.Root>, 'children' | 'asChild'>;

const Progress = React.forwardRef<React.ComponentRef<typeof ProgressPrimitive.Root>, ProgressProps>(
  ({ className, value, max, ...props }, ref) => {
    // Mirror Radix 1.2.1 validation so the fill agrees with its ARIA and state.
    const resolvedMax = typeof max === 'number' && !Number.isNaN(max) && max > 0 ? max : 100;
    const resolvedValue = typeof value === 'number' && !Number.isNaN(value) && value >= 0 && value <= resolvedMax ? value : null;
    const percent = resolvedValue === null ? 0 : resolvedValue === resolvedMax ? 100 : resolvedValue / resolvedMax * 100;
    return <ProgressPrimitive.Root ref={ref} value={value} max={max}
      className={[styles.progress, className].filter(Boolean).join(' ')} {...props}>
      <ProgressPrimitive.Indicator className={styles.indicator} style={{ width: resolvedValue === null ? undefined : `${percent}%` }} />
    </ProgressPrimitive.Root>;
  },
);
Progress.displayName = 'Progress';

export { Progress };
