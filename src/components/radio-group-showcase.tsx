import { RadioGroupExamples, RadioGroupPlayground } from '@/components/radio-group-examples';
import { DocumentationPage } from '@/components/docs/documentation-page';
import { radioGroupSections } from '@/components/docs/radio-group-sections';
import { RadioGroupReference } from '@/components/docs/radio-group-reference';
import { ShowcaseInstall } from '@/components/showcase-install';
import styles from '@/components/docs/documentation-page.module.css';

const revision = `https://github.com/biehlio/yet-another-design-system/blob/${process.env.YADS_REGISTRY_REVISION}`;
const source = `${revision}/src/components/ui`;
const companionCommand = `pnpm dlx shadcn@4.23.1 add biehlio/yet-another-design-system/label#${process.env.YADS_REGISTRY_REVISION} biehlio/yet-another-design-system/button#${process.env.YADS_REGISTRY_REVISION}`;

export function RadioGroupShowcase() {
  return <DocumentationPage id="radio-group" sections={radioGroupSections}>
    <header id="radio-group-introduction" tabIndex={-1} className="space-y-4">
      <p className="text-xs uppercase tracking-widest">Components / Radio Group</p>
      <h1 id="radio-group-title" className="text-5xl font-bold tracking-tight"><a href="#radio-group-introduction">Radio Group</a></h1>
      <p className="leading-relaxed">One choice from a set. A monospaced Radix radio group with a circular dot, clear labels and visible keyboard focus, designed to sit alongside square YADS controls.</p>
      <nav aria-label="Radio Group resources" className={styles.resources}>
        <a href={`${revision}/README.md#storybook-reference`}>Storybook setup</a>
        <a href={`${source}/radio-group.tsx`}>Component source</a>
        <a href={`${source}/radio-group.module.css`}>Style source</a>
      </nav>
      <p className="text-xs leading-relaxed">Storybook runs locally or as a separately hosted build; no hosted Storybook is configured. Sources and setup links match the install revision.</p>
    </header>
    <RadioGroupPlayground />
    <section id="radio-group-installation" tabIndex={-1} aria-label="Installation" className="space-y-4">
      <ShowcaseInstall item="radio-group" heading={<a href="#radio-group-installation">Installation</a>} />
      <p className="text-sm leading-relaxed">Run in a project configured for shadcn. This installs yads-radio-group, its scoped stylesheet, @radix-ui/react-radio-group and pinned JetBrains Mono. Import RadioGroup and RadioGroupItem from @/components/ui/yads-radio-group; adjust the alias to your project. The primitive needs no Tailwind, global CSS, reset, theme provider or form library.</p>
      <p className="text-sm leading-relaxed">Samples copy complete React modules and recipe CSS even when collapsed, with client boundaries for React Server Component apps. They use basic Tailwind layout and separately installed YADS Label and Button. Install these companions for the samples (they are not Radio Group dependencies):</p>
      <code className="block break-all border p-3 text-sm">{companionCommand}</code>
    </section>
    <RadioGroupExamples />
    <RadioGroupReference />
  </DocumentationPage>;
}
