'use client';

import * as React from 'react';
import * as TogglePrimitive from '@radix-ui/react-toggle';
import '@fontsource-variable/jetbrains-mono';
import styles from './toggle.module.css';

export type ToggleProps = React.ComponentPropsWithoutRef<typeof TogglePrimitive.Root>;

const Toggle = React.forwardRef<React.ComponentRef<typeof TogglePrimitive.Root>, ToggleProps>(
  ({ className, ...props }, ref) => <TogglePrimitive.Root {...props} ref={ref} className={[styles.toggle, className].filter(Boolean).join(' ')} />,
);
Toggle.displayName = 'Toggle';

export { Toggle };
