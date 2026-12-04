import { AlertExamples, AlertPlayground } from '@/components/alert-examples';
import { DocumentationPage } from '@/components/docs/documentation-page';
import { alertSections } from '@/components/docs/alert-sections';
import { AlertReference } from '@/components/docs/alert-reference';
import { ShowcaseInstall } from '@/components/showcase-install';
import styles from '@/components/docs/documentation-page.module.css';

const revision = `https://github.com/biehlio/yet-another-design-system/blob/${process.env.YADS_REGISTRY_REVISION}`;
const source = `${revision}/src/components/ui`;

export function AlertShowcase() {
  return <DocumentationPage id="alert" sections={alertSections}>
    <header id="alert-introduction" tabIndex={-1} className="space-y-4">
      <p className="text-xs uppercase tracking-widest">Components / Alert</p>
      <h1 id="alert-title" className="text-5xl font-bold tracking-tight"><a href="#alert-introduction">Alert</a></h1>
      <p className="leading-relaxed">Persistent inline feedback with a title, description and optional decorative icon. Use Alert for information that belongs in the page; use Alert Dialog when an action needs a modal confirmation. Alert never opens a dialog or moves focus.</p>
      <nav aria-label="Alert resources" className={styles.resources}>
        <a href={`${revision}/README.md#storybook-reference`}>Storybook setup</a>
        <a href={`${source}/alert.tsx`}>Component source</a>
        <a href={`${source}/alert.module.css`}>Style source</a>
        <a href="https://ui.shadcn.com/docs/components/alert">shadcn reference</a>
      </nav>
      <p className="text-xs leading-relaxed">Storybook runs locally or as a separately hosted build; no hosted Storybook is configured. Source and setup links match the install revision.</p>
    </header>
    <AlertPlayground />
    <section id="alert-installation" tabIndex={-1} aria-label="Installation" className="space-y-4">
      <ShowcaseInstall item="alert" heading={<a href="#alert-installation">Installation</a>} />
      <p className="text-sm leading-relaxed">This revision-pinned command installs <code>yads-alert</code>, its scoped stylesheet and JetBrains Mono 5.3.0. No other primitive or icon library is installed. Import <code>{'{ Alert }'}</code> from <code>@/components/ui/yads-alert</code> (adjust your alias). No Tailwind, reset, global CSS or theme provider is required. Light is the default. The nearest explicit <code>.dark</code>, <code>.light</code> or <code>data-theme=&quot;dark|light&quot;</code> boundary selects colors, including nested boundaries and live changes. Explicit data-theme wins over a conflicting class; dark wins if both classes are present.</p>
      <p className="text-sm leading-relaxed">Copy sample copies a complete React module, including layout and recipe CSS, even when collapsed. Samples need only this registry item; interactive modules include a client boundary. The form sample uses native inputs and buttons, so every sample needs only Alert. Playground controls are documentation controls, not extra Alert props.</p>
    </section>
    <AlertExamples />
    <AlertReference />
  </DocumentationPage>;
}
