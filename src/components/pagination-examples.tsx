'use client';

import { useId, useRef, useState } from 'react';
import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationPrevious, PaginationNext, PaginationEllipsis } from '@/components/ui/pagination';
import { ExampleFrame } from '@/components/docs/example-frame';

const imports = `import { Pagination, PaginationContent, PaginationItem, PaginationLink, PaginationPrevious, PaginationNext, PaginationEllipsis } from "@/components/ui/yads-pagination";`;
const records = ['Warm paper palette', 'Keyboard focus audit', 'Release checklist'];

export function paginationPlaygroundSource(initialPage: number, label: string) {
  return `'use client';

import { useId, useState } from 'react';
${imports}

export default function LocalResults() {
  const id = useId();
  const [page, setPage] = useState(${initialPage});
  const records = ['Warm paper palette', 'Keyboard focus audit', 'Release checklist'];
  const destination = \`#\${id}-results\`;
  return <div style={{ display: 'grid', gap: '1rem', width: '100%', minWidth: 0 }}>
    <div id={\`\${id}-results\`} tabIndex={-1}>
      <h3>Review notes — page {page} of 3</h3>
      <p>{records[page - 1]}</p>
    </div>
    <Pagination aria-label={${JSON.stringify(label)}}>
      <PaginationContent>
        <PaginationItem><PaginationPrevious href={destination} disabled={page === 1} onClick={() => setPage(page - 1)} /></PaginationItem>
        {[1, 2, 3].map(number => <PaginationItem key={number}><PaginationLink href={destination} aria-label={\`Page \${number}\`} isActive={page === number} onClick={() => setPage(number)}>{number}</PaginationLink></PaginationItem>)}
        <PaginationItem><PaginationNext href={destination} disabled={page === 3} onClick={() => setPage(page + 1)} /></PaginationItem>
      </PaginationContent>
    </Pagination>
  </div>;
}
`;
}

export function LocalPaginationExample({ initialPage = 2, label = 'Review notes pages' }: { initialPage?: number; label?: string }) {
  const id = useId();
  const [page, setPage] = useState(initialPage);
  const destination = `#${id}-results`;
  return <div style={{ display: 'grid', gap: '1rem', width: '100%', minWidth: 0 }}>
    <div id={`${id}-results`} tabIndex={-1}>
      <h3>Review notes — page {page} of 3</h3>
      <p>{records[page - 1]}</p>
    </div>
    <Pagination aria-label={label}>
      <PaginationContent>
        <PaginationItem><PaginationPrevious href={destination} disabled={page === 1} onClick={() => setPage(page - 1)} /></PaginationItem>
        {[1, 2, 3].map(number => <PaginationItem key={number}><PaginationLink href={destination} aria-label={`Page ${number}`} isActive={page === number} onClick={() => setPage(number)}>{number}</PaginationLink></PaginationItem>)}
        <PaginationItem><PaginationNext href={destination} disabled={page === 3} onClick={() => setPage(page + 1)} /></PaginationItem>
      </PaginationContent>
    </Pagination>
  </div>;
}

export function PaginationPlayground() {
  const [initialPage, setInitialPage] = useState(2);
  const [label, setLabel] = useState('Review notes pages');
  const [reset, setReset] = useState(0);
  return <section id="pagination-playground" tabIndex={-1} aria-labelledby="pagination-playground-title" className="space-y-4">
    <h2 id="pagination-playground-title" className="text-xl font-semibold"><a href="#pagination-playground">Usage playground</a></h2>
    <p className="text-sm leading-relaxed">Read one review note per page. The links update local content and land on the results above. Choose an initial page to inspect both boundaries. This example has three authored pages, not a page-range engine; it does not fetch or synchronize paging with the URL.</p>
    <ExampleFrame source={paginationPlaygroundSource(initialPage, label)} preview={<LocalPaginationExample key={reset} initialPage={initialPage} label={label} />}
      controls={<div className="flex flex-wrap items-center gap-4 text-sm">
        <label className="flex min-w-0 flex-wrap items-center gap-2">Navigation label<input className="min-w-0 max-w-full border border-border bg-background p-2" value={label} onChange={event => setLabel(event.target.value)} /></label>
        <label className="flex flex-wrap items-center gap-2">Initial page<select className="border border-border bg-background p-2" value={initialPage} onChange={event => { setInitialPage(Number(event.target.value)); setReset(reset + 1); }}><option value="1">1</option><option value="2">2</option><option value="3">3</option></select></label>
        <button className="min-h-11 border border-border p-2" type="button" onClick={() => { setInitialPage(2); setLabel('Review notes pages'); setReset(reset + 1); }}>Reset playground</button>
      </div>} />
  </section>;
}

export const anchorsSource = `'use client';

import { useId, useRef, useState } from 'react';
${imports}

export default function ArchiveLinks() {
  const id = useId();
  const link = useRef<HTMLAnchorElement>(null);
  const [result, setResult] = useState('');
  return <div style={{ display: 'grid', gap: '1rem', width: '100%', minWidth: 0 }}>
    <button type="button" onClick={() => { link.current?.focus(); setResult(link.current?.tagName ?? ''); }}>Focus link ref</button>
    <Pagination aria-label="Archive pages">
      <PaginationContent>
        <PaginationItem><PaginationLink ref={link} title="Native archive link" href={\`#\${id}-archive-1\`} onClick={() => setResult('Opened archive 1')}>1</PaginationLink></PaginationItem>
        <PaginationItem><PaginationLink href={\`#\${id}-archive-2\`}>2</PaginationLink></PaginationItem>
        <PaginationItem><PaginationEllipsis /></PaginationItem>
        <PaginationItem><PaginationLink href={\`#\${id}-archive-5\`}>5</PaginationLink></PaginationItem>
      </PaginationContent>
    </Pagination>
    <p role="status">{result}</p>
    <h3 id={\`\${id}-archive-1\`} tabIndex={-1}>Archive 1: Foundations</h3>
    <h3 id={\`\${id}-archive-2\`} tabIndex={-1}>Archive 2: Forms</h3>
    <h3 id={\`\${id}-archive-5\`} tabIndex={-1}>Archive 5: Release notes</h3>
  </div>;
}
`;
export function PaginationAnchorsExample() {
  const id = useId();
  const link = useRef<HTMLAnchorElement>(null);
  const [result, setResult] = useState('');
  return <div style={{ display: 'grid', gap: '1rem', width: '100%', minWidth: 0 }}>
    <button type="button" onClick={() => { link.current?.focus(); setResult(link.current?.tagName ?? ''); }}>Focus link ref</button>
    <Pagination aria-label="Archive pages"><PaginationContent>
      <PaginationItem><PaginationLink ref={link} title="Native archive link" href={`#${id}-archive-1`} onClick={() => setResult('Opened archive 1')}>1</PaginationLink></PaginationItem>
      <PaginationItem><PaginationLink href={`#${id}-archive-2`}>2</PaginationLink></PaginationItem>
      <PaginationItem><PaginationEllipsis /></PaginationItem>
      <PaginationItem><PaginationLink href={`#${id}-archive-5`}>5</PaginationLink></PaginationItem>
    </PaginationContent></Pagination>
    <p role="status">{result}</p>
    <h3 id={`${id}-archive-1`} tabIndex={-1}>Archive 1: Foundations</h3>
    <h3 id={`${id}-archive-2`} tabIndex={-1}>Archive 2: Forms</h3>
    <h3 id={`${id}-archive-5`} tabIndex={-1}>Archive 5: Release notes</h3>
  </div>;
}

export const customizationSource = `'use client';

import { useId } from 'react';
${imports}

export default function CustomPagination() {
  const id = useId();
  return <div style={{ width: '100%', minWidth: 0 }}>
    <style>{\`.reviewPagination.reviewPagination a { border-width: 2px; }\`}</style>
    <Pagination aria-label="Review archive" className="reviewPagination"><PaginationContent>
      <PaginationItem><PaginationPrevious disabled aria-label="Previous collection of detailed review notes">Previous collection of detailed review notes</PaginationPrevious></PaginationItem>
      <PaginationItem><PaginationLink href={\`#\${id}-review\`} isActive aria-label="Page 1">1</PaginationLink></PaginationItem>
      <PaginationItem><PaginationNext href={\`#\${id}-review\`} aria-label="Next collection of detailed review notes">Next collection of detailed review notes</PaginationNext></PaginationItem>
    </PaginationContent></Pagination>
    <p id={\`\${id}-review\`} tabIndex={-1}>Review archive destination.</p>
  </div>;
}
`;
export function PaginationCustomExample() {
  const id = useId();
  return <div style={{ width: '100%', minWidth: 0 }}>
    <style>{`.reviewPagination.reviewPagination a { border-width: 2px; }`}</style>
    <Pagination aria-label="Review archive" className="reviewPagination"><PaginationContent>
      <PaginationItem><PaginationPrevious disabled aria-label="Previous collection of detailed review notes">Previous collection of detailed review notes</PaginationPrevious></PaginationItem>
      <PaginationItem><PaginationLink href={`#${id}-review`} isActive aria-label="Page 1">1</PaginationLink></PaginationItem>
      <PaginationItem><PaginationNext href={`#${id}-review`} aria-label="Next collection of detailed review notes">Next collection of detailed review notes</PaginationNext></PaginationItem>
    </PaginationContent></Pagination>
    <p id={`${id}-review`} tabIndex={-1}>Review archive destination.</p>
  </div>;
}

export function PaginationExamples() {
  return <>
    <section id="pagination-anchors" tabIndex={-1} aria-labelledby="pagination-anchors-title" className="space-y-4">
      <h2 id="pagination-anchors-title" className="text-xl font-semibold"><a href="#pagination-anchors">Native anchors and ellipsis</a></h2>
      <p className="text-sm leading-relaxed">These are real fragment destinations with no intercepted navigation. Focus the actual anchor ref, then press Enter. Ellipsis is a decorative, noninteractive gap for omitted links, not a More action. No current page is declared in this archive index because all three destinations are on this page.</p>
      <ExampleFrame source={anchorsSource} preview={<PaginationAnchorsExample />} />
    </section>
    <section id="pagination-customization" tabIndex={-1} aria-labelledby="pagination-customization-title" className="space-y-4">
      <h2 id="pagination-customization-title" className="text-xl font-semibold"><a href="#pagination-customization">className customization</a></h2>
      <p className="text-sm leading-relaxed">Ordinary CSS changes border width without removing scoped colors or keyboard focus. Long previous/next labels wrap rather than truncate. Keep accessible names consistent with custom visible labels; override aria-label when needed. The copied module includes all recipe CSS.</p>
      <ExampleFrame source={customizationSource} preview={<PaginationCustomExample />} />
    </section>
  </>;
}
