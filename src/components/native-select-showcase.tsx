import { NativeSelectExamples, NativeSelectPlayground } from '@/components/native-select-examples';
import { DocumentationPage } from '@/components/docs/documentation-page';
import { nativeSelectSections } from '@/components/docs/native-select-sections';
import { NativeSelectReference } from '@/components/docs/native-select-reference';
import { ShowcaseInstall } from '@/components/showcase-install';
import styles from '@/components/docs/documentation-page.module.css';

const revision = `https://github.com/biehlio/yet-another-design-system/blob/${process.env.YADS_REGISTRY_REVISION}`;
const source = `${revision}/src/components/ui`;

export function NativeSelectShowcase() {
  return <DocumentationPage id="native-select" sections={nativeSelectSections}>
    <header id="native-select-introduction" tabIndex={-1} className="space-y-4">
      <p className="text-xs uppercase tracking-widest">Components / Native Select</p>
      <h1 id="native-select-title" className="text-5xl font-bold tracking-tight"><a href="#native-select-introduction">Native Select</a></h1>
      <p className="leading-relaxed">A square, monospaced native select. Choose from labeled options with native keyboard, form and validation behavior. The browser owns the option popup; OS styling varies.</p>
      <nav aria-label="Native Select resources" className={styles.resources}>
        <a href={`${revision}/README.md#storybook-reference`}>Storybook setup</a>
        <a href={`${source}/native-select.tsx`}>Component source</a>
        <a href={`${source}/native-select.module.css`}>Style source</a>
      </nav>
      <p className="text-xs leading-relaxed">Storybook runs locally or as a separately hosted build; no hosted Storybook is configured. Source and setup links match the install revision.</p>
    </header>
    <NativeSelectPlayground />
    <section id="native-select-installation" tabIndex={-1} aria-label="Installation" className="space-y-4">
      <ShowcaseInstall item="native-select" heading={<a href="#native-select-installation" className="underline-offset-4 hover:underline">Installation</a>} />
      <p className="text-sm leading-relaxed">Run this revision-pinned command in a project configured for shadcn. It installs <code>yads-native-select</code>, its scoped stylesheet and JetBrains Mono. Import <code>{'{ NativeSelect }'}</code> from <code>@/components/ui/yads-native-select</code> (adjust the alias to your project). No global CSS, Tailwind utilities, theme install or form library is required.</p>
      <p className="text-sm leading-relaxed">Copy sample includes the complete consumer module and any recipe CSS, even when collapsed. Interactive examples include a client boundary for React Server Component apps. These examples compose the separately installed YADS Label and, for form actions, Button. Native Select itself does not depend on other primitives. Install the sample companions explicitly at the same revision:</p>
      <code className="block break-all border p-3 text-sm">{`pnpm dlx shadcn@4.23.1 add biehlio/yet-another-design-system/label#${process.env.YADS_REGISTRY_REVISION} biehlio/yet-another-design-system/button#${process.env.YADS_REGISTRY_REVISION}`}</code>
    </section>
    <NativeSelectExamples />
    <NativeSelectReference />
  </DocumentationPage>;
}
