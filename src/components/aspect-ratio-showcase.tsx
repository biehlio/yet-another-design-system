import { AspectRatioExamples, AspectRatioPlayground } from '@/components/aspect-ratio-examples';
import { DocumentationPage } from '@/components/docs/documentation-page';
import { aspectRatioSections } from '@/components/docs/aspect-ratio-sections';
import { AspectRatioReference } from '@/components/docs/aspect-ratio-reference';
import { ShowcaseInstall } from '@/components/showcase-install';
import styles from '@/components/docs/documentation-page.module.css';

const revision = `https://github.com/biehlio/yet-another-design-system/blob/${process.env.YADS_REGISTRY_REVISION}`;
export function AspectRatioShowcase() {
  return <DocumentationPage id="aspect-ratio" sections={aspectRatioSections}>
    <header id="aspect-ratio-introduction" tabIndex={-1} className="space-y-4">
      <p className="text-xs uppercase tracking-widest">Components / Aspect Ratio</p>
      <h1 id="aspect-ratio-title" className="text-4xl font-bold sm:text-5xl tracking-tight"><a href="#aspect-ratio-introduction">Aspect Ratio</a></h1>
      <p className="leading-relaxed">Reserve a width-based frame for images, video or bounded content. Radix computes height from the available parent width and your ratio. Media sizing, accessible names and presentation stay yours.</p>
      <nav aria-label="Aspect Ratio resources" className={styles.resources}>
        <a href={`${revision}/README.md#storybook-reference`}>Storybook setup</a>
        <a href={`${revision}/src/components/ui/aspect-ratio.tsx`}>Component source</a>
        <a href="https://ui.shadcn.com/docs/components/aspect-ratio">shadcn reference</a>
      </nav>
      <p className="text-xs leading-relaxed">Storybook runs locally or as a separately hosted build; no hosted Storybook is configured. Source and setup links match the install revision. There is no component stylesheet: this layout-only primitive adds no surface or font.</p>
    </header>
    <AspectRatioPlayground />
    <section id="aspect-ratio-installation" tabIndex={-1} aria-label="Installation" className="space-y-4">
      <ShowcaseInstall item="aspect-ratio" heading={<a href="#aspect-ratio-installation" className="underline-offset-4 hover:underline">Installation</a>} />
      <p className="text-sm leading-relaxed">Run this revision-pinned command in a shadcn-configured project. It installs only <code>yads-aspect-ratio.tsx</code> and Radix Aspect Ratio 1.2.1. No Tailwind, reset, site CSS, font, theme provider, other YADS primitive or Next Image is required.</p>
      <p className="text-sm leading-relaxed">Import AspectRatio and AspectRatioProps from <code>@/components/ui/yads-aspect-ratio</code>. Every Copy sample button copies a complete React module with its client boundary and ordinary layout/media styles, even when collapsed. All examples work independently without site styles. Typography and theme policy belong to the content, not this geometry primitive.</p>
    </section>
    <AspectRatioExamples />
    <AspectRatioReference />
  </DocumentationPage>;
}
