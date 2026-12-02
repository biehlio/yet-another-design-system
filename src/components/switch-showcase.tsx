import { DocumentationPage } from '@/components/docs/documentation-page';
import { SwitchPlayground } from '@/components/switch-playground';
import { SwitchReference } from '@/components/docs/switch-reference';
import { SwitchGallery } from '@/components/switch-gallery';
import { SwitchFormExamples } from '@/components/switch-form-examples';
import { ShowcaseInstall } from '@/components/showcase-install';
import styles from '@/components/docs/documentation-page.module.css';

const sections = [
  ['switch-introduction', 'Introduction'],
  ['switch-playground', 'Usage playground'],
  ['switch-installation', 'Installation'],
  ['switch-states', 'State comparison'],
  ['switch-label-description', 'Label and description'],
  ['switch-accessible-name', 'Visually unlabeled'],
  ['switch-label-position', 'Label placement'],
  ['switch-controlled', 'Controlled state'],
  ['switch-uncontrolled', 'Uncontrolled initialization'],
  ['switch-groups', 'Settings groups'],
  ['switch-customization', 'Customization'],
  ['switch-submission', 'Native form submission'],
  ['switch-required', 'Required validation'],
  ['switch-reset-uncontrolled', 'Uncontrolled reset'],
  ['switch-reset-controlled', 'Controlled reset'],
  ['switch-external-form', 'External form association'],
  ['switch-accessibility', 'Accessibility'],
  ['switch-api', 'API reference'],
] as const;
const revision = `https://github.com/biehlio/yet-another-design-system/blob/${process.env.YADS_REGISTRY_REVISION}`;
const source = `${revision}/src/components/ui`;

export function SwitchShowcase() {
  return (
    <DocumentationPage id="switch" sections={sections}>
      <header id="switch-introduction" tabIndex={-1} className="space-y-4">
        <p className="text-xs uppercase tracking-widest">Components / Switch</p>
        <h1 id="switch-title" className="text-5xl font-bold tracking-tight">
          <a href="#switch-introduction">Switch</a>
        </h1>
        <p className="leading-relaxed">
          Turn a setting on or off with a stable label that names the setting
          in either state.
        </p>
        <nav aria-label="Switch resources" className={styles.resources}>
          <a href={`${revision}/README.md#storybook-reference`}>
            Storybook setup
          </a>
          <a href={`${source}/switch.tsx`}>Component source</a>
          <a href={`${source}/switch.module.css`}>Style source</a>
        </nav>
      </header>
      <SwitchPlayground />
      <section
        id="switch-installation"
        tabIndex={-1}
        aria-label="Installation"
        className="space-y-4"
      >
        <ShowcaseInstall
          item="switch"
          heading={
            <a
              href="#switch-installation"
              className="underline-offset-4 hover:underline"
            >
              Installation
            </a>
          }
        />
        <p className="text-sm leading-relaxed">
          Run this revision-pinned GitHub command in a project configured for
          shadcn. It installs <code>yads-switch</code>, its scoped stylesheet,
          Radix Switch and clsx. Import <code>{'{ Switch }'}</code> from{' '}
          <code>@/components/ui/yads-switch</code> (adjust the alias to your
          project). No separate theme install is needed.
        </p>
        <p className="text-sm leading-relaxed">
          Each example’s Copy source includes a complete React module with a client
          boundary, instance-unique IDs and inline layout styles. No Tailwind
          utilities or site CSS are required. Label placement is layout
          composition, not a new component prop. Use <code>checked</code> with{' '}
          <code>onCheckedChange</code> for ongoing state ownership;{' '}
          <code>defaultChecked</code> only initializes an uncontrolled switch.
        </p>
        <p className="text-xs leading-relaxed">
          Storybook runs locally or as a separately hosted build; no hosted
          Storybook is configured. Source and setup links match the install
          revision. Follow Storybook setup above to run the reference locally.
        </p>
      </section>
      <SwitchGallery />
      <SwitchFormExamples />
      <SwitchReference />
    </DocumentationPage>
  );
}
