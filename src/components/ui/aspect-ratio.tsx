'use client';

import * as React from 'react';
import * as AspectRatioPrimitive from '@radix-ui/react-aspect-ratio';

export type AspectRatioProps = React.ComponentPropsWithoutRef<typeof AspectRatioPrimitive.Root>;

// Radix owns the sizing wrapper; the ref and native props target its inner div.
const AspectRatio = React.forwardRef<HTMLDivElement, AspectRatioProps>(
  (props, ref) => <AspectRatioPrimitive.Root ref={ref} {...props} />,
);
AspectRatio.displayName = 'AspectRatio';

export { AspectRatio };
