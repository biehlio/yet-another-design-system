import { InputExamples, InputPlayground } from '@/components/input-examples';
import { DocumentationPage } from '@/components/docs/documentation-page';
import { inputSections } from '@/components/docs/input-sections';
import { InputReference } from '@/components/docs/input-reference';
import { ShowcaseInstall } from '@/components/showcase-install';
import styles from '@/components/docs/documentation-page.module.css';

const revision = `https://github.com/biehlio/yet-another-design-system/blob/${process.env.YADS_REGISTRY_REVISION}`;
const source = `${revision}/src/components/ui`;

export function InputShowcase() {
  return <DocumentationPage id="input" sections={inputSections}>
    <header id="input-introduction" tabIndex={-1} className="space-y-4">
      <p className="text-xs uppercase tracking-widest">Components / Input</p>
      <h1 id="input-title" className="text-5xl font-bold tracking-tight"><a href="#input-introduction">Input</a></h1>
      <p className="leading-relaxed">A square, monospaced native input. Collect a value with a clear label, keep keyboard focus visible, and explain what needs correcting.</p>
      <nav aria-label="Input resources" className={styles.resources}>
        <a href={`${revision}/README.md#storybook-reference`}>Storybook setup</a>
        <a href={`${source}/input.tsx`}>Component source</a>
        <a href={`${source}/input.module.css`}>Style source</a>
      </nav>
      <p className="text-xs leading-relaxed">Storybook runs locally or as a separately hosted build; no hosted Storybook is configured. Source and setup links match the install revision.</p>
    </header>
    <InputPlayground />
    <section id="input-installation" tabIndex={-1} aria-label="Installation" className="space-y-4">
      <ShowcaseInstall item="input" heading={<a href="#input-installation" className="underline-offset-4 hover:underline">Installation</a>} />
      <p className="text-sm leading-relaxed">Run this revision-pinned command in a project configured for shadcn. It installs <code>yads-input</code>, its scoped stylesheet and JetBrains Mono. Import <code>{'{ Input }'}</code> from <code>@/components/ui/yads-input</code> (adjust the alias to your project). No global CSS, Tailwind utilities, theme install or form library is required.</p>
      <p className="text-sm leading-relaxed">Copy sample includes the complete consumer module and any recipe CSS, even when collapsed. Interactive examples include a client boundary for React Server Component apps. These examples compose the separately installed YADS Label and, for form actions, Button. Input itself does not depend on other primitives.</p>
    </section>
    <InputExamples />
    <InputReference />
  </DocumentationPage>;
}
