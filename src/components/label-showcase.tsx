import { ExampleFrame } from '@/components/docs/example-frame';
import { LabelPageNavigation } from '@/components/docs/label-page-navigation';
import { ShowcaseInstall } from '@/components/showcase-install';
import { LabelUsage, LabelRequired, LabelCustomization, labelUsageSource, labelRequiredSource, labelCustomizationSource } from '@/components/label-examples';
import styles from '@/components/docs/button-page.module.css';

const revision = `https://github.com/biehlio/yet-another-design-system/blob/${process.env.YADS_REGISTRY_REVISION}`;
const source = `${revision}/src/components/ui`;

export function LabelShowcase() {
  return <section id="label" aria-labelledby="label-title" className={styles.page}>
    <LabelPageNavigation />
    <div className={styles.content}>
      <header id="label-introduction" tabIndex={-1} className="space-y-4">
        <p className="text-xs uppercase tracking-widest">Components / Label</p>
        <h1 id="label-title" className="text-5xl font-bold tracking-tight"><a href="#label-introduction">Label</a></h1>
        <p className="leading-relaxed">A visible name for a form control. Square, monospaced typography with native HTML association: click the label to focus its input.</p>
        <nav aria-label="Label resources" className={styles.resources}>
          <a href={`${revision}/README.md#storybook-reference`}>Storybook setup</a>
          <a href={`${source}/label.tsx`}>Component source</a>
          <a href={`${source}/label.module.css`}>Style source</a>
        </nav>
        <p className="text-xs leading-relaxed">Storybook runs locally or as a separately hosted build; no hosted Storybook is configured. Source and setup links match the install revision.</p>
      </header>
      <section id="label-usage" tabIndex={-1} aria-label="Usage" className="space-y-4">
        <h2 className="text-lg font-semibold"><a href="#label-usage">Usage</a></h2>
        <p>Give the control a unique id and pass that id to htmlFor. Try clicking the label, then type in the input or reach it with Tab. This small native example needs no artificial state controls.</p>
        <ExampleFrame preview={<LabelUsage />} source={labelUsageSource} />
      </section>
      <section id="label-installation" tabIndex={-1} aria-label="Installation" className="space-y-4">
        <ShowcaseInstall item="label" heading={<a href="#label-installation">Installation</a>} />
        <p className="text-sm leading-relaxed">Run this revision-pinned command in a project configured for shadcn. It installs <code>yads-label.tsx</code>, its scoped stylesheet and JetBrains Mono. Import <code>{'{ Label }'}</code> from <code>@/components/ui/yads-label</code> (adjust your alias). No separate theme install, Tailwind or Radix dependency is needed. Add a <code>dark</code> class to an ancestor for dark typography.</p>
        <p className="text-sm leading-relaxed">Copy source includes each complete React module, native input styles and any recipe CSS, even while collapsed. Interactive examples use a client boundary in React Server Component apps.</p>
      </section>
      <section id="label-required" tabIndex={-1} aria-label="Required and helper text" className="space-y-4">
        <h2 className="text-lg font-semibold"><a href="#label-required">Required and helper text</a></h2>
        <p>The visible “(required)” instruction is paired with native required on the input. Helper text belongs to the control through aria-describedby, not to Label. A label alone does not validate a field.</p>
        <ExampleFrame preview={<LabelRequired />} source={labelRequiredSource} />
      </section>
      <section id="label-customization" tabIndex={-1} aria-label="Customization" className="space-y-4">
        <h2 className="text-lg font-semibold"><a href="#label-customization">Customization</a></h2>
        <p>Use className for layout and emphasis without changing the control association. This recipe keeps the inherited light/dark color and needs no utility CSS. Inline style can also override typography or color.</p>
        <ExampleFrame preview={<LabelCustomization />} source={labelCustomizationSource} />
      </section>
      <section id="label-accessibility" tabIndex={-1} aria-label="Accessibility" className={`${styles.reference} space-y-4`}>
        <h2 className="text-lg font-semibold"><a href="#label-accessibility">Accessibility</a></h2>
        <ul>
          <li>Use visible, descriptive text. Match htmlFor to one labelable control’s unique id; useId avoids collisions when examples repeat. Placeholder text is not a label.</li>
          <li>The control receives keyboard focus and input; Label is not a button or an extra tab stop. Preserve the control’s focus ring. Do not put links or buttons inside a label.</li>
          <li>Put required, disabled, aria-invalid and aria-describedby on the control as appropriate. Label has no disabled, checked or loading API. A disabled input stays disabled when its label is clicked.</li>
          <li>This component intentionally uses native label rather than Radix Label: HTML already supplies naming and click-to-focus for native inputs. Native props and ref are preserved without an additional primitive dependency. It does not implement Radix-specific mouse-selection suppression or an asChild API.</li>
        </ul>
      </section>
      <section id="label-api" tabIndex={-1} aria-label="API reference" className={`${styles.reference} space-y-4`}>
        <h2 className="text-lg font-semibold"><a href="#label-api">API reference</a></h2>
        <p><code>Label</code> renders one native <code>&lt;label&gt;</code>. It accepts <code>React.ComponentPropsWithoutRef&lt;&apos;label&apos;&gt;</code> and forwards its ref as <code>HTMLLabelElement</code>. No required custom props or state defaults.</p>
        <div role="region" aria-label="Label API table" tabIndex={0} className={styles.tableScroll}>
          <table><thead><tr><th>Prop</th><th>Type / default</th><th>Purpose</th></tr></thead><tbody>
            <tr><td>htmlFor</td><td>string / unset</td><td>Associates the label with a control id.</td></tr>
            <tr><td>children</td><td>ReactNode / unset</td><td>The visible control name.</td></tr>
            <tr><td>className, style</td><td>string, CSSProperties / unset</td><td>Additional styles; className is merged with the scoped label class.</td></tr>
            <tr><td>ref</td><td>Ref&lt;HTMLLabelElement&gt; / unset</td><td>Access to the rendered label.</td></tr>
            <tr><td>Native attributes</td><td>Native label props / unchanged</td><td>id, title, data-*, aria-* and event handlers are forwarded.</td></tr>
          </tbody></table>
        </div>
      </section>
    </div>
  </section>;
}
