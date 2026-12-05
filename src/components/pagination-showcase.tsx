import { PaginationExamples, PaginationPlayground } from '@/components/pagination-examples';
import { DocumentationPage } from '@/components/docs/documentation-page';
import { paginationSections } from '@/components/docs/pagination-sections';
import { PaginationReference } from '@/components/docs/pagination-reference';
import { ShowcaseInstall } from '@/components/showcase-install';
import styles from '@/components/docs/documentation-page.module.css';

const revision = `https://github.com/biehlio/yet-another-design-system/blob/${process.env.YADS_REGISTRY_REVISION}`;
const source = `${revision}/src/components/ui`;

export function PaginationShowcase() {
  return <DocumentationPage id="pagination" sections={paginationSections}>
    <header id="pagination-introduction" tabIndex={-1} className="space-y-4">
      <p className="text-xs uppercase tracking-widest">Components / Pagination</p>
      <h1 id="pagination-title" className="text-5xl font-bold tracking-tight"><a href="#pagination-introduction">Pagination</a></h1>
      <p className="leading-relaxed">Named navigation with native page links, current-page styling, previous/next boundaries and a noninteractive ellipsis. Your application supplies destinations, page state and content.</p>
      <nav aria-label="Pagination resources" className={styles.resources}>
        <a href={`${revision}/README.md#storybook-reference`}>Storybook setup</a>
        <a href={`${source}/pagination.tsx`}>Component source</a>
        <a href={`${source}/pagination.module.css`}>Style source</a>
        <a href="https://ui.shadcn.com/docs/components/pagination">shadcn reference</a>
      </nav>
      <p className="text-xs leading-relaxed">Storybook runs locally or as a separately hosted build; no hosted Storybook is configured. Source and setup links match the install revision.</p>
    </header>
    <PaginationPlayground />
    <section id="pagination-installation" tabIndex={-1} aria-label="Installation" className="space-y-4">
      <ShowcaseInstall item="pagination" heading={<a href="#pagination-installation">Installation</a>} />
      <p className="text-sm leading-relaxed">This revision-pinned command installs <code>yads-pagination</code>, its scoped stylesheet and JetBrains Mono 5.3.0. Import the parts from <code>@/components/ui/yads-pagination</code> (adjust your alias). No Button, icon library, Tailwind, reset, global CSS, provider or router is required.</p>
      <p className="text-sm leading-relaxed">Copy sample copies the complete consumer module and recipe CSS even when collapsed. All examples need only this registry item. The playground copies the chosen initial page and label; subsequent link clicks are local example state, not additional Pagination props.</p>
    </section>
    <PaginationExamples />
    <PaginationReference />
  </DocumentationPage>;
}
