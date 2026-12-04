'use client';

import * as React from 'react';
import * as AvatarPrimitive from '@radix-ui/react-avatar';
import '@fontsource-variable/jetbrains-mono';
import styles from './avatar.module.css';

export type AvatarProps = React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Root>;
export type AvatarImageProps = React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Image>;
export type AvatarFallbackProps = React.ComponentPropsWithoutRef<typeof AvatarPrimitive.Fallback>;

const Avatar = React.forwardRef<React.ElementRef<typeof AvatarPrimitive.Root>, AvatarProps>(
  ({ className, ...props }, ref) => <AvatarPrimitive.Root ref={ref}
    className={[styles.avatar, className].filter(Boolean).join(' ')} {...props} />,
);
Avatar.displayName = 'Avatar';

const AvatarImage = React.forwardRef<React.ElementRef<typeof AvatarPrimitive.Image>, AvatarImageProps>(
  ({ className, ...props }, ref) => <AvatarPrimitive.Image ref={ref}
    className={[styles.image, className].filter(Boolean).join(' ')} {...props} />,
);
AvatarImage.displayName = 'AvatarImage';

const AvatarFallback = React.forwardRef<React.ElementRef<typeof AvatarPrimitive.Fallback>, AvatarFallbackProps>(
  ({ className, ...props }, ref) => <AvatarPrimitive.Fallback ref={ref}
    className={[styles.fallback, className].filter(Boolean).join(' ')} {...props} />,
);
AvatarFallback.displayName = 'AvatarFallback';

export { Avatar, AvatarImage, AvatarFallback };
