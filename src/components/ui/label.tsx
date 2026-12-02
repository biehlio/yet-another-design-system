'use client';

import * as React from 'react';
import '@fontsource-variable/jetbrains-mono';
import styles from './label.module.css';

const Label = React.forwardRef<
  HTMLLabelElement,
  React.ComponentPropsWithoutRef<'label'>
>(({ className, ...props }, ref) => (
  <label
    ref={ref}
    className={[styles.label, className].filter(Boolean).join(' ')}
    {...props}
  />
));
Label.displayName = 'Label';

export { Label };
