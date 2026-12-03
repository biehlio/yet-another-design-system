import { AccordionExamples, AccordionPlayground } from '@/components/accordion-examples';
import { DocumentationPage } from '@/components/docs/documentation-page';
import { accordionSections } from '@/components/docs/accordion-sections';
import { AccordionReference } from '@/components/docs/accordion-reference';
import { ShowcaseInstall } from '@/components/showcase-install';
import styles from '@/components/docs/documentation-page.module.css';

const revision = `https://github.com/biehlio/yet-another-design-system/blob/${process.env.YADS_REGISTRY_REVISION}`;
const source = `${revision}/src/components/ui`;

export function AccordionShowcase() {
  return <DocumentationPage id="accordion" sections={accordionSections}>
    <header id="accordion-introduction" tabIndex={-1} className="space-y-4">
      <p className="text-xs uppercase tracking-widest">Components / Accordion</p>
      <h1 id="accordion-title" className="text-5xl font-bold tracking-tight"><a href="#accordion-introduction">Accordion</a></h1>
      <p className="leading-relaxed">A square, monospaced set of disclosures. Let readers reveal related answers one at a time or keep several open, with Radix handling expansion, associations and keyboard navigation.</p>
      <nav aria-label="Accordion resources" className={styles.resources}>
        <a href={`${revision}/README.md#storybook-reference`}>Storybook setup</a>
        <a href={`${source}/accordion.tsx`}>Component source</a>
        <a href={`${source}/accordion.module.css`}>Style source</a>
        <a href="https://ui.shadcn.com/docs/components/accordion">shadcn reference</a>
      </nav>
      <p className="text-xs leading-relaxed">Storybook runs locally or as a separately hosted build; no hosted Storybook is configured. Source and setup links match the install revision.</p>
    </header>
    <AccordionPlayground />
    <section id="accordion-installation" tabIndex={-1} aria-label="Installation" className="space-y-4">
      <ShowcaseInstall item="accordion" heading={<a href="#accordion-installation" className="underline-offset-4 hover:underline">Installation</a>} />
      <p className="text-sm leading-relaxed">Run this revision-pinned command in a shadcn-configured project. It installs <code>yads-accordion</code>, its scoped CSS, Radix Accordion and JetBrains Mono automatically. No Tailwind, global reset, theme provider or other YADS primitive is required.</p>
      <p className="text-sm leading-relaxed">Import the four parts from <code>@/components/ui/yads-accordion</code> and give each item a unique value. Every Copy sample button copies a complete React module, including its client boundary and any recipe CSS, even when collapsed. Examples use ordinary CSS and native actions so they also work without site styles.</p>
    </section>
    <AccordionExamples />
    <AccordionReference />
  </DocumentationPage>;
}
