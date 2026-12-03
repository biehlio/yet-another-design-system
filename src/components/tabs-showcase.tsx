import { TabsExamples, TabsPlayground } from '@/components/tabs-examples';
import { DocumentationPage } from '@/components/docs/documentation-page';
import { tabsSections } from '@/components/docs/tabs-sections';
import { TabsReference } from '@/components/docs/tabs-reference';
import { ShowcaseInstall } from '@/components/showcase-install';
import styles from '@/components/docs/documentation-page.module.css';

const revision = `https://github.com/biehlio/yet-another-design-system/blob/${process.env.YADS_REGISTRY_REVISION}`;
const source = `${revision}/src/components/ui`;

export function TabsShowcase() {
  return <DocumentationPage id="tabs" sections={tabsSections}>
    <header id="tabs-introduction" tabIndex={-1} className="space-y-4">
      <p className="text-xs uppercase tracking-widest">Components / Tabs</p>
      <h1 id="tabs-title" className="text-5xl font-bold tracking-tight"><a href="#tabs-introduction">Tabs</a></h1>
      <p className="leading-relaxed">One view at a time. Square, monospaced tabs for related panels, with Radix selection, meaningful tab relationships and visible keyboard focus.</p>
      <nav aria-label="Tabs resources" className={styles.resources}>
        <a href={`${revision}/README.md#storybook-reference`}>Storybook setup</a>
        <a href={`${source}/tabs.tsx`}>Component source</a>
        <a href={`${source}/tabs.module.css`}>Style source</a>
        <a href="https://ui.shadcn.com/docs/components/tabs">shadcn reference</a>
        <a href="https://www.radix-ui.com/primitives/docs/components/tabs">Radix behavior</a>
      </nav>
      <p className="text-xs leading-relaxed">Storybook runs locally or as a separate build; no hosted Storybook is configured. Source and setup links match the install revision.</p>
    </header>
    <TabsPlayground />
    <section id="tabs-installation" tabIndex={-1} aria-label="Installation" className="space-y-4">
      <ShowcaseInstall item="tabs" heading={<a href="#tabs-installation" className="underline-offset-4 hover:underline">Installation</a>} />
      <p className="text-sm leading-relaxed">Run this revision-pinned command in a shadcn-configured React project. It installs <code>yads-tabs.tsx</code>, its scoped stylesheet, Radix Tabs and JetBrains Mono. No consumer Tailwind, global reset, theme variables or provider is required. Light is standalone; a containing <code>.dark</code> class selects dark colors.</p>
      <p className="text-sm leading-relaxed">Import <code>{'{ Tabs, TabsList, TabsTrigger, TabsContent }'}</code> from <code>@/components/ui/yads-tabs</code>, adjusting the alias to your project. Copy sample always includes a complete client module and recipe styles, even while collapsed. Samples use inline layout styles, not Tailwind utilities.</p>
      <p className="text-sm leading-relaxed">The account example separately imports YADS Card, Label, Input and Button. Install the <code>card</code>, <code>label</code>, <code>input</code> and <code>button</code> registry items at the same revision by replacing <code>tabs</code> in the command above. The retained draft needs only Label and Input in addition to Tabs. These are example companions, not dependencies of the Tabs primitive.</p>
    </section>
    <TabsExamples />
    <TabsReference />
  </DocumentationPage>;
}
