import Link from 'next/link';
import { SelectExamples, SelectPlayground } from '@/components/select-examples';
import { DocumentationPage } from '@/components/docs/documentation-page';
import { selectSections } from '@/components/docs/select-sections';
import { SelectReference } from '@/components/docs/select-reference';
import { ShowcaseInstall } from '@/components/showcase-install';
import styles from '@/components/docs/documentation-page.module.css';

const revision = `https://github.com/biehlio/yet-another-design-system/blob/${process.env.YADS_REGISTRY_REVISION}`;
const source = `${revision}/src/components/ui`;

export function SelectShowcase() {
  return <DocumentationPage id="select" sections={selectSections}>
    <header id="select-introduction" tabIndex={-1} className="space-y-4">
      <p className="text-xs uppercase tracking-widest">Components / Select</p>
      <h1 id="select-title" className="text-5xl font-bold tracking-tight"><a href="#select-introduction">Select</a></h1>
      <p className="leading-relaxed">A square, monospaced single-choice popup powered by Radix. Choose from grouped options with keyboard navigation, typeahead and a placeholder.</p>
      <p className="text-sm leading-relaxed">Prefer <Link href="/native-select/" className="underline">Native Select</Link> when native browser behavior suffices, especially for mobile pickers or multiple selection. Select has no search or multiselect.</p>
      <nav aria-label="Select resources" className={styles.resources}>
        <a href={`${revision}/README.md#storybook-reference`}>Storybook setup</a>
        <a href={`${source}/select.tsx`}>Component source</a>
        <a href={`${source}/select.module.css`}>Style source</a>
        <a href="https://www.radix-ui.com/primitives/docs/components/select">Radix behavior</a>
      </nav>
      <p className="text-xs leading-relaxed">Storybook runs locally or as a separately hosted build; no hosted Storybook is configured. Source and setup links match the install revision.</p>
    </header>
    <SelectPlayground />
    <section id="select-installation" tabIndex={-1} aria-label="Installation" className="space-y-4">
      <ShowcaseInstall item="select" heading={<a href="#select-installation" className="underline-offset-4 hover:underline">Installation</a>} />
      <p className="text-sm leading-relaxed">Run this revision-pinned command in a shadcn-configured project. It installs <code>yads-select</code>, its scoped CSS, <code>@radix-ui/react-select@2.4.1</code> and JetBrains Mono 5.3.0. Import from <code>@/components/ui/yads-select</code> (adjust the alias to your project). No Tailwind, reset, global stylesheet, theme provider or other YADS primitive is required.</p>
      <p className="text-sm leading-relaxed">Copy sample includes the full React module, client boundary and any recipe CSS even when collapsed. All examples use ordinary labels and buttons and work without site styles.</p>
    </section>
    <SelectExamples />
    <SelectReference />
  </DocumentationPage>;
}
