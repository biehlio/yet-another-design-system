import { CheckboxPlayground } from '@/components/checkbox-playground';
import { CheckboxExamples } from '@/components/checkbox-examples';
import { CheckboxReference } from '@/components/docs/checkbox-reference';
import { CheckboxPageNavigation } from '@/components/docs/checkbox-page-navigation';
import { ShowcaseInstall } from '@/components/showcase-install';
import styles from '@/components/docs/button-page.module.css';

const revision = `https://github.com/biehlio/yet-another-design-system/blob/${process.env.YADS_REGISTRY_REVISION}`;
const source = `${revision}/src/components/ui`;

export function CheckboxShowcase() {
  return <section id="checkbox" aria-labelledby="checkbox-title" className={styles.page}>
    <CheckboxPageNavigation />
    <div className={styles.content}>
      <header id="checkbox-introduction" tabIndex={-1} className="space-y-4">
        <p className="text-xs uppercase tracking-widest">Components / Checkbox</p>
        <h1 id="checkbox-title" className="text-5xl font-bold tracking-tight"><a href="#checkbox-introduction">Checkbox</a></h1>
        <p className="leading-relaxed">An independent choice, clearly marked. A square Checkbox with unchecked, checked and indeterminate states, native form integration and a visible keyboard focus ring.</p>
        <nav aria-label="Checkbox resources" className={styles.resources}>
          <a href={`${revision}/README.md#storybook-reference`}>Storybook setup</a>
          <a href={`${source}/checkbox.tsx`}>Component source</a>
          <a href={`${source}/checkbox.module.css`}>Style source</a>
        </nav>
        <p className="text-xs leading-relaxed">Storybook runs locally or as a separately hosted build; no hosted Storybook is configured. Source and setup links match the install revision.</p>
      </header>
      <CheckboxPlayground />
      <section id="checkbox-installation" tabIndex={-1} aria-label="Installation" className="space-y-4">
        <ShowcaseInstall item="checkbox" heading={<a href="#checkbox-installation" className="underline-offset-4 hover:underline">Installation</a>} />
        <p className="text-sm leading-relaxed">Run this revision-pinned GitHub command in a project configured for shadcn. It installs <code>yads-checkbox</code>, its scoped stylesheet, <code>@radix-ui/react-checkbox</code> and <code>clsx</code>. No separate theme install, Label component or icon package is needed.</p>
        <p className="text-sm leading-relaxed">Import <code>{'{ Checkbox }'}</code> from <code>@/components/ui/yads-checkbox</code> (adjust the alias to your project). Each Copy source includes a complete React module, even when collapsed, with native labels and all recipe CSS. Interactive examples use a client boundary in React Server Component apps.</p>
      </section>
      <CheckboxExamples />
      <CheckboxReference />
    </div>
  </section>;
}
