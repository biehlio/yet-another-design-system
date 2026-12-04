import { SeparatorExamples, SeparatorPlayground } from '@/components/separator-examples';
import { DocumentationPage } from '@/components/docs/documentation-page';
import { separatorSections } from '@/components/docs/separator-sections';
import { SeparatorReference } from '@/components/docs/separator-reference';
import { ShowcaseInstall } from '@/components/showcase-install';
import styles from '@/components/docs/documentation-page.module.css';

const revision = `https://github.com/biehlio/yet-another-design-system/blob/${process.env.YADS_REGISTRY_REVISION}`;
const source = `${revision}/src/components/ui`;

export function SeparatorShowcase() {
  return <DocumentationPage id="separator" sections={separatorSections}>
    <header id="separator-introduction" tabIndex={-1} className="space-y-4">
      <p className="text-xs uppercase tracking-widest">Components / Separator</p>
      <h1 id="separator-title" className="text-5xl font-bold tracking-tight"><a href="#separator-introduction">Separator</a></h1>
      <p className="leading-relaxed">Visually divide groups of content with a horizontal or vertical line. Keep it decorative by default, or opt into a semantic separator when the boundary adds meaning.</p>
      <nav aria-label="Separator resources" className={styles.resources}>
        <a href={`${revision}/README.md#storybook-reference`}>Storybook setup</a>
        <a href={`${source}/separator.tsx`}>Component source</a>
        <a href={`${source}/separator.module.css`}>Style source</a>
        <a href="https://ui.shadcn.com/docs/components/separator">shadcn reference</a>
      </nav>
      <p className="text-xs leading-relaxed">Storybook runs locally or as a separately hosted build; no hosted Storybook is configured. Source and setup links match the install revision.</p>
    </header>
    <SeparatorPlayground />
    <section id="separator-installation" tabIndex={-1} aria-label="Installation" className="space-y-4">
      <ShowcaseInstall item="separator" heading={<a href="#separator-installation">Installation</a>} />
      <p className="text-sm leading-relaxed">This revision-pinned command installs <code>yads-separator</code>, its scoped stylesheet and Radix Separator. Import <code>{'{ Separator }'}</code> from <code>@/components/ui/yads-separator</code> (adjust your alias). No Tailwind, reset, font install, global CSS or theme provider is required. Light is the default; the nearest explicit light/dark boundary wins. See API reference for native @scope browser support.</p>
      <p className="text-sm leading-relaxed">Copy sample copies a complete React module, including layout and recipe CSS, even when collapsed. Samples need only this registry item and include a client boundary for React Server Component apps. Playground controls are documentation controls, not extra Separator props.</p>
    </section>
    <SeparatorExamples />
    <SeparatorReference />
  </DocumentationPage>;
}
