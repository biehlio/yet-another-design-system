'use client';

import * as React from 'react';
import '@fontsource-variable/jetbrains-mono';
import styles from './pagination.module.css';

export type PaginationProps = React.ComponentPropsWithoutRef<'nav'>;
const Pagination = React.forwardRef<HTMLElement, PaginationProps>(
  ({ className, 'aria-label': label = 'Pagination', ...props }, ref) => <nav ref={ref} aria-label={label} className={[styles.pagination, className].filter(Boolean).join(' ')} {...props} />,
);
Pagination.displayName = 'Pagination';

export type PaginationContentProps = React.ComponentPropsWithoutRef<'ul'>;
const PaginationContent = React.forwardRef<HTMLUListElement, PaginationContentProps>(
  ({ className, ...props }, ref) => <ul ref={ref} className={[styles.content, className].filter(Boolean).join(' ')} {...props} />,
);
PaginationContent.displayName = 'PaginationContent';

export type PaginationItemProps = React.ComponentPropsWithoutRef<'li'>;
const PaginationItem = React.forwardRef<HTMLLIElement, PaginationItemProps>(
  ({ className, ...props }, ref) => <li ref={ref} className={[styles.item, className].filter(Boolean).join(' ')} {...props} />,
);
PaginationItem.displayName = 'PaginationItem';

export type PaginationLinkProps = React.ComponentPropsWithoutRef<'a'> & {
  isActive?: boolean;
  /** Removes href and Tab participation and prevents activation; aria-disabled alone cannot do this. */
  disabled?: boolean;
};
const PaginationLink = React.forwardRef<HTMLAnchorElement, PaginationLinkProps>(
  ({ className, isActive = false, disabled = false, href, tabIndex, onClick, 'aria-current': current, ...props }, ref) => <a
    {...props} ref={ref} className={[styles.link, className].filter(Boolean).join(' ')}
    href={disabled ? undefined : href} tabIndex={disabled ? -1 : tabIndex}
    aria-current={isActive ? 'page' : current} aria-disabled={disabled || props['aria-disabled']}
    onClick={event => { if (disabled) { event.preventDefault(); return; } onClick?.(event); }}
  />,
);
PaginationLink.displayName = 'PaginationLink';

export type PaginationPreviousProps = PaginationLinkProps;
const PaginationPrevious = React.forwardRef<HTMLAnchorElement, PaginationPreviousProps>(
  ({ children = 'Previous', 'aria-label': label = 'Go to previous page', ...props }, ref) => <PaginationLink ref={ref} aria-label={label} {...props}><span aria-hidden="true">←</span>{children}</PaginationLink>,
);
PaginationPrevious.displayName = 'PaginationPrevious';

export type PaginationNextProps = PaginationLinkProps;
const PaginationNext = React.forwardRef<HTMLAnchorElement, PaginationNextProps>(
  ({ children = 'Next', 'aria-label': label = 'Go to next page', ...props }, ref) => <PaginationLink ref={ref} aria-label={label} {...props}>{children}<span aria-hidden="true">→</span></PaginationLink>,
);
PaginationNext.displayName = 'PaginationNext';

export type PaginationEllipsisProps = React.ComponentPropsWithoutRef<'span'>;
const PaginationEllipsis = React.forwardRef<HTMLSpanElement, PaginationEllipsisProps>(
  ({ className, ...props }, ref) => <span ref={ref} aria-hidden="true" className={[styles.ellipsis, className].filter(Boolean).join(' ')} {...props}>…</span>,
);
PaginationEllipsis.displayName = 'PaginationEllipsis';

export { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationPrevious, PaginationNext, PaginationEllipsis };
