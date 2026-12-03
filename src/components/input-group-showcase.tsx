import { InputGroupExamples, InputGroupPlayground } from '@/components/input-group-examples';
import { DocumentationPage } from '@/components/docs/documentation-page';
import { inputGroupSections } from '@/components/docs/input-group-sections';
import { InputGroupReference } from '@/components/docs/input-group-reference';
import { ShowcaseInstall } from '@/components/showcase-install';
import styles from '@/components/docs/documentation-page.module.css';

const revision = `https://github.com/biehlio/yet-another-design-system/blob/${process.env.YADS_REGISTRY_REVISION}`;
const source = `${revision}/src/components/ui`;

export function InputGroupShowcase() {
  return <DocumentationPage id="input-group" sections={inputGroupSections}>
    <header id="input-group-introduction" tabIndex={-1} className="space-y-4">
      <p className="text-xs uppercase tracking-widest">Components / Input Group</p>
      <h1 id="input-group-title" className="text-5xl font-bold tracking-tight"><a href="#input-group-introduction">Input Group</a></h1>
      <p className="leading-relaxed">Prefix and suffix text, decorative icons and accessible actions around a native input or textarea. Square, monospaced styling with native editing, keyboard and form semantics.</p>
      <nav aria-label="Input Group resources" className={styles.resources}>
        <a href={`${revision}/README.md#storybook-reference`}>Storybook setup</a>
        <a href={`${source}/input-group.tsx`}>Component source</a>
        <a href={`${source}/input-group.module.css`}>Style source</a>
      </nav>
      <p className="text-xs leading-relaxed">Storybook runs locally or as a separately hosted build; no hosted Storybook is configured. Source and setup links match the install revision.</p>
    </header>
    <InputGroupPlayground />
    <section id="input-group-installation" tabIndex={-1} aria-label="Installation" className="space-y-4">
      <ShowcaseInstall item="input-group" heading={<a href="#input-group-installation" className="underline-offset-4 hover:underline">Installation</a>} />
      <p className="text-sm leading-relaxed">Run this revision-pinned command in a shadcn-configured project. It installs <code>yads-input-group</code>, the reused Input and Textarea primitives, all three scoped stylesheets and JetBrains Mono automatically. No Tailwind, reset, global CSS, provider or form library is required.</p>
      <p className="text-sm leading-relaxed">Import the named parts from <code>@/components/ui/yads-input-group</code> (adjust the alias to your project). Every Copy sample button copies a complete React module, including client boundaries, native labels, decorative SVG and any recipe CSS, even when collapsed. No separately installed example dependencies are needed.</p>
    </section>
    <InputGroupExamples />
    <InputGroupReference />
  </DocumentationPage>;
}
