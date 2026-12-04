'use client';

import * as React from 'react';
import styles from './skeleton.module.css';

export type SkeletonProps = Omit<React.HTMLAttributes<HTMLDivElement>,
  'children' | 'dangerouslySetInnerHTML' | 'tabIndex' | 'role' | 'contentEditable' | 'aria-hidden' | 'aria-live' | 'inert'>;

const Skeleton = React.forwardRef<HTMLDivElement, SkeletonProps>(
  ({ className, ...props }, ref) => (
    <div {...props} ref={ref} className={[styles.skeleton, className].filter(Boolean).join(' ')}
      aria-hidden="true" inert role={undefined} tabIndex={undefined} contentEditable={undefined}
      aria-live={undefined}>{null}</div>
  ),
);
Skeleton.displayName = 'Skeleton';

export { Skeleton };
