import { ProgressExamples, ProgressPlayground } from '@/components/progress-examples';
import { DocumentationPage } from '@/components/docs/documentation-page';
import { progressSections } from '@/components/docs/progress-sections';
import { ProgressReference } from '@/components/docs/progress-reference';
import { ShowcaseInstall } from '@/components/showcase-install';
import styles from '@/components/docs/documentation-page.module.css';

const revision = `https://github.com/biehlio/yet-another-design-system/blob/${process.env.YADS_REGISTRY_REVISION}`;
const source = `${revision}/src/components/ui`;

export function ProgressShowcase() {
  return <DocumentationPage id="progress" sections={progressSections}>
    <header id="progress-introduction" tabIndex={-1} className="space-y-4">
      <p className="text-xs uppercase tracking-widest">Components / Progress</p>
      <h1 id="progress-title" className="text-5xl font-bold tracking-tight"><a href="#progress-introduction">Progress</a></h1>
      <p className="leading-relaxed">Show task completion with a square, monospaced Radix progress bar. Use a known value for measurable work, or an indeterminate bar when the amount is unknown. Unlike Slider, Progress displays a value; it does not let people choose one.</p>
      <nav aria-label="Progress resources" className={styles.resources}>
        <a href={`${revision}/README.md#storybook-reference`}>Storybook setup</a>
        <a href={`${source}/progress.tsx`}>Component source</a>
        <a href={`${source}/progress.module.css`}>Style source</a>
        <a href="https://ui.shadcn.com/docs/components/progress">shadcn reference</a>
      </nav>
      <p className="text-xs leading-relaxed">Storybook runs locally or as a separately hosted build; no hosted Storybook is configured. Source and setup links match the install revision.</p>
    </header>
    <ProgressPlayground />
    <section id="progress-installation" tabIndex={-1} aria-label="Installation" className="space-y-4">
      <ShowcaseInstall item="progress" heading={<a href="#progress-installation">Installation</a>} />
      <p className="text-sm leading-relaxed">This revision-pinned command installs <code>yads-progress</code>, Radix Progress 1.2.1, its scoped stylesheet and JetBrains Mono. Import <code>{'{ Progress }'}</code> from <code>@/components/ui/yads-progress</code> (adjust your alias). No Tailwind, reset, global CSS or theme provider is required. A containing <code>.dark</code> class selects dark colors; light is the default.</p>
      <p className="text-sm leading-relaxed">Copy sample copies a complete React module, including layout and recipe CSS, even when collapsed. Samples need only this registry item; interactive modules include a client boundary. Playground controls are documentation controls, not extra Progress props.</p>
    </section>
    <ProgressExamples />
    <ProgressReference />
  </DocumentationPage>;
}
