'use client';

import * as React from 'react';
import '@fontsource-variable/jetbrains-mono';
import styles from './table.module.css';

export type TableProps = React.TableHTMLAttributes<HTMLTableElement>;
const Table = React.forwardRef<HTMLTableElement, TableProps>(
  ({ className, ...props }, ref) => <table ref={ref} className={[styles.table, className].filter(Boolean).join(' ')} {...props} />,
);
Table.displayName = 'Table';

export type TableHeaderProps = React.HTMLAttributes<HTMLTableSectionElement>;
const TableHeader = React.forwardRef<HTMLTableSectionElement, TableHeaderProps>(
  ({ className, ...props }, ref) => <thead ref={ref} className={[styles.header, className].filter(Boolean).join(' ')} {...props} />,
);
TableHeader.displayName = 'TableHeader';

export type TableBodyProps = React.HTMLAttributes<HTMLTableSectionElement>;
const TableBody = React.forwardRef<HTMLTableSectionElement, TableBodyProps>(
  ({ className, ...props }, ref) => <tbody ref={ref} className={[styles.body, className].filter(Boolean).join(' ')} {...props} />,
);
TableBody.displayName = 'TableBody';

export type TableFooterProps = React.HTMLAttributes<HTMLTableSectionElement>;
const TableFooter = React.forwardRef<HTMLTableSectionElement, TableFooterProps>(
  ({ className, ...props }, ref) => <tfoot ref={ref} className={[styles.footer, className].filter(Boolean).join(' ')} {...props} />,
);
TableFooter.displayName = 'TableFooter';

export type TableRowProps = React.HTMLAttributes<HTMLTableRowElement>;
const TableRow = React.forwardRef<HTMLTableRowElement, TableRowProps>(
  ({ className, ...props }, ref) => <tr ref={ref} className={[styles.row, className].filter(Boolean).join(' ')} {...props} />,
);
TableRow.displayName = 'TableRow';

export type TableHeadProps = React.ThHTMLAttributes<HTMLTableCellElement>;
const TableHead = React.forwardRef<HTMLTableCellElement, TableHeadProps>(
  ({ className, ...props }, ref) => <th ref={ref} className={[styles.head, className].filter(Boolean).join(' ')} {...props} />,
);
TableHead.displayName = 'TableHead';

export type TableCellProps = React.TdHTMLAttributes<HTMLTableCellElement>;
const TableCell = React.forwardRef<HTMLTableCellElement, TableCellProps>(
  ({ className, ...props }, ref) => <td ref={ref} className={[styles.cell, className].filter(Boolean).join(' ')} {...props} />,
);
TableCell.displayName = 'TableCell';

export type TableCaptionProps = React.HTMLAttributes<HTMLTableCaptionElement>;
const TableCaption = React.forwardRef<HTMLTableCaptionElement, TableCaptionProps>(
  ({ className, ...props }, ref) => <caption ref={ref} className={[styles.caption, className].filter(Boolean).join(' ')} {...props} />,
);
TableCaption.displayName = 'TableCaption';

/** A separate named scroll region. Table props and its ref always target the table itself. */
export type TableContainerProps = React.HTMLAttributes<HTMLDivElement> & (
  | { 'aria-label': string; 'aria-labelledby'?: string }
  | { 'aria-label'?: string; 'aria-labelledby': string }
);
const TableContainer = React.forwardRef<HTMLDivElement, TableContainerProps>(
  ({ className, ...props }, ref) => <div ref={ref} role="region" tabIndex={0} className={[styles.container, className].filter(Boolean).join(' ')} {...props} />,
);
TableContainer.displayName = 'TableContainer';

export { Table, TableHeader, TableBody, TableFooter, TableRow, TableHead, TableCell, TableCaption, TableContainer };
