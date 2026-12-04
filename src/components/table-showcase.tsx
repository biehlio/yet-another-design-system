import { TableExamples, TablePlayground } from '@/components/table-examples';
import { DocumentationPage } from '@/components/docs/documentation-page';
import { tableSections } from '@/components/docs/table-sections';
import { TableReference } from '@/components/docs/table-reference';
import { ShowcaseInstall } from '@/components/showcase-install';
import styles from '@/components/docs/documentation-page.module.css';

const revision = `https://github.com/biehlio/yet-another-design-system/blob/${process.env.YADS_REGISTRY_REVISION}`;
const source = `${revision}/src/components/ui`;

export function TableShowcase() {
  return <DocumentationPage id="table" sections={tableSections}>
    <header id="table-introduction" tabIndex={-1} className="space-y-4">
      <p className="text-xs uppercase tracking-widest">Components / Table</p>
      <h1 id="table-title" className="text-5xl font-bold tracking-tight"><a href="#table-introduction">Table</a></h1>
      <p className="leading-relaxed">A native, monospaced table for structured data. Compose a caption, column and row headers, body rows and a footer without replacing browser table semantics.</p>
      <nav aria-label="Table resources" className={styles.resources}>
        <a href={`${revision}/README.md#storybook-reference`}>Storybook setup</a>
        <a href={`${source}/table.tsx`}>Component source</a>
        <a href={`${source}/table.module.css`}>Style source</a>
        <a href="https://ui.shadcn.com/docs/components/table">shadcn reference</a>
      </nav>
      <p className="text-xs leading-relaxed">Storybook runs locally or as a separately hosted build; no hosted Storybook is configured. Source and setup links match the install revision.</p>
    </header>
    <TablePlayground />
    <section id="table-installation" tabIndex={-1} aria-label="Installation" className="space-y-4">
      <ShowcaseInstall item="table" heading={<a href="#table-installation">Installation</a>} />
      <p className="text-sm leading-relaxed">This revision-pinned command installs <code>yads-table</code>, its scoped stylesheet and JetBrains Mono. Import <code>{'{ Table, TableContainer, TableHeader, TableBody, TableFooter, TableRow, TableHead, TableCell, TableCaption }'}</code> from <code>@/components/ui/yads-table</code> (adjust your alias). No Tailwind, reset, global CSS, provider or other YADS primitive is required. Light is the default; the nearest explicit .light or .dark boundary selects scoped colors.</p>
      <p className="text-sm leading-relaxed">Copy sample copies a complete React module, including data, native composition, layout and recipe CSS, even when collapsed. All samples need only this registry item. Table has no implicit wrapper; TableContainer is a separate named, keyboard-focusable scroll region. Give it aria-label or aria-labelledby. Playground controls are documentation controls, not additional Table props.</p>
    </section>
    <TableExamples />
    <TableReference />
  </DocumentationPage>;
}
