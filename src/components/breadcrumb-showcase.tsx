import { BreadcrumbExamples, BreadcrumbPlayground } from '@/components/breadcrumb-examples';
import { DocumentationPage } from '@/components/docs/documentation-page';
import { breadcrumbSections } from '@/components/docs/breadcrumb-sections';
import { BreadcrumbReference } from '@/components/docs/breadcrumb-reference';
import { ShowcaseInstall } from '@/components/showcase-install';
import styles from '@/components/docs/documentation-page.module.css';

const revision = `https://github.com/biehlio/yet-another-design-system/blob/${process.env.YADS_REGISTRY_REVISION}`;
const source = `${revision}/src/components/ui`;

export function BreadcrumbShowcase() {
  return <DocumentationPage id="breadcrumb" sections={breadcrumbSections}>
    <header id="breadcrumb-introduction" tabIndex={-1} className="space-y-4">
      <p className="text-xs uppercase tracking-widest">Components / Breadcrumb</p>
      <h1 id="breadcrumb-title" className="text-5xl font-bold tracking-tight"><a href="#breadcrumb-introduction">Breadcrumb</a></h1>
      <p className="leading-relaxed">A labeled navigation path through your content hierarchy. Compose native links, an ordered list and a readable current page with square, monospaced light and dark styles.</p>
      <nav aria-label="Breadcrumb resources" className={styles.resources}>
        <a href={`${revision}/README.md#storybook-reference`}>Storybook setup</a>
        <a href={`${source}/breadcrumb.tsx`}>Component source</a>
        <a href={`${source}/breadcrumb.module.css`}>Style source</a>
        <a href="https://ui.shadcn.com/docs/components/breadcrumb">shadcn reference</a>
      </nav>
      <p className="text-xs leading-relaxed">Storybook runs locally or as a separately hosted build; no hosted Storybook is configured. Source and setup links match the install revision.</p>
    </header>
    <BreadcrumbPlayground />
    <section id="breadcrumb-installation" tabIndex={-1} aria-label="Installation" className="space-y-4">
      <ShowcaseInstall item="breadcrumb" heading={<a href="#breadcrumb-installation">Installation</a>} />
      <p className="text-sm leading-relaxed">This revision-pinned command installs <code>yads-breadcrumb</code>, its scoped stylesheet and JetBrains Mono. Import the named parts from <code>@/components/ui/yads-breadcrumb</code> (adjust your alias). No Tailwind, reset, site CSS, global variables, provider, router, icon library or other YADS primitive is required. Light is the default; explicit theme boundaries select dark colors.</p>
      <p className="text-sm leading-relaxed">Copy sample copies the complete consumer React module and recipe CSS, even when collapsed. All samples use native local fragment destinations included in the copied module. Playground controls belong to the docs, not the Breadcrumb API. The primitive is client-marked for refs and events in React Server Component apps; interactive consumer modules also need their own client boundary.</p>
    </section>
    <BreadcrumbExamples />
    <BreadcrumbReference />
  </DocumentationPage>;
}
