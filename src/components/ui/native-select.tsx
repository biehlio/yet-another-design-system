'use client';

import * as React from 'react';
import '@fontsource-variable/jetbrains-mono';
import styles from './native-select.module.css';

export type NativeSelectProps = React.SelectHTMLAttributes<HTMLSelectElement>;

const NativeSelect = React.forwardRef<HTMLSelectElement, NativeSelectProps>(
  ({ className, size, multiple, ...props }, ref) => (
    <select
      ref={ref}
      className={[styles.select, !multiple && !(size && size > 1) && styles.dropdown, className].filter(Boolean).join(' ')}
      size={size}
      multiple={multiple}
      {...props}
    />
  ),
);
NativeSelect.displayName = 'NativeSelect';

export { NativeSelect };
