import { ToggleGroupExamples, ToggleGroupPlayground } from '@/components/toggle-group-examples';
import { DocumentationPage } from '@/components/docs/documentation-page';
import { toggleGroupSections } from '@/components/docs/toggle-group-sections';
import { ToggleGroupReference } from '@/components/docs/toggle-group-reference';
import { ShowcaseInstall } from '@/components/showcase-install';
import styles from '@/components/docs/documentation-page.module.css';

const revision = `https://github.com/biehlio/yet-another-design-system/blob/${process.env.YADS_REGISTRY_REVISION}`;
const source = `${revision}/src/components/ui`;

export function ToggleGroupShowcase() {
  return <DocumentationPage id="toggle-group" sections={toggleGroupSections}>
    <header id="toggle-group-introduction" tabIndex={-1} className="space-y-4">
      <p className="text-xs uppercase tracking-widest">Components / Toggle Group</p>
      <h1 id="toggle-group-title" className="text-4xl font-bold sm:text-5xl tracking-tight"><a href="#toggle-group-introduction">Toggle Group</a></h1>
      <p className="leading-relaxed">A square, monospaced set of persistent actions with single or multiple selection. Radix manages selection and roving focus. Use Radio Group for a conventional form choice, Checkbox for independent form choices, or standalone Toggle for an ungrouped action.</p>
      <nav aria-label="Toggle Group resources" className={styles.resources}>
        <a href={`${revision}/README.md#storybook-reference`}>Storybook setup</a>
        <a href={`${source}/toggle-group.tsx`}>Component source</a>
        <a href={`${source}/toggle-group.module.css`}>Style source</a>
        <a href="https://ui.shadcn.com/docs/components/toggle-group">shadcn reference</a>
      </nav>
      <p className="text-xs leading-relaxed">Storybook runs locally or as a separately hosted build; no hosted Storybook is configured. Source and setup links match the install revision.</p>
    </header>
    <ToggleGroupPlayground />
    <section id="toggle-group-installation" tabIndex={-1} aria-label="Installation" className="space-y-4">
      <ShowcaseInstall item="toggle-group" heading={<a href="#toggle-group-installation" className="underline-offset-4 hover:underline">Installation</a>} />
      <p className="text-sm leading-relaxed">Run this revision-pinned command in a shadcn-configured project. It installs <code>yads-toggle-group</code>, its scoped CSS, Radix Toggle Group and JetBrains Mono automatically. No Tailwind, global reset, theme provider or other YADS primitive is required.</p>
      <p className="text-sm leading-relaxed">Import ToggleGroup, ToggleGroupItem and their prop types from <code>@/components/ui/yads-toggle-group</code>. Every Copy sample button copies a complete React module, including its client boundary and any recipe CSS, even when collapsed. Examples include ordinary layout CSS and work without site styles. Toggle Group and every example are independently installable; no other YADS component is required.</p>
    </section>
    <ToggleGroupExamples />
    <ToggleGroupReference />
  </DocumentationPage>;
}
