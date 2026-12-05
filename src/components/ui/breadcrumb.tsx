'use client';

import * as React from 'react';
import '@fontsource-variable/jetbrains-mono';
import styles from './breadcrumb.module.css';

export type BreadcrumbProps = React.HTMLAttributes<HTMLElement>;
const Breadcrumb = React.forwardRef<HTMLElement, BreadcrumbProps>(
  ({ className, ...props }, ref) => <nav ref={ref} aria-label="Breadcrumb" className={[styles.breadcrumb, className].filter(Boolean).join(' ')} {...props} />,
);
Breadcrumb.displayName = 'Breadcrumb';

export type BreadcrumbListProps = React.OlHTMLAttributes<HTMLOListElement>;
const BreadcrumbList = React.forwardRef<HTMLOListElement, BreadcrumbListProps>(
  ({ className, ...props }, ref) => <ol ref={ref} role="list" className={[styles.list, className].filter(Boolean).join(' ')} {...props} />,
);
BreadcrumbList.displayName = 'BreadcrumbList';

export type BreadcrumbItemProps = React.LiHTMLAttributes<HTMLLIElement>;
const BreadcrumbItem = React.forwardRef<HTMLLIElement, BreadcrumbItemProps>(
  ({ className, ...props }, ref) => <li ref={ref} className={[styles.item, className].filter(Boolean).join(' ')} {...props} />,
);
BreadcrumbItem.displayName = 'BreadcrumbItem';

export type BreadcrumbLinkProps = React.AnchorHTMLAttributes<HTMLAnchorElement>;
const BreadcrumbLink = React.forwardRef<HTMLAnchorElement, BreadcrumbLinkProps>(
  ({ className, ...props }, ref) => <a ref={ref} className={[styles.link, className].filter(Boolean).join(' ')} {...props} />,
);
BreadcrumbLink.displayName = 'BreadcrumbLink';

export type BreadcrumbPageProps = Omit<React.HTMLAttributes<HTMLSpanElement>, 'aria-current'>;
const BreadcrumbPage = React.forwardRef<HTMLSpanElement, BreadcrumbPageProps>(
  ({ className, ...props }, ref) => <span ref={ref} className={[styles.page, className].filter(Boolean).join(' ')} {...props} aria-current="page" />,
);
BreadcrumbPage.displayName = 'BreadcrumbPage';

/** Decorative list sibling, not an additional step in the accessible hierarchy. */
export type BreadcrumbSeparatorProps = Omit<React.LiHTMLAttributes<HTMLLIElement>, 'aria-hidden' | 'role' | 'tabIndex'>;
const BreadcrumbSeparator = React.forwardRef<HTMLLIElement, BreadcrumbSeparatorProps>(
  ({ className, children = '›', ...props }, ref) => <li ref={ref} className={[styles.separator, className].filter(Boolean).join(' ')} {...props} role="presentation" aria-hidden="true" tabIndex={undefined}>{children}</li>,
);
BreadcrumbSeparator.displayName = 'BreadcrumbSeparator';

/** Visual omission marker only. Put it in BreadcrumbItem; it is not a menu trigger. */
export type BreadcrumbEllipsisProps = Omit<React.HTMLAttributes<HTMLSpanElement>, 'aria-hidden' | 'role' | 'tabIndex' | 'children'>;
const BreadcrumbEllipsis = React.forwardRef<HTMLSpanElement, BreadcrumbEllipsisProps>(
  ({ className, ...props }, ref) => <span ref={ref} className={[styles.ellipsis, className].filter(Boolean).join(' ')} {...props} aria-hidden="true" role={undefined} tabIndex={undefined}>…</span>,
);
BreadcrumbEllipsis.displayName = 'BreadcrumbEllipsis';

export { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, BreadcrumbSeparator, BreadcrumbEllipsis };
