import { SkeletonExamples, SkeletonPlayground } from '@/components/skeleton-examples';
import { DocumentationPage } from '@/components/docs/documentation-page';
import { skeletonSections } from '@/components/docs/skeleton-sections';
import { SkeletonReference } from '@/components/docs/skeleton-reference';
import { ShowcaseInstall } from '@/components/showcase-install';
import styles from '@/components/docs/documentation-page.module.css';

const revision = `https://github.com/biehlio/yet-another-design-system/blob/${process.env.YADS_REGISTRY_REVISION}`;
const source = `${revision}/src/components/ui`;

export function SkeletonShowcase() {
  return <DocumentationPage id="skeleton" sections={skeletonSections}>
    <header id="skeleton-introduction" tabIndex={-1} className="space-y-4">
      <p className="text-xs uppercase tracking-widest">Components / Skeleton</p>
      <h1 id="skeleton-title" className="text-5xl font-bold tracking-tight"><a href="#skeleton-introduction">Skeleton</a></h1>
      <p className="leading-relaxed">Reserve the shape of content while it is loading. Compose square, decorative placeholders with your own dimensions, then replace them with the content when it is ready.</p>
      <nav aria-label="Skeleton resources" className={styles.resources}>
        <a href={`${revision}/README.md#storybook-reference`}>Storybook setup</a>
        <a href={`${source}/skeleton.tsx`}>Component source</a>
        <a href={`${source}/skeleton.module.css`}>Style source</a>
        <a href="https://ui.shadcn.com/docs/components/skeleton">shadcn reference</a>
      </nav>
      <p className="text-xs leading-relaxed">Storybook runs locally or as a separately hosted build; no hosted Storybook is configured. Source and setup links match the install revision.</p>
    </header>
    <SkeletonPlayground />
    <section id="skeleton-installation" tabIndex={-1} aria-label="Installation" className="space-y-4">
      <ShowcaseInstall item="skeleton" heading={<a href="#skeleton-installation">Installation</a>} />
      <p className="text-sm leading-relaxed">This revision-pinned command installs <code>yads-skeleton</code> and its scoped stylesheet, with no package dependencies. Import <code>{'{ Skeleton }'}</code> from <code>@/components/ui/yads-skeleton</code> (adjust your alias). No Tailwind, reset, font install, global CSS or theme provider is required. Light is the default; the nearest explicit light/dark boundary wins. See API reference for native @scope browser support.</p>
      <p className="text-sm leading-relaxed">Copy sample copies a complete React module, including layout and recipe CSS, even when collapsed. Samples need only this registry item; interactive modules include a client boundary. Playground controls are documentation controls, not extra Skeleton props.</p>
    </section>
    <SkeletonExamples />
    <SkeletonReference />
  </DocumentationPage>;
}
