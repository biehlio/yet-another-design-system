'use client';

import * as React from 'react';
import '@fontsource-variable/jetbrains-mono';
import styles from './input.module.css';

export type InputProps = React.InputHTMLAttributes<HTMLInputElement>;

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={[styles.input, className].filter(Boolean).join(' ')}
      {...props}
    />
  ),
);
Input.displayName = 'Input';

export { Input };
