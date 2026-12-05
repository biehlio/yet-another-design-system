import { createRef } from 'react';
import { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, BreadcrumbSeparator, BreadcrumbEllipsis, type BreadcrumbLinkProps, type BreadcrumbPageProps, type BreadcrumbSeparatorProps, type BreadcrumbEllipsisProps } from '../src/components/ui/breadcrumb';

const linkProps: BreadcrumbLinkProps = { href: '/docs', target: '_blank', rel: 'noreferrer', download: 'guide.html', hrefLang: 'en', onClick: event => { const anchor: HTMLAnchorElement = event.currentTarget; void anchor.href; } };
export const nativeTypes = <Breadcrumb ref={createRef<HTMLElement>()} aria-label="Docs">
  <BreadcrumbList ref={createRef<HTMLOListElement>()} start={2}>
    <BreadcrumbItem ref={createRef<HTMLLIElement>()} value={2}><BreadcrumbLink {...linkProps} ref={createRef<HTMLAnchorElement>()}>Docs</BreadcrumbLink></BreadcrumbItem>
    <BreadcrumbSeparator ref={createRef<HTMLLIElement>()}>/</BreadcrumbSeparator>
    <BreadcrumbItem><BreadcrumbEllipsis ref={createRef<HTMLSpanElement>()} /></BreadcrumbItem>
    <BreadcrumbSeparator />
    <BreadcrumbItem><BreadcrumbPage ref={createRef<HTMLSpanElement>()}>Current</BreadcrumbPage></BreadcrumbItem>
  </BreadcrumbList>
</Breadcrumb>;
// @ts-expect-error Anchor refs target anchors, not a wrapper or span.
export const wrongLinkRef = <BreadcrumbLink ref={createRef<HTMLDivElement>()} />;
// @ts-expect-error There is no asChild/router composition API.
export const asChild = <BreadcrumbLink asChild />;
// @ts-expect-error Native nav has no automatic hierarchy API.
export const items = <Breadcrumb items={[]} />;
// @ts-expect-error Current-page semantics are fixed.
export const current: BreadcrumbPageProps = { 'aria-current': false };
// @ts-expect-error Decorative semantics cannot be exposed.
export const separator: BreadcrumbSeparatorProps = { 'aria-hidden': false };
// @ts-expect-error Decorative ellipsis is not a control.
export const ellipsis: BreadcrumbEllipsisProps = { tabIndex: 0 };
// @ts-expect-error Ellipsis content is fixed.
export const ellipsisContent: BreadcrumbEllipsisProps = { children: 'Open menu' };
