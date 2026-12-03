'use client';

import * as React from 'react';
import { Input, type InputProps } from './yads-input';
import { Textarea, type TextareaProps } from './yads-textarea';
import '@fontsource-variable/jetbrains-mono';
import styles from './input-group.module.css';

const classes = (...values: (string | undefined)[]) => values.filter(Boolean).join(' ');

export type InputGroupProps = React.HTMLAttributes<HTMLDivElement>;
export const InputGroup = React.forwardRef<HTMLDivElement, InputGroupProps>(
  ({ className, ...props }, ref) => <div ref={ref} role="group" className={classes(styles.group, className)} {...props} />,
);
InputGroup.displayName = 'InputGroup';

export type InputGroupAddonProps = React.HTMLAttributes<HTMLDivElement> & {
  align?: 'inline-start' | 'inline-end' | 'block-start' | 'block-end';
};
export const InputGroupAddon = React.forwardRef<HTMLDivElement, InputGroupAddonProps>(
  ({ className, align = 'inline-start', ...props }, ref) => <div ref={ref} className={classes(styles.addon, className)} data-align={align} {...props} />,
);
InputGroupAddon.displayName = 'InputGroupAddon';

export type InputGroupTextProps = React.HTMLAttributes<HTMLSpanElement>;
export const InputGroupText = React.forwardRef<HTMLSpanElement, InputGroupTextProps>(
  ({ className, ...props }, ref) => <span ref={ref} className={classes(styles.text, className)} {...props} />,
);
InputGroupText.displayName = 'InputGroupText';

export type InputGroupButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement>;
export const InputGroupButton = React.forwardRef<HTMLButtonElement, InputGroupButtonProps>(
  ({ className, type = 'button', ...props }, ref) => <button ref={ref} type={type} className={classes(styles.button, className)} {...props} />,
);
InputGroupButton.displayName = 'InputGroupButton';

export type InputGroupInputProps = InputProps;
export const InputGroupInput = React.forwardRef<HTMLInputElement, InputGroupInputProps>(
  ({ className, ...props }, ref) => <Input ref={ref} className={classes(styles.control, className)} {...props} />,
);
InputGroupInput.displayName = 'InputGroupInput';

export type InputGroupTextareaProps = TextareaProps;
export const InputGroupTextarea = React.forwardRef<HTMLTextAreaElement, InputGroupTextareaProps>(
  ({ className, ...props }, ref) => <Textarea ref={ref} className={classes(styles.control, className)} {...props} />,
);
InputGroupTextarea.displayName = 'InputGroupTextarea';
