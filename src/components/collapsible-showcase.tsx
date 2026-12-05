import { CollapsibleExamples, CollapsiblePlayground } from '@/components/collapsible-examples';
import { DocumentationPage } from '@/components/docs/documentation-page';
import { collapsibleSections } from '@/components/docs/collapsible-sections';
import { CollapsibleReference } from '@/components/docs/collapsible-reference';
import { ShowcaseInstall } from '@/components/showcase-install';
import styles from '@/components/docs/documentation-page.module.css';

const revision = `https://github.com/biehlio/yet-another-design-system/blob/${process.env.YADS_REGISTRY_REVISION}`;
const source = `${revision}/src/components/ui`;

export function CollapsibleShowcase() {
  return <DocumentationPage id="collapsible" sections={collapsibleSections}>
    <header id="collapsible-introduction" tabIndex={-1} className="space-y-4">
      <p className="text-xs uppercase tracking-widest">Components / Collapsible</p>
      <h1 id="collapsible-title" className="text-4xl font-bold sm:text-5xl tracking-tight"><a href="#collapsible-introduction">Collapsible</a></h1>
      <p className="leading-relaxed">A square, monospaced disclosure for one expandable region. Reveal supporting content without leaving the page, with Radix handling expansion and trigger associations. Use Accordion for a group of related disclosures.</p>
      <nav aria-label="Collapsible resources" className={styles.resources}>
        <a href={`${revision}/README.md#storybook-reference`}>Storybook setup</a>
        <a href={`${source}/collapsible.tsx`}>Component source</a>
        <a href={`${source}/collapsible.module.css`}>Style source</a>
        <a href="https://ui.shadcn.com/docs/components/collapsible">shadcn reference</a>
      </nav>
      <p className="text-xs leading-relaxed">Storybook runs locally or as a separately hosted build; no hosted Storybook is configured. Source and setup links match the install revision.</p>
    </header>
    <CollapsiblePlayground />
    <section id="collapsible-installation" tabIndex={-1} aria-label="Installation" className="space-y-4">
      <ShowcaseInstall item="collapsible" heading={<a href="#collapsible-installation" className="underline-offset-4 hover:underline">Installation</a>} />
      <p className="text-sm leading-relaxed">Run this revision-pinned command in a shadcn-configured project. It installs <code>yads-collapsible</code>, its scoped CSS, Radix Collapsible and JetBrains Mono automatically. No Tailwind, global reset, theme provider or other YADS primitive is required.</p>
      <p className="text-sm leading-relaxed">Import the three parts from <code>@/components/ui/yads-collapsible</code>. Every Copy sample button copies a complete React module, including its client boundary and any recipe CSS, even when collapsed. Examples include ordinary layout CSS and work without site styles. The playground composes the separately installed YADS Button; Collapsible itself does not depend on it.</p>
    </section>
    <CollapsibleExamples />
    <CollapsibleReference />
  </DocumentationPage>;
}
