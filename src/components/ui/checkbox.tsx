'use client';

import * as React from 'react';
import * as CheckboxPrimitive from '@radix-ui/react-checkbox';
import { clsx } from 'clsx';
import styles from './checkbox.module.css';

// The wrapper owns its semantic root and decorative indicator.
export type CheckboxProps = Omit<
  React.ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root>,
  'asChild' | 'children' | 'dangerouslySetInnerHTML'
>;

const Checkbox = React.forwardRef<
  React.ElementRef<typeof CheckboxPrimitive.Root>,
  CheckboxProps
>(({ className, ...props }, ref) => {
  // Discard unsupported content even when an untyped caller bypasses the API.
  const { dangerouslySetInnerHTML: ignoredHTML, ...rootProps } = props as React.ComponentPropsWithoutRef<typeof CheckboxPrimitive.Root>;
  void ignoredHTML;
  return <CheckboxPrimitive.Root
    {...rootProps}
    asChild={false}
    ref={ref}
    className={clsx(styles.checkbox, className)}
  >
    <CheckboxPrimitive.Indicator className={styles.indicator}>
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" focusable="false">
        <path className={styles.check} d="m3 8 3 3 7-7" />
        <path className={styles.mixed} d="M3 8h10" />
      </svg>
    </CheckboxPrimitive.Indicator>
  </CheckboxPrimitive.Root>;
});
Checkbox.displayName = 'Checkbox';

export { Checkbox };
