import styles from './documentation-page.module.css';

const props = [
  ['value / defaultValue', 'number[]', 'Uncontrolled: [min]', 'One thumb per array entry. Use [40] for one value, [20, 80] for a range. Supply ordered, in-bounds step-aligned values. Explicit arrays, including [], are honored. Do not combine controlled and uncontrolled usage.'],
  ['onValueChange / onValueCommit', '(values: number[]) => void', 'Not set', 'Change follows each adjustment; commit reports changed values after pointer release or keyboard adjustment. Controlled consumers update value in onValueChange.'],
  ['min / max / step', 'number', '0 / 100 / 1', 'Linear bounds and step size. Use min < max and a positive step; initial values are the application’s responsibility.'],
  ['minStepsBetweenThumbs', 'number', '0', 'Minimum gap in steps, not raw units: step=10 and minStepsBetweenThumbs=2 requires a gap of 20.'],
  ['preserveThumbOrder', 'boolean', 'false (Radix)', 'False allows crossing and sorts values. True constrains each thumb to its neighbors; useful for stable minimum/maximum roles.'],
  ['disabled', 'boolean', 'false', 'Prevents pointer/keyboard editing and skips Tab. Named disabled sliders still serialize in tested Radix 1.6.1. Not native input exclusion.'],
  ['orientation / dir / inverted', 'horizontal | vertical / ltr | rtl / boolean', 'horizontal / ltr / false', 'Radix direction and orientation semantics; set dir for RTL (or use Radix DirectionProvider). Vertical has a scoped 12rem default height; change it with style or className.'],
  ['name / form', 'string', 'Not set', 'Hidden form inputs: name for single, repeated name[] for ranges. form associates an external form by ID. Unnamed sliders are not serialized.'],
  ['thumbLabels', 'string[]', 'Value; Minimum/Maximum; Value N', 'Names by rendered thumb index. Each provided entry overrides root aria-label AND aria-labelledby on that thumb. Use nonempty, distinct contextual names for ranges.'],
  ['aria-label / aria-labelledby', 'string', 'Not set on root', 'Single thumb inherits root naming unless thumbLabels overrides it. Multiple thumbs use thumbLabels or distinct fallbacks, not a shared root name. Root ARIA remains unchanged.'],
  ['aria-describedby / aria-invalid / aria-valuetext', 'Native ARIA values', 'Not set', 'Also forwarded to every thumb. Application supplies descriptions, errors and value text; no validation or error styling is generated. For different numeric values, prefer native numeric announcements over a shared aria-valuetext.'],
  ['className / style / ref', 'string / CSSProperties / Ref<HTMLSpanElement>', 'Not set', 'Scoped class is preserved. Ref points to Root span, not an input or thumb. Query a role=slider descendant to focus a thumb if needed.'],
] as const;

export function SliderReference() {
  return <>
    <section id="slider-accessibility" tabIndex={-1} aria-labelledby="slider-accessibility-title" className={`${styles.reference} space-y-4`}>
      <h2 id="slider-accessibility-title" className="text-xl font-semibold"><a href="#slider-accessibility">Accessibility</a></h2>
      <ul>
        <li><strong>Name every thumb.</strong> Use a visible title and aria-labelledby for a single thumb. For a range, supply distinct thumbLabels such as “Minimum price” and “Maximum price”; a Root label alone does not name Radix thumbs. Explicit thumbLabels overrides inherited naming, including aria-labelledby. Fallbacks are “Value”, “Minimum”/“Maximum”, or “Value 1”, “Value 2”, etc. Localize them via thumbLabels.</li>
        <li><strong>Show the value and context.</strong> Connect help/error IDs with aria-describedby; YADS forwards them to every thumb. Application-owned aria-invalid only conveys state; Slider does not validate, block submission, generate errors or expose required/readOnly text-input semantics. Include units in visible feedback.</li>
        <li><strong>Keep keyboard access.</strong> Tab reaches enabled thumbs individually; arrow keys adjust one step, Page Up/Down and Shift+arrows ten steps. Home moves the first thumb to min; End moves the last to max, even if another thumb has focus. Bounds, minimum gaps, direction and inversion constrain movement. Vertical Up increases by default. A two-pixel focus outline remains visible in both themes.</li>
        <li><strong>Touch and forms.</strong> The 44px track area and extended thumb hit targets support pointer/touch dragging. Test with your assistive technology: touch screen readers can have slider gesture limitations. Disabled thumbs cannot be edited but named values still submit in tested Radix 1.6.1; filter application serialization or omit the slider when exclusion is needed.</li>
      </ul>
    </section>
    <section id="slider-api" tabIndex={-1} aria-labelledby="slider-api-title" className={`${styles.reference} space-y-4`}>
      <h2 id="slider-api-title" className="text-xl font-semibold"><a href="#slider-api">API reference</a></h2>
      <p>Import <code>{'{ Slider, type SliderProps }'}</code> from <code>@/components/ui/yads-slider</code>. A thin <code>@radix-ui/react-slider</code> Root/Track/Range/Thumb composition; Root span props and events pass through. Fixed children mean children/asChild are excluded. There are no tooltips, field wrappers, validation or nonlinear scales.</p>
      <p className="text-xs">On narrow screens, focus the table and scroll horizontally to read all columns.</p>
      <div className={styles.tableScroll} role="region" aria-label="Slider props" tabIndex={0}>
        <table><caption className="sr-only">Slider props, types, defaults and behavior</caption>
          <thead><tr><th scope="col">Prop</th><th scope="col">Type</th><th scope="col">Default</th><th scope="col">Description</th></tr></thead>
          <tbody>{props.map(([name, type, defaultValue, description]) => <tr key={name}><th scope="row"><code>{name}</code></th><td><code>{type}</code></td><td><code>{defaultValue}</code></td><td>{description}</td></tr>)}</tbody>
        </table>
      </div>
      <h3 className="text-base font-semibold">Form reset and supported props</h3>
      <p>Radix 1.6.1 restores the initial value array on native form reset and calls onValueChange when the value changes. Controlled consumers must accept that update or reset their state themselves. Unlike a native range input, this component is a span with ARIA slider thumbs and hidden form inputs. Root id, data attributes, ARIA and event handlers remain supported; native input constraints and selection methods are not.</p>
      <h3 className="text-base font-semibold">Playground defaults</h3>
      <p>Reset restores one enabled horizontal thumb at 40%, min 0, max 100, step 5. Range starts at 25–75%. These are example choices, not primitive defaults: without value/defaultValue, Slider starts with one thumb at min (0 by default).</p>
    </section>
  </>;
}
