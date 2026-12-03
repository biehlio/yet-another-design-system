import { TooltipExamples, TooltipPlayground } from '@/components/tooltip-examples';
import { DocumentationPage } from '@/components/docs/documentation-page';
import { tooltipSections } from '@/components/docs/tooltip-sections';
import { TooltipReference } from '@/components/docs/tooltip-reference';
import { ShowcaseInstall } from '@/components/showcase-install';
import styles from '@/components/docs/documentation-page.module.css';

const revision = `https://github.com/biehlio/yet-another-design-system/blob/${process.env.YADS_REGISTRY_REVISION}`;
const source = `${revision}/src/components/ui`;

export function TooltipShowcase() {
  return <DocumentationPage id="tooltip" sections={tooltipSections}>
    <header id="tooltip-introduction" tabIndex={-1} className="space-y-4">
      <p className="text-xs uppercase tracking-widest">Components / Tooltip</p>
      <h1 id="tooltip-title" className="text-5xl font-bold tracking-tight"><a href="#tooltip-introduction">Tooltip</a></h1>
      <p className="leading-relaxed">A short, supplemental description shown on hover or keyboard focus. Square, monospaced content follows its trigger’s scoped theme, even through a body portal.</p>
      <nav aria-label="Tooltip resources" className={styles.resources}>
        <a href={`${revision}/README.md#storybook-reference`}>Storybook setup</a>
        <a href={`${source}/tooltip.tsx`}>Component source</a>
        <a href={`${source}/tooltip.module.css`}>Style source</a>
      </nav>
      <p className="text-xs leading-relaxed">Storybook runs locally or as a separately hosted build; no hosted Storybook is configured. Source and setup links match the install revision.</p>
    </header>
    <TooltipPlayground />
    <section id="tooltip-installation" tabIndex={-1} aria-label="Installation" className="space-y-4">
      <ShowcaseInstall item="tooltip" heading={<a href="#tooltip-installation" className="underline-offset-4 hover:underline">Installation</a>} />
      <p className="text-sm leading-relaxed">Run this revision-pinned command in a project configured for shadcn. It installs <code>yads-tooltip</code>, Radix Tooltip 1.4.1, its scoped stylesheet and JetBrains Mono. Import <code>{'{ Tooltip }'}</code> from <code>@/components/ui/yads-tooltip</code> (adjust the alias to your project). No global CSS, Tailwind utilities, reset or global theme provider is required.</p>
      <p className="text-sm leading-relaxed">Copy sample includes the complete consumer module and any recipe CSS, even when collapsed. Interactive examples include a client boundary for React Server Component apps. These examples compose the separately installed YADS Button using asChild. They include their layout styles and need no consumer Tailwind. Tooltip itself does not depend on other primitives.</p>
    </section>
    <TooltipExamples />
    <TooltipReference />
  </DocumentationPage>;
}
