import { createRef } from 'react';
import { Table, TableContainer, TableCaption, TableHeader, TableBody, TableFooter, TableRow, TableHead, TableCell, type TableProps, type TableContainerProps, type TableHeadProps } from '../src/components/ui/table';

const tableProps: TableProps = { cellPadding: 3, onClick: event => { const table: HTMLTableElement = event.currentTarget; void table.rows; } };
const containerProps: TableContainerProps = { 'aria-label': 'Scroll', onScroll: event => { const div: HTMLDivElement = event.currentTarget; void div.scrollLeft; } };
const headProps: TableHeadProps = { scope: 'rowgroup', rowSpan: 2, colSpan: 3, headers: 'parent' };
export const nativeTypes = <TableContainer {...containerProps} ref={createRef<HTMLDivElement>()}>
  <Table {...tableProps} ref={createRef<HTMLTableElement>()}>
    <TableCaption ref={createRef<HTMLTableCaptionElement>()}>Caption</TableCaption>
    <TableHeader ref={createRef<HTMLTableSectionElement>()}><TableRow ref={createRef<HTMLTableRowElement>()}><TableHead {...headProps} ref={createRef<HTMLTableCellElement>()}>Heading</TableHead></TableRow></TableHeader>
    <TableBody ref={createRef<HTMLTableSectionElement>()}><TableRow><TableCell ref={createRef<HTMLTableCellElement>()} colSpan={2} rowSpan={3} headers="heading" onClick={event => { const cell: HTMLTableCellElement = event.currentTarget; void cell.cellIndex; }}>Cell</TableCell></TableRow></TableBody>
    <TableFooter ref={createRef<HTMLTableSectionElement>()}><TableRow><TableCell>Footer</TableCell></TableRow></TableFooter>
  </Table>
</TableContainer>;
// @ts-expect-error The wrapper requires a name.
export const unnamedContainer = <TableContainer />;
// @ts-expect-error Table refs target actual tables, never a wrapper div.
export const wrongTableRef = <Table ref={createRef<HTMLDivElement>()} />;
// @ts-expect-error No data engine API.
export const sorting = <Table sorting />;
// @ts-expect-error Native span attributes stay numeric.
export const stringSpan = <TableCell colSpan="2" />;
