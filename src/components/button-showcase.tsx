import { ButtonComparisons, ButtonCustomization } from '@/components/button-gallery';
import { ButtonLinkExamples } from '@/components/button-link-examples';
import { ButtonPlayground } from '@/components/button-playground';
import { ButtonLoadingExamples } from '@/components/button-loading-examples';
import { ButtonReference } from '@/components/docs/button-reference';
import { ButtonPageNavigation } from '@/components/docs/button-page-navigation';
import { ShowcaseInstall } from '@/components/showcase-install';
import styles from '@/components/docs/button-page.module.css';

const revision = `https://github.com/biehlio/yet-another-design-system/blob/${process.env.YADS_REGISTRY_REVISION}`;
const source = `${revision}/src/components/ui`;

export function ButtonShowcase() {
  return (
    <section id="button" aria-labelledby="button-title" className={styles.page}>
      <ButtonPageNavigation />
      <div className={styles.content}>
        <header id="button-introduction" tabIndex={-1} className="space-y-4">
          <p className="text-xs uppercase tracking-widest">Components / Button</p>
          <h1 id="button-title" className="text-5xl font-bold tracking-tight">
            <a href="#button-introduction">Button</a>
          </h1>
          <p className="leading-relaxed">
            One action, six variants. A square, monospaced button for the things
            you want people to do next. Use a button for actions and a link for
            navigation.
          </p>
          <nav aria-label="Button resources" className={styles.resources}>
            <a href={`${revision}/README.md#storybook-reference`}>Storybook setup</a>
            <a href={`${source}/yads-button-client.tsx`}>Component source</a>
            <a href={`${source}/button.module.css`}>Style source</a>
          </nav>
          <p className="text-xs leading-relaxed">
            Storybook runs locally or as a separately hosted build; no hosted
            Storybook is configured. Source and setup links match the install revision.
          </p>
        </header>
        <ButtonPlayground />
        <section id="button-installation" tabIndex={-1} aria-label="Installation" className="space-y-4">
          <ShowcaseInstall item="button" heading={<a href="#button-installation" className="underline-offset-4 hover:underline">Installation</a>} />
          <p className="text-sm leading-relaxed">
            Run this revision-pinned GitHub command in a project configured for
            shadcn. It installs <code>yads-button</code>, its internal modules and
            scoped stylesheet, Radix Slot, class-variance-authority and JetBrains
            Mono. Import <code>{'{ Button, buttonVariants }'}</code> from{' '}
            <code>@/components/ui/yads-button</code> (adjust the alias to your
            project). No separate theme install is needed.
          </p>
          <p className="text-sm leading-relaxed">
            Each example’s Copy source includes the complete React module,
            even when collapsed. Inline SVG icons and recipe CSS are included:
            no icon package or Tailwind utilities required. Use a client boundary
            for interactive examples in React Server Component apps;
            <code> buttonVariants()</code> also works on the server.
          </p>
        </section>
        <ButtonComparisons />
        <ButtonLoadingExamples />
        <ButtonLinkExamples />
        <ButtonCustomization />
        <ButtonReference />
      </div>
    </section>
  );
}
