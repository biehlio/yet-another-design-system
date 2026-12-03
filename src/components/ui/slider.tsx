'use client';

import * as React from 'react';
import * as SliderPrimitive from '@radix-ui/react-slider';
import '@fontsource-variable/jetbrains-mono';
import styles from './slider.module.css';

export type SliderProps = Omit<React.ComponentPropsWithoutRef<typeof SliderPrimitive.Root>, 'children' | 'asChild'> & {
  /** Per-thumb names override root naming; ranges should use distinct, contextual names. */
  thumbLabels?: string[];
};

const Slider = React.forwardRef<React.ComponentRef<typeof SliderPrimitive.Root>, SliderProps>(
  ({ className, value, defaultValue, min = 0, max = 100, thumbLabels, ...props }, ref) => {
    const values = value ?? defaultValue ?? [min];
    return <SliderPrimitive.Root
      ref={ref}
      className={[styles.slider, className].filter(Boolean).join(' ')}
      value={value}
      defaultValue={defaultValue ?? [min]}
      min={min}
      max={max}
      {...props}
    >
      <SliderPrimitive.Track className={styles.track}>
        <SliderPrimitive.Range className={styles.range} />
      </SliderPrimitive.Track>
      {values.map((_, index) => {
        const explicitLabel = thumbLabels?.[index];
        const inheritName = explicitLabel === undefined && values.length === 1;
        const fallback = values.length === 1 ? 'Value' : values.length === 2 ? ['Minimum', 'Maximum'][index] : `Value ${index + 1}`;
        return <SliderPrimitive.Thumb key={index} className={styles.thumb}
          aria-label={explicitLabel ?? (inheritName ? props['aria-label'] : undefined) ?? fallback}
          aria-labelledby={inheritName ? props['aria-labelledby'] : undefined}
          aria-describedby={props['aria-describedby']}
          aria-invalid={props['aria-invalid']}
          aria-valuetext={props['aria-valuetext']}
        />;
      })}
    </SliderPrimitive.Root>;
  },
);
Slider.displayName = 'Slider';

export { Slider };
