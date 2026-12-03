import { FieldExamples, FieldPlayground } from '@/components/field-examples';
import { DocumentationPage } from '@/components/docs/documentation-page';
import { fieldSections } from '@/components/docs/field-sections';
import { FieldReference } from '@/components/docs/field-reference';
import { ShowcaseInstall } from '@/components/showcase-install';
import styles from '@/components/docs/documentation-page.module.css';

const revision = `https://github.com/biehlio/yet-another-design-system/blob/${process.env.YADS_REGISTRY_REVISION}`;
const source = `${revision}/src/components/ui`;

export function FieldShowcase() {
  return <DocumentationPage id="field" sections={fieldSections}>
    <header id="field-introduction" tabIndex={-1} className="space-y-4">
      <p className="text-xs uppercase tracking-widest">Components / Field</p>
      <h1 id="field-title" className="text-5xl font-bold tracking-tight"><a href="#field-introduction">Field</a></h1>
      <p className="leading-relaxed">Compose controls with visible labels, connected help and errors, and named groups. Square, monospaced parts keep native semantics and adapt to the space available.</p>
      <nav aria-label="Field resources" className={styles.resources}>
        <a href={`${revision}/README.md#storybook-reference`}>Storybook setup</a>
        <a href={`${source}/field.tsx`}>Component source</a>
        <a href={`${source}/field.module.css`}>Style source</a>
      </nav>
      <p className="text-xs leading-relaxed">Storybook runs locally or as a separately hosted build; no hosted Storybook is configured. Source and setup links match the install revision.</p>
    </header>
    <FieldPlayground />
    <section id="field-installation" tabIndex={-1} aria-label="Installation" className="space-y-4">
      <ShowcaseInstall item="field" heading={<a href="#field-installation">Installation</a>} />
      <p className="text-sm leading-relaxed">In a shadcn-configured project this installs <code>yads-field</code>, its scoped CSS and JetBrains Mono automatically. No Tailwind, reset, global stylesheet, provider or form library is needed. Light is the default; a containing <code>.dark</code> class selects dark colors.</p>
      <p className="text-sm leading-relaxed">Field has no control dependencies and does not wrap or modify Input. Install the separate controls used by each copied example: <code>input</code> for email and customization; also <code>textarea</code>, <code>checkbox</code> and <code>button</code> for the form. Use the same command, replacing <code>field</code> before the revision hash with the companion name. Copy sample always includes a complete module and any recipe CSS, even when collapsed; interactive modules include a client boundary. Example layouts also work without Tailwind.</p>
    </section>
    <FieldExamples />
    <FieldReference />
  </DocumentationPage>;
}
