import { AvatarExamples, AvatarPlayground } from '@/components/avatar-examples';
import { DocumentationPage } from '@/components/docs/documentation-page';
import { avatarSections } from '@/components/docs/avatar-sections';
import { AvatarReference } from '@/components/docs/avatar-reference';
import { ShowcaseInstall } from '@/components/showcase-install';
import styles from '@/components/docs/documentation-page.module.css';

const revision = `https://github.com/biehlio/yet-another-design-system/blob/${process.env.YADS_REGISTRY_REVISION}`;
const source = `${revision}/src/components/ui`;

export function AvatarShowcase() {
  return <DocumentationPage id="avatar" sections={avatarSections}>
    <header id="avatar-introduction" tabIndex={-1} className="space-y-4">
      <p className="text-xs uppercase tracking-widest">Components / Avatar</p>
      <h1 id="avatar-title" className="text-5xl font-bold tracking-tight"><a href="#avatar-introduction">Avatar</a></h1>
      <p className="leading-relaxed">Represent a person with a square image and a fallback. Compose identity deliberately so it remains clear when the image is unavailable.</p>
      <nav aria-label="Avatar resources" className={styles.resources}>
        <a href={`${revision}/README.md#storybook-reference`}>Storybook setup</a>
        <a href={`${source}/avatar.tsx`}>Component source</a>
        <a href={`${source}/avatar.module.css`}>Style source</a>
        <a href="https://ui.shadcn.com/docs/components/avatar">shadcn reference</a>
      </nav>
      <p className="text-xs leading-relaxed">Storybook runs locally or as a separately hosted build; no hosted Storybook is configured. Source and setup links match the install revision.</p>
    </header>
    <AvatarPlayground />
    <section id="avatar-installation" tabIndex={-1} aria-label="Installation" className="space-y-4">
      <ShowcaseInstall item="avatar" heading={<a href="#avatar-installation">Installation</a>} />
      <p className="text-sm leading-relaxed">This revision-pinned command installs <code>yads-avatar</code> and its scoped stylesheet, with Radix Avatar and JetBrains Mono. Import <code>{'{ Avatar, AvatarImage, AvatarFallback }'}</code> from <code>@/components/ui/yads-avatar</code> (adjust your alias). The font is installed and imported automatically. No Tailwind, reset, global CSS or theme provider is required. Light is the default; the nearest explicit light/dark boundary wins. See API reference for native @scope browser support.</p>
      <p className="text-sm leading-relaxed">Copy sample copies a complete React module, including layout and recipe CSS, even when collapsed. Samples need only this registry item; interactive modules include a client boundary. Playground controls are documentation controls, not extra Avatar props.</p>
    </section>
    <AvatarExamples />
    <AvatarReference />
  </DocumentationPage>;
}
