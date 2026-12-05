import { createRef } from 'react';
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationPrevious, PaginationNext, PaginationEllipsis, type PaginationProps, type PaginationContentProps, type PaginationItemProps, type PaginationLinkProps, type PaginationPreviousProps, type PaginationNextProps, type PaginationEllipsisProps } from '../src/components/ui/pagination';

const nav: PaginationProps = { 'aria-label': 'Results', onKeyDown: event => { const node: HTMLElement = event.currentTarget; void node.lang; } };
const content: PaginationContentProps = { onClick: event => { const node: HTMLUListElement = event.currentTarget; void node.type; } };
const item: PaginationItemProps = { value: 1, onClick: event => { const node: HTMLLIElement = event.currentTarget; void node.value; } };
const link: PaginationLinkProps = { href: '/notes/2', target: '_self', rel: 'next', download: 'notes', isActive: true, onClick: event => { const node: HTMLAnchorElement = event.currentTarget; void node.href; } };
const previous: PaginationPreviousProps = { href: '/notes/1', disabled: true };
const next: PaginationNextProps = { href: '/notes/3', 'aria-label': 'Next notes' };
const ellipsis: PaginationEllipsisProps = { title: 'Omitted links' };
export const nativeTypes = <Pagination {...nav} ref={createRef<HTMLElement>()}><PaginationContent {...content} ref={createRef<HTMLUListElement>()}>
  <PaginationItem {...item} ref={createRef<HTMLLIElement>()}><PaginationLink {...link} ref={createRef<HTMLAnchorElement>()}>2</PaginationLink></PaginationItem>
  <PaginationItem><PaginationPrevious {...previous} ref={createRef<HTMLAnchorElement>()} /></PaginationItem>
  <PaginationItem><PaginationNext {...next} ref={createRef<HTMLAnchorElement>()} /></PaginationItem>
  <PaginationItem><PaginationEllipsis {...ellipsis} ref={createRef<HTMLSpanElement>()} /></PaginationItem>
</PaginationContent></Pagination>;
// @ts-expect-error No polymorphic/router composition.
export const asChild = <PaginationLink asChild />;
// @ts-expect-error No page-range engine.
export const pageCount = <Pagination pageCount={3} />;
// @ts-expect-error Link ref is an anchor, not a button.
export const wrongRef = <PaginationLink ref={createRef<HTMLButtonElement>()} />;
// @ts-expect-error Link does not accept native button type values.
export const button = <PaginationLink formAction="/submit" />;
// @ts-expect-error Content is a ul, not an ol.
export const orderedList = <PaginationContent start={2} />;
