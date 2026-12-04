import { BadgeExamples, BadgePlayground } from '@/components/badge-examples';
import { DocumentationPage } from '@/components/docs/documentation-page';
import { badgeSections } from '@/components/docs/badge-sections';
import { BadgeReference } from '@/components/docs/badge-reference';
import { ShowcaseInstall } from '@/components/showcase-install';
import styles from '@/components/docs/documentation-page.module.css';

const revision = `https://github.com/biehlio/yet-another-design-system/blob/${process.env.YADS_REGISTRY_REVISION}`;
const source = `${revision}/src/components/ui`;

export function BadgeShowcase() {
  return <DocumentationPage id="badge" sections={badgeSections}>
    <header id="badge-introduction" tabIndex={-1} className="space-y-4">
      <p className="text-xs uppercase tracking-widest">Components / Badge</p>
      <h1 id="badge-title" className="text-5xl font-bold tracking-tight"><a href="#badge-introduction">Badge</a></h1>
      <p className="leading-relaxed">A compact, square, monospaced label for a status, category or count. Static text by default, with optional decorative icons and native link composition.</p>
      <nav aria-label="Badge resources" className={styles.resources}>
        <a href={`${revision}/README.md#storybook-reference`}>Storybook setup</a>
        <a href={`${source}/badge.tsx`}>Component source</a>
        <a href={`${source}/badge.module.css`}>Style source</a>
        <a href="https://ui.shadcn.com/docs/components/badge">shadcn reference</a>
      </nav>
      <p className="text-xs leading-relaxed">Storybook runs locally or as a separately hosted build; no hosted Storybook is configured. Source and setup links match the install revision.</p>
    </header>
    <BadgePlayground />
    <section id="badge-installation" tabIndex={-1} aria-label="Installation" className="space-y-4">
      <ShowcaseInstall item="badge" heading={<a href="#badge-installation">Installation</a>} />
      <p className="text-sm leading-relaxed">This revision-pinned command installs <code>yads-badge</code>, its scoped stylesheet, Radix Slot 1.5.0 and JetBrains Mono. Import <code>{'{ Badge }'}</code> from <code>@/components/ui/yads-badge</code> (adjust your alias). No Tailwind, reset, global CSS, provider or other YADS primitive is required. Light is the default; the nearest explicit .light or .dark boundary selects scoped colors.</p>
      <p className="text-sm leading-relaxed">Copy sample copies a complete React module, including icon markup, layout and recipe CSS, even when collapsed. All samples need only this registry item. Playground controls are documentation controls, not additional Badge props.</p>
    </section>
    <BadgeExamples />
    <BadgeReference />
  </DocumentationPage>;
}
