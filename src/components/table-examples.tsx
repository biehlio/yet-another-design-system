'use client';

import { useRef, useState } from 'react';
import { Table, TableBody, TableCaption, TableCell, TableContainer, TableFooter, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { ExampleFrame } from '@/components/docs/example-frame';
import { PlaygroundChoice } from '@/components/docs/playground-choice';

const imports = `import { Table, TableBody, TableCaption, TableCell, TableContainer, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/yads-table";`;
export type TableDataset = 'invoices' | 'long' | 'empty';
const invoices = [
  { invoice: 'INV001', status: 'Paid', method: 'Credit card', amount: '$250.00' },
  { invoice: 'INV002', status: 'Pending', method: 'Bank transfer', amount: '$150.00' },
  { invoice: 'INV003', status: 'Unpaid', method: 'PayPal', amount: '$350.00' },
];
const longRows = [{ invoice: 'INV004', status: 'Awaiting review from the international accounting team', method: 'UnbrokenReference'.repeat(12), amount: '$750.00' }];
function rowsFor(dataset: TableDataset) { return dataset === 'empty' ? [] : dataset === 'long' ? longRows : invoices; }

export function tablePlaygroundSource(caption: string, dataset: TableDataset, footer: boolean) {
  return `${imports}

const rows = ${JSON.stringify(rowsFor(dataset), null, 2)}${dataset === 'empty' ? ' as { invoice: string; status: string; method: string; amount: string }[]' : ''};

export default function InvoiceTable() {
  return <TableContainer aria-label="Invoice table scroll area">
    <Table style={{ minWidth: '36rem', tableLayout: 'fixed' }}>
      <TableCaption>{${JSON.stringify(caption)}}</TableCaption>
      <TableHeader><TableRow>
        <TableHead scope="col">Invoice</TableHead><TableHead scope="col">Status</TableHead>
        <TableHead scope="col">Method</TableHead><TableHead scope="col" style={{ textAlign: 'end' }}>Amount</TableHead>
      </TableRow></TableHeader>
      <TableBody>{rows.length ? rows.map(row => <TableRow key={row.invoice}>
        <TableHead scope="row">{row.invoice}</TableHead><TableCell>{row.status}</TableCell>
        <TableCell>{row.method}</TableCell><TableCell style={{ textAlign: 'end' }}>{row.amount}</TableCell>
      </TableRow>) : <TableRow><TableCell colSpan={4}>No invoices found.</TableCell></TableRow>}</TableBody>
      ${footer ? `<TableFooter><TableRow><TableHead scope="row" colSpan={3}>Total</TableHead><TableCell style={{ textAlign: 'end' }}>$${dataset === 'empty' ? '0' : '750'}.00</TableCell></TableRow></TableFooter>` : ''}
    </Table>
  </TableContainer>;
}
`;
}

export function InvoiceTableExample({ caption = 'A list of your recent invoices.', dataset = 'invoices', footer = true }: { caption?: string; dataset?: TableDataset; footer?: boolean }) {
  const rows = rowsFor(dataset);
  return <TableContainer aria-label="Invoice table scroll area">
    <Table style={{ minWidth: '36rem', tableLayout: 'fixed' }}>
      <TableCaption>{caption}</TableCaption>
      <TableHeader><TableRow>
        <TableHead scope="col">Invoice</TableHead><TableHead scope="col">Status</TableHead>
        <TableHead scope="col">Method</TableHead><TableHead scope="col" style={{ textAlign: 'end' }}>Amount</TableHead>
      </TableRow></TableHeader>
      <TableBody>{rows.length ? rows.map(row => <TableRow key={row.invoice}>
        <TableHead scope="row">{row.invoice}</TableHead><TableCell>{row.status}</TableCell>
        <TableCell>{row.method}</TableCell><TableCell style={{ textAlign: 'end' }}>{row.amount}</TableCell>
      </TableRow>) : <TableRow><TableCell colSpan={4}>No invoices found.</TableCell></TableRow>}</TableBody>
      {footer && <TableFooter><TableRow><TableHead scope="row" colSpan={3}>Total</TableHead><TableCell style={{ textAlign: 'end' }}>{dataset === 'empty' ? '$0.00' : '$750.00'}</TableCell></TableRow></TableFooter>}
    </Table>
  </TableContainer>;
}

export function TablePlayground() {
  const [caption, setCaption] = useState('A list of your recent invoices.');
  const [dataset, setDataset] = useState<TableDataset>('invoices');
  const [footer, setFooter] = useState(true);
  return <section id="table-playground" tabIndex={-1} aria-labelledby="table-playground-title" className="space-y-4">
    <h2 id="table-playground-title" className="text-xl font-semibold"><a href="#table-playground">Usage playground</a></h2>
    <p className="text-sm leading-relaxed">Author a useful caption, try long or empty data, and include a footer total. On narrow screens, Tab to the named scroll region and use arrow keys to read all columns. These controls are examples, not Table props. Reset restores recent invoices and the footer.</p>
    <ExampleFrame source={tablePlaygroundSource(caption, dataset, footer)} preview={<InvoiceTableExample caption={caption} dataset={dataset} footer={footer} />}
      controls={<div className="flex flex-wrap items-center gap-4 text-sm">
        <label className="flex min-w-0 flex-wrap items-center gap-2">Caption<input className="min-w-0 max-w-full border border-border bg-background p-2" value={caption} onChange={event => setCaption(event.target.value)} /></label>
        <label className="flex flex-wrap items-center gap-2">Data<PlaygroundChoice label="Data" value={dataset} options={['invoices', 'long', 'empty'].map(value => ({ value, label: value }))} onValueChange={value => setDataset(value as TableDataset)} /></label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={footer} onChange={event => setFooter(event.target.checked)} />Footer total</label>
        <Button type="button" variant="ghost" onClick={() => { setCaption('A list of your recent invoices.'); setDataset('invoices'); setFooter(true); }}>Reset playground</Button>
      </div>} />
  </section>;
}

export const spansSource = `${imports}

export default function GroupedTable() {
  return <TableContainer aria-label="Quarterly revenue scroll area">
    <Table style={{ minWidth: '28rem' }}>
      <TableCaption>North region revenue, in dollars.</TableCaption>
      <colgroup span={2} /><colgroup span={2} />
      <TableHeader>
        <TableRow><TableHead scope="col" rowSpan={2}>Region</TableHead><TableHead scope="col" rowSpan={2}>Product</TableHead><TableHead scope="colgroup" colSpan={2}>Revenue</TableHead></TableRow>
        <TableRow><TableHead scope="col">Q1</TableHead><TableHead scope="col">Q2</TableHead></TableRow>
      </TableHeader>
      <TableBody>
        <TableRow><TableHead scope="rowgroup" rowSpan={2}>North</TableHead><TableHead scope="row">Hardware</TableHead><TableCell>$120</TableCell><TableCell>$140</TableCell></TableRow>
        <TableRow><TableHead scope="row">Software</TableHead><TableCell>$80</TableCell><TableCell>$90</TableCell></TableRow>
      </TableBody>
    </Table>
  </TableContainer>;
}
`;
export function TableSpansExample() {
  return <TableContainer aria-label="Quarterly revenue scroll area"><Table style={{ minWidth: '28rem' }}>
    <TableCaption>North region revenue, in dollars.</TableCaption>
    <colgroup span={2} /><colgroup span={2} />
    <TableHeader>
      <TableRow><TableHead scope="col" rowSpan={2}>Region</TableHead><TableHead scope="col" rowSpan={2}>Product</TableHead><TableHead scope="colgroup" colSpan={2}>Revenue</TableHead></TableRow>
      <TableRow><TableHead scope="col">Q1</TableHead><TableHead scope="col">Q2</TableHead></TableRow>
    </TableHeader>
    <TableBody>
      <TableRow><TableHead scope="rowgroup" rowSpan={2}>North</TableHead><TableHead scope="row">Hardware</TableHead><TableCell>$120</TableCell><TableCell>$140</TableCell></TableRow>
      <TableRow><TableHead scope="row">Software</TableHead><TableCell>$80</TableCell><TableCell>$90</TableCell></TableRow>
    </TableBody>
  </Table></TableContainer>;
}

export const nativeSource = `'use client';

import { useRef, useState } from 'react';
${imports}

export default function NativeTable() {
  const ref = useRef<HTMLTableElement>(null);
  const [result, setResult] = useState('No event yet.');
  return <div style={{ display: 'grid', gap: '1rem', minWidth: 0, width: '100%' }}>
    <button type="button" onClick={() => { ref.current?.focus(); setResult(ref.current?.tagName ?? ''); }}>Focus table ref</button>
    <TableContainer aria-label="Project table scroll area">
      <Table ref={ref} tabIndex={-1} title="Native project table" data-project="atlas" onKeyDown={event => setResult(event.currentTarget.tagName + ':' + event.key)}>
        <TableCaption>Project review links.</TableCaption>
        <TableHeader><TableRow><TableHead scope="col">Project</TableHead><TableHead scope="col">Action</TableHead></TableRow></TableHeader>
        <TableBody><TableRow><TableHead scope="row">Atlas</TableHead><TableCell><a href="#table-review" onClick={() => setResult('Review link activated.')}>Review Atlas</a></TableCell></TableRow></TableBody>
      </Table>
    </TableContainer>
    <p id="table-review" tabIndex={-1}>Atlas review destination.</p>
    <output>{result}</output>
  </div>;
}
`;
export function TableNativeExample() {
  const ref = useRef<HTMLTableElement>(null);
  const [result, setResult] = useState('No event yet.');
  return <div style={{ display: 'grid', gap: '1rem', minWidth: 0, width: '100%' }}>
    <button type="button" onClick={() => { ref.current?.focus(); setResult(ref.current?.tagName ?? ''); }}>Focus table ref</button>
    <TableContainer aria-label="Project table scroll area"><Table ref={ref} tabIndex={-1} title="Native project table" data-project="atlas" onKeyDown={event => setResult(event.currentTarget.tagName + ':' + event.key)}>
      <TableCaption>Project review links.</TableCaption>
      <TableHeader><TableRow><TableHead scope="col">Project</TableHead><TableHead scope="col">Action</TableHead></TableRow></TableHeader>
      <TableBody><TableRow><TableHead scope="row">Atlas</TableHead><TableCell><a href="#table-review" onClick={() => setResult('Review link activated.')}>Review Atlas</a></TableCell></TableRow></TableBody>
    </Table></TableContainer>
    <p id="table-review" tabIndex={-1}>Atlas review destination.</p><output>{result}</output>
  </div>;
}
const recipe = `.compactTable.compactTable th, .compactTable.compactTable td { padding: .5rem; border-bottom-style: dashed; }`;
export const customizationSource = `${imports}

export default function CompactTable() {
  return <>
    <style>{${JSON.stringify(recipe)}}</style>
    <TableContainer aria-label="Build table scroll area"><Table className="compactTable">
      <TableCaption>Latest build result.</TableCaption>
      <TableHeader><TableRow><TableHead scope="col">Build</TableHead><TableHead scope="col">Result</TableHead></TableRow></TableHeader>
      <TableBody><TableRow><TableHead scope="row">#63</TableHead><TableCell>Passed</TableCell></TableRow></TableBody>
    </Table></TableContainer>
  </>;
}
`;
export function TableCustomExample() {
  return <><style>{recipe}</style><TableContainer aria-label="Build table scroll area"><Table className="compactTable">
    <TableCaption>Latest build result.</TableCaption>
    <TableHeader><TableRow><TableHead scope="col">Build</TableHead><TableHead scope="col">Result</TableHead></TableRow></TableHeader>
    <TableBody><TableRow><TableHead scope="row">#63</TableHead><TableCell>Passed</TableCell></TableRow></TableBody>
  </Table></TableContainer></>;
}
export function TableExamples() {
  return <>
    <section id="table-spans" tabIndex={-1} aria-labelledby="table-spans-title" className="space-y-4">
      <h2 id="table-spans-title" className="text-xl font-semibold"><a href="#table-spans">Grouped headers and spans</a></h2>
      <p className="text-sm leading-relaxed">Use native colSpan and rowSpan. Match a colgroup header to actual colgroup elements; a rowgroup header belongs in its own tbody. Supply scope explicitly: col, row, colgroup or rowgroup. For more complex associations, author unique header ids and cell headers attributes.</p>
      <ExampleFrame source={spansSource} preview={<TableSpansExample />} />
    </section>
    <section id="table-native" tabIndex={-1} aria-labelledby="table-native-title" className="space-y-4">
      <h2 id="table-native-title" className="text-xl font-semibold"><a href="#table-native">Native props, refs and links</a></h2>
      <p className="text-sm leading-relaxed">The ref is the actual table, not the scroll wrapper. Native attributes and typed events pass through. Focus this explicit tabIndex=-1 table programmatically; otherwise tables and cells are not Tab stops. Tab reaches the separate scroll region and real links, not a simulated grid. Arrow keys are not intercepted.</p>
      <ExampleFrame source={nativeSource} preview={<TableNativeExample />} />
    </section>
    <section id="table-customization" tabIndex={-1} aria-labelledby="table-customization-title" className="space-y-4">
      <h2 id="table-customization-title" className="text-xl font-semibold"><a href="#table-customization">className customization</a></h2>
      <p className="text-sm leading-relaxed">Ordinary CSS can make a compact table without changing associations, theme colors or focus outlines. Put table sizing on Table and scroll sizing on TableContainer. Long text wraps by default; an authored minWidth can retain readable columns and scroll within the container.</p>
      <ExampleFrame source={customizationSource} preview={<TableCustomExample />} />
    </section>
  </>;
}
