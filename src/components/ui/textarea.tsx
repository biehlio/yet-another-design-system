'use client';

import * as React from 'react';
import '@fontsource-variable/jetbrains-mono';
import styles from './textarea.module.css';

export type TextareaProps = React.TextareaHTMLAttributes<HTMLTextAreaElement>;

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, rows = 3, ...props }, ref) => (
    <textarea
      ref={ref}
      rows={rows}
      className={[styles.textarea, className].filter(Boolean).join(' ')}
      {...props}
    />
  ),
);
Textarea.displayName = 'Textarea';

export { Textarea };
