import { TextareaPlayground } from '@/components/textarea-playground';
import { DocumentationPage } from '@/components/docs/documentation-page';
import { TextareaExamples } from '@/components/textarea-examples';
import { TextareaReference } from '@/components/docs/textarea-reference';
import { ShowcaseInstall } from '@/components/showcase-install';
import styles from '@/components/docs/documentation-page.module.css';

const revision = `https://github.com/biehlio/yet-another-design-system/blob/${process.env.YADS_REGISTRY_REVISION}`;

const sections = [
  ['textarea-introduction', 'Introduction'],
  ['textarea-playground', 'Usage playground'],
  ['textarea-installation', 'Installation'],
  ['textarea-helper', 'Helper text and errors'],
  ['textarea-form', 'Native form submission'],
  ['textarea-customization', 'className customization'],
  ['textarea-accessibility', 'Accessibility'],
  ['textarea-api', 'API reference'],
] as const;

export function TextareaShowcase() {
  return <DocumentationPage id="textarea" sections={sections}>
    <header id="textarea-introduction" tabIndex={-1} className="space-y-4">
      <p className="text-xs uppercase tracking-widest">Components / Textarea</p>
      <h1 className="text-5xl font-bold tracking-tight"><a href="#textarea-introduction">Textarea</a></h1>
      <p>A native multiline field with square, monospaced styling. Write a message, keep its label visible, and use normal browser form behavior.</p>
      <nav aria-label="Textarea resources" className={styles.resources}>
        <a href={`${revision}/README.md#storybook-reference`}>Storybook setup</a>
        <a href={`${revision}/src/components/ui/textarea.tsx`}>Component source</a>
        <a href={`${revision}/src/components/ui/textarea.module.css`}>Style source</a>
      </nav>
      <p className="text-xs">Storybook runs locally or as a separately hosted build. Resource links match the install revision.</p>
    </header>
    <TextareaPlayground />
    <section id="textarea-installation" tabIndex={-1} aria-label="Installation" className="space-y-4">
      <ShowcaseInstall item="textarea" heading={<a href="#textarea-installation">Installation</a>} />
      <p>Run this revision-pinned command in a project configured for shadcn. It installs yads-textarea, its scoped CSS module and JetBrains Mono. The primitive needs no Tailwind, global theme or form library.</p>
      <p>Import Textarea from <code>@/components/ui/yads-textarea</code>, adjusting the alias as needed. Samples compose separately installed YADS Label and Button, with basic Tailwind layout. Copy sample includes the complete module and any recipe CSS, even while collapsed. Interactive examples include a client boundary for React Server Component apps.</p>
    </section>
    <TextareaExamples />
    <TextareaReference />
  </DocumentationPage>;
}
