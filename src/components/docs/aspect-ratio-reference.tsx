import styles from './documentation-page.module.css';

const props = [
  ['ratio', 'number', '1', 'Width divided by height. Supply a positive finite number, e.g. 16 / 9, 3 / 4 or 1.4. Zero, negative, NaN and Infinity are unsupported. No runtime validation or clamping is added; validate user input before passing it.'],
  ['children', 'ReactNode', 'Not set', 'Ordinary media or content. No image sizing, cropping, alt text, player controls or responsive source selection is supplied.'],
  ['asChild', 'boolean', 'false', 'Replaces the inner div with one child forwarding props/ref. The outer sizing div is retained. Default ref type remains HTMLDivElement, not polymorphic inference.'],
  ['className / style', 'string / CSSProperties', 'Not set', 'Applied to the inner element, not the sizing wrapper. Radix enforces absolute positioning and zero top/right/bottom/left after your style. Set width/maxWidth on a parent; do not override the inner positioning, margins or dimensions to size the frame.'],
  ['ref', 'React.Ref<HTMLDivElement>', 'Not set', 'Targets the inner absolutely positioned div by default, never the outer wrapper. It is not focusable unless you add tabIndex.'],
  ['id / title / aria-* / data-* / events', 'Native div attributes', 'Not set', 'Forwarded to the inner element. No role, accessible name, keyboard handling or tab stop is added automatically.'],
] as const;
export function AspectRatioReference() {
  return <>
    <section id="aspect-ratio-accessibility" tabIndex={-1} aria-labelledby="aspect-ratio-accessibility-title" className={`${styles.reference} space-y-4`}>
      <h2 id="aspect-ratio-accessibility-title" className="text-xl font-semibold"><a href="#aspect-ratio-accessibility">Accessibility</a></h2>
      <ul>
        <li><strong>Layout only.</strong> Aspect Ratio is not interactive and adds no role, accessible name or focus behavior. Children keep their native semantics. Do not make every frame a tab stop; the focusable customization frame only demonstrates ref forwarding.</li>
        <li><strong>Author the media meaning.</strong> Give informative images meaningful alt text; redundant decorative images use <code>alt=&quot;&quot;</code>. Author a video’s accessible name, controls, captions and transcript. Aspect Ratio does not infer these from the media or reserve space before its parent has width.</li>
        <li><strong>Keep content and focus visible.</strong> The primitive does not set overflow:hidden or crop images. Consumer object-fit:cover intentionally crops the image; contain preserves it. Do not clip child focus rings. Fixed ratios are unsuitable for unbounded text; check narrow widths, translated content and zoom or use natural flow.</li>
        <li><strong>Use ordinary keyboard behavior.</strong> Tab reaches the native Save chart button; Enter and Space toggle its local pressed state. The frame adds no keyboard shortcuts, selection or form integration.</li>
      </ul>
      <p>No color, surface, border radius, font, animation or theme is installed. Square geometry comes from the unstyled rectangular container. Typography and light/dark contrast belong to consumer content; the docs inherit YADS typography, not the registry primitive. No Tailwind, reset, theme provider, global CSS or font dependency is needed. Reduced motion requires no special handling because the primitive adds no motion.</p>
    </section>
    <section id="aspect-ratio-api" tabIndex={-1} aria-labelledby="aspect-ratio-api-title" className={`${styles.reference} space-y-4`}>
      <h2 id="aspect-ratio-api-title" className="text-xl font-semibold"><a href="#aspect-ratio-api">API reference</a></h2>
      <p>Import <code>{'{ AspectRatio, type AspectRatioProps }'}</code> from <code>@/components/ui/yads-aspect-ratio</code>. Props preserve Radix Aspect Ratio 1.2.1 and native div attributes. ratio is the only layout-specific prop; there are no size or visual variants.</p>
      <p className="text-xs">On narrow screens, focus the table and scroll horizontally to read all columns.</p>
      <div className={styles.tableScroll} role="region" aria-label="Aspect Ratio props" tabIndex={0}>
        <table><caption>AspectRatio props</caption><thead><tr><th scope="col">Prop</th><th scope="col">Type</th><th scope="col">Default</th><th scope="col">Description</th></tr></thead><tbody>{props.map(([name, type, fallback, description]) => <tr key={name}><th scope="row"><code>{name}</code></th><td><code>{type}</code></td><td><code>{fallback}</code></td><td>{description}</td></tr>)}</tbody></table>
      </div>
      <h3 className="text-base font-semibold">Actual layout and ref target</h3>
      <p>Radix renders an outer div with <code>data-radix-aspect-ratio-wrapper</code>, position:relative, width:100% and padding-bottom:100/ratio%. It contains the absolutely positioned inner div. The parent must provide a usable width; height alone does not size the frame. The wrapper reserves height from that width and updates naturally on parent resizing or ratio changes. The wrapper is an implementation detail, not the native props/ref target. In flex/grid layouts give the external parent min-width:0 as needed. No Next Image, external image service or responsive-media framework is required.</p>
      <h3 className="text-base font-semibold">Playground defaults</h3>
      <p>Reset restores 16:9, full available width capped at 480px, and contain. Compact width is 240px capped at 100%. Custom starts at 1.4 (7:5); incomplete or invalid edits preserve the last valid ratio. These controls are documentation choices, not additional primitive props. Extremely small positive ratios can produce very tall frames; finite positive values remain the caller’s layout responsibility.</p>
    </section>
  </>;
}
