import { PopoverExamples, PopoverPlayground } from '@/components/popover-examples';
import { DocumentationPage } from '@/components/docs/documentation-page';
import { popoverSections } from '@/components/docs/popover-sections';
import { PopoverReference } from '@/components/docs/popover-reference';
import { ShowcaseInstall } from '@/components/showcase-install';
import styles from '@/components/docs/documentation-page.module.css';

const revision = `https://github.com/biehlio/yet-another-design-system/blob/${process.env.YADS_REGISTRY_REVISION}`;
const source = `${revision}/src/components/ui`;

export function PopoverShowcase() {
  return <DocumentationPage id="popover" sections={popoverSections}>
    <header id="popover-introduction" tabIndex={-1} className="space-y-4">
      <p className="text-xs uppercase tracking-widest">Components / Popover</p>
      <h1 id="popover-title" className="text-5xl font-bold tracking-tight"><a href="#popover-introduction">Popover</a></h1>
      <p className="leading-relaxed">Interactive content anchored to a trigger. Edit a small set of values without leaving the page; square, monospaced surfaces follow the nearest live theme through a body portal.</p>
      <nav aria-label="Popover resources" className={styles.resources}>
        <a href={`${revision}/README.md#storybook-reference`}>Storybook setup</a>
        <a href={`${source}/popover.tsx`}>Component source</a>
        <a href={`${source}/popover.module.css`}>Style source</a>
      </nav>
      <p className="text-xs leading-relaxed">Storybook runs locally or as a separately hosted build; no hosted Storybook is configured. Source and setup links match the install revision.</p>
    </header>
    <PopoverPlayground />
    <section id="popover-installation" tabIndex={-1} aria-label="Installation" className="space-y-4">
      <ShowcaseInstall item="popover" heading={<a href="#popover-installation" className="underline-offset-4 hover:underline">Installation</a>} />
      <p className="text-sm leading-relaxed">Run this revision-pinned command in a project configured for shadcn. It installs <code>yads-popover</code>, Radix Popover 1.3.1, its scoped stylesheet and JetBrains Mono. Import <code>{'{ Popover }'}</code> from <code>@/components/ui/yads-popover</code> (adjust the alias to your project). No global CSS, Tailwind utilities, reset or global theme provider is required.</p>
      <p className="text-sm leading-relaxed">Copy sample includes the complete consumer module and any recipe CSS, even when collapsed. Interactive examples include a client boundary for React Server Component apps. The dimension and controlled examples compose separately installed YADS Button, Input and Field. They include their layout styles and need no consumer Tailwind. Popover itself does not depend on other primitives.</p>
    </section>
    <PopoverExamples />
    <PopoverReference />
  </DocumentationPage>;
}
