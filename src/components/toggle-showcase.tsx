import { ToggleExamples, TogglePlayground } from '@/components/toggle-examples';
import { DocumentationPage } from '@/components/docs/documentation-page';
import { toggleSections } from '@/components/docs/toggle-sections';
import { ToggleReference } from '@/components/docs/toggle-reference';
import { ShowcaseInstall } from '@/components/showcase-install';
import styles from '@/components/docs/documentation-page.module.css';

const revision = `https://github.com/biehlio/yet-another-design-system/blob/${process.env.YADS_REGISTRY_REVISION}`;
const source = `${revision}/src/components/ui`;

export function ToggleShowcase() {
  return <DocumentationPage id="toggle" sections={toggleSections}>
    <header id="toggle-introduction" tabIndex={-1} className="space-y-4">
      <p className="text-xs uppercase tracking-widest">Components / Toggle</p>
      <h1 id="toggle-title" className="text-4xl font-bold sm:text-5xl tracking-tight"><a href="#toggle-introduction">Toggle</a></h1>
      <p className="leading-relaxed">A square, monospaced pressed/unpressed action for persistent choices such as formatting. Radix handles button activation and aria-pressed. Use Button for momentary actions, Switch for on/off settings and Checkbox for form choices.</p>
      <nav aria-label="Toggle resources" className={styles.resources}>
        <a href={`${revision}/README.md#storybook-reference`}>Storybook setup</a>
        <a href={`${source}/toggle.tsx`}>Component source</a>
        <a href={`${source}/toggle.module.css`}>Style source</a>
        <a href="https://ui.shadcn.com/docs/components/toggle">shadcn reference</a>
      </nav>
      <p className="text-xs leading-relaxed">Storybook runs locally or as a separately hosted build; no hosted Storybook is configured. Source and setup links match the install revision.</p>
    </header>
    <TogglePlayground />
    <section id="toggle-installation" tabIndex={-1} aria-label="Installation" className="space-y-4">
      <ShowcaseInstall item="toggle" heading={<a href="#toggle-installation" className="underline-offset-4 hover:underline">Installation</a>} />
      <p className="text-sm leading-relaxed">Run this revision-pinned command in a shadcn-configured project. It installs <code>yads-toggle</code>, its scoped CSS, Radix Toggle and JetBrains Mono automatically. No Tailwind, global reset, theme provider or other YADS primitive is required.</p>
      <p className="text-sm leading-relaxed">Import Toggle and ToggleProps from <code>@/components/ui/yads-toggle</code>. Every Copy sample button copies a complete React module, including its client boundary and any recipe CSS, even when collapsed. Examples include ordinary layout CSS and work without site styles. Toggle and every example are independently installable; no other YADS component is required.</p>
    </section>
    <ToggleExamples />
    <ToggleReference />
  </DocumentationPage>;
}
