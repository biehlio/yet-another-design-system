import { ButtonGallery } from '@/components/button-gallery';
import { ButtonLinkExamples } from '@/components/button-link-examples';
import { ButtonPlayground } from '@/components/button-playground';
import { ButtonLoadingExamples } from '@/components/button-loading-examples';
import { ShowcaseInstall } from '@/components/showcase-install';

export function ButtonShowcase() {
  return (
    <section
      id="button"
      aria-labelledby="button-title"
      className="mx-auto min-w-0 max-w-3xl space-y-8"
    >
      <header className="space-y-4">
        <p className="text-xs uppercase tracking-widest">Components / Button</p>
        <h1 id="button-title" className="text-5xl font-bold tracking-tight">
          Button
        </h1>
        <p className="max-w-prose leading-relaxed">
          One action, six variants. A square, monospaced button for the things
          you want people to do next.
        </p>
      </header>
      <ButtonPlayground />
      <section aria-label="Installation" className="space-y-4">
        <ShowcaseInstall item="button" />
        <p className="text-sm leading-relaxed">
          Installs as <code>yads-button</code> with its scoped stylesheet, Radix
          Slot, class-variance-authority and JetBrains Mono. Icons in this
          playground are inline SVG: no icon package or Tailwind utilities
          required.
        </p>
      </section>
      <ButtonGallery />
      <ButtonLoadingExamples />
      <ButtonLinkExamples />
    </section>
  );
}
