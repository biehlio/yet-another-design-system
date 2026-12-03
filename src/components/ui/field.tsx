'use client';

import * as React from 'react';
import '@fontsource-variable/jetbrains-mono';
import styles from './field.module.css';

export type FieldProps = React.HTMLAttributes<HTMLDivElement> & {
  orientation?: 'vertical' | 'horizontal' | 'responsive';
};
export type FieldGroupProps = React.HTMLAttributes<HTMLDivElement>;
export type FieldContentProps = React.HTMLAttributes<HTMLDivElement>;
export type FieldSetProps = React.FieldsetHTMLAttributes<HTMLFieldSetElement>;
export type FieldLegendProps = React.HTMLAttributes<HTMLLegendElement>;
export type FieldLabelProps = React.LabelHTMLAttributes<HTMLLabelElement>;
export type FieldDescriptionProps = React.HTMLAttributes<HTMLParagraphElement>;
export type FieldErrorProps = React.HTMLAttributes<HTMLParagraphElement>;
export type FieldSeparatorProps = React.HTMLAttributes<HTMLHRElement>;

const classes = (base: string, extra?: string) => [base, extra].filter(Boolean).join(' ');

// Association stays explicit: IDs and ARIA belong to the consumer's actual control.
const Field = React.forwardRef<HTMLDivElement, FieldProps>(
  ({ className, orientation = 'vertical', ...props }, ref) =>
    <div {...props} ref={ref} className={classes(styles.field, className)} data-orientation={orientation} />,
);
Field.displayName = 'Field';
const FieldGroup = React.forwardRef<HTMLDivElement, FieldGroupProps>(
  ({ className, ...props }, ref) => <div {...props} ref={ref} className={classes(styles.group, className)} />,
);
FieldGroup.displayName = 'FieldGroup';
const FieldContent = React.forwardRef<HTMLDivElement, FieldContentProps>(
  ({ className, ...props }, ref) => <div {...props} ref={ref} className={classes(styles.content, className)} />,
);
FieldContent.displayName = 'FieldContent';
const FieldSet = React.forwardRef<HTMLFieldSetElement, FieldSetProps>(
  ({ className, ...props }, ref) => <fieldset {...props} ref={ref} className={classes(styles.set, className)} />,
);
FieldSet.displayName = 'FieldSet';
const FieldLegend = React.forwardRef<HTMLLegendElement, FieldLegendProps>(
  ({ className, ...props }, ref) => <legend {...props} ref={ref} className={classes(styles.legend, className)} />,
);
FieldLegend.displayName = 'FieldLegend';
const FieldLabel = React.forwardRef<HTMLLabelElement, FieldLabelProps>(
  ({ className, ...props }, ref) => <label {...props} ref={ref} className={classes(styles.label, className)} />,
);
FieldLabel.displayName = 'FieldLabel';
const FieldDescription = React.forwardRef<HTMLParagraphElement, FieldDescriptionProps>(
  ({ className, ...props }, ref) => <p {...props} ref={ref} className={classes(styles.description, className)} />,
);
FieldDescription.displayName = 'FieldDescription';
const FieldError = React.forwardRef<HTMLParagraphElement, FieldErrorProps>(
  ({ className, ...props }, ref) => <p {...props} ref={ref} className={classes(styles.error, className)} />,
);
FieldError.displayName = 'FieldError';
const FieldSeparator = React.forwardRef<HTMLHRElement, FieldSeparatorProps>(
  ({ className, ...props }, ref) => <hr {...props} ref={ref} className={classes(styles.separator, className)} />,
);
FieldSeparator.displayName = 'FieldSeparator';

export { Field, FieldGroup, FieldContent, FieldSet, FieldLegend, FieldLabel, FieldDescription, FieldError, FieldSeparator };
