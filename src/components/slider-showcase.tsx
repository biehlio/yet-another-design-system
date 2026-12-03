import { SliderExamples, SliderPlayground } from '@/components/slider-examples';
import { DocumentationPage } from '@/components/docs/documentation-page';
import { sliderSections } from '@/components/docs/slider-sections';
import { SliderReference } from '@/components/docs/slider-reference';
import { ShowcaseInstall } from '@/components/showcase-install';
import styles from '@/components/docs/documentation-page.module.css';

const revision = `https://github.com/biehlio/yet-another-design-system/blob/${process.env.YADS_REGISTRY_REVISION}`;
const source = `${revision}/src/components/ui`;

export function SliderShowcase() {
  return <DocumentationPage id="slider" sections={sliderSections}>
    <header id="slider-introduction" tabIndex={-1} className="space-y-4">
      <p className="text-xs uppercase tracking-widest">Components / Slider</p>
      <h1 id="slider-title" className="text-5xl font-bold tracking-tight"><a href="#slider-introduction">Slider</a></h1>
      <p className="leading-relaxed">A square, monospaced Radix slider for a value or range. Give every thumb a name, show the current value, and adjust with touch, pointer or keyboard.</p>
      <nav aria-label="Slider resources" className={styles.resources}>
        <a href={`${revision}/README.md#storybook-reference`}>Storybook setup</a>
        <a href={`${source}/slider.tsx`}>Component source</a>
        <a href={`${source}/slider.module.css`}>Style source</a>
      </nav>
      <p className="text-xs leading-relaxed">Storybook is a separate local or hosted build; no hosted Storybook is configured. Source links match the install revision.</p>
    </header>
    <SliderPlayground />
    <section id="slider-installation" tabIndex={-1} aria-label="Installation" className="space-y-4">
      <ShowcaseInstall item="slider" heading={<a href="#slider-installation">Installation</a>} />
      <p className="text-sm leading-relaxed">Run this revision-pinned command in a shadcn-configured project. It installs <code>yads-slider</code>, scoped CSS, <code>@radix-ui/react-slider</code> and pinned JetBrains Mono. Import <code>{'{ Slider }'}</code> from <code>@/components/ui/yads-slider</code>. The primitive needs no site stylesheet, reset, Tailwind, theme provider or other YADS component. A containing <code>.dark</code> class selects dark colors; light is the default.</p>
      <p className="text-sm leading-relaxed">Copy sample returns a complete React module, including a client boundary and recipe CSS, even when collapsed. Sample layout uses basic Tailwind utilities. The form sample also imports Button: install it separately with <code className="break-all">{`pnpm dlx shadcn@4.23.1 add biehlio/yet-another-design-system/button#${process.env.YADS_REGISTRY_REVISION}`}</code>. Visible slider titles use spans with aria-labelledby, not native label htmlFor: Radix thumbs are not labelable inputs.</p>
    </section>
    <SliderExamples />
    <SliderReference />
  </DocumentationPage>;
}
