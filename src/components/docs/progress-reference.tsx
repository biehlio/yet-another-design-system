import styles from './documentation-page.module.css';

const props = [
  ['value', 'number | null', 'null', 'Known value from 0 through max inclusive. null or omitted means indeterminate. No internal task or timer is started.'],
  ['max', 'number', '100', 'Positive maximum. The minimum is always 0. Use finite numbers for meaningful completion.'],
  ['getValueLabel', '(value: number, max: number) => string', 'Rounded percentage', 'Sets aria-valuetext for known values, not visible text. Not called for indeterminate values.'],
  ['aria-label / aria-labelledby', 'string', 'Not set', 'Supply an accessible name; prefer a visible span connected with aria-labelledby. No name or ID is generated.'],
  ['aria-describedby', 'string', 'Not set', 'Connect persistent context or an explanation of unknown work.'],
  ['className / style', 'string / CSSProperties', 'Not set', 'Forwarded to the root while retaining its scoped class.'],
  ['ref', 'React.Ref<HTMLDivElement>', 'Not set', 'Forwarded to the root div for measurement or inspection, not a focusable input.'],
] as const;

export function ProgressReference() {
  return <>
    <section id="progress-accessibility" tabIndex={-1} aria-labelledby="progress-accessibility-title" className={`${styles.reference} space-y-4`}>
      <h2 id="progress-accessibility-title" className="text-xl font-semibold"><a href="#progress-accessibility">Accessibility</a></h2>
      <ul>
        <li><strong>Name the task.</strong> Use visible text outside the bar and connect it with aria-labelledby, or supply aria-label. Keep labels and descriptions outside the progressbar because its descendants are presentational.</li>
        <li><strong>Distinguish known and unknown work.</strong> Radix supplies role=&quot;progressbar&quot;, aria-valuemin=&quot;0&quot;, aria-valuemax and, for known values, aria-valuenow and rounded percentage aria-valuetext. Customize value text for units. null omits both current value and value text; do not invent a percentage for unknown work.</li>
        <li><strong>Display, not input.</strong> Progress has no keyboard interaction, thumb, disabled or readOnly state and is not in the Tab order by default. Use Slider to let someone select a value. It does not serialize a form field. Native div attributes and events pass through, but adding tabIndex or overriding ARIA does not turn it into a control.</li>
        <li><strong>Explain changes when needed.</strong> Progress is not a live region and does not guarantee announcements of updates or completion. Your application owns task state, errors, cancellation and any separate, appropriately timed status message. Avoid announcing every increment. When applicable, manage aria-busy on the work region, not as an invented Progress behavior.</li>
        <li><strong>Respect reduced motion.</strong> The preference disables fill transitions and the indeterminate animation. A stationary segment remains visible. Keep persistent text explaining unknown work; do not rely only on color or motion.</li>
      </ul>
      <p>Standalone defaults to light; a containing <code>.dark</code> class selects scoped dark colors without a global theme provider.</p>
    </section>
    <section id="progress-api" tabIndex={-1} aria-labelledby="progress-api-title" className={`${styles.reference} space-y-4`}>
      <h2 id="progress-api-title" className="text-xl font-semibold"><a href="#progress-api">API reference</a></h2>
      <p>Import <code>{'{ Progress, type ProgressProps }'}</code> from <code>@/components/ui/yads-progress</code>. Props follow Radix Progress 1.2.1 Root, excluding children and asChild: this wrapper owns one div root and its indicator. It forwards native div attributes, data-*, aria-* and events, plus the root ref. There is no onValueChange, defaultValue, min, disabled or readOnly API.</p>
      <p className="text-xs">On narrow screens, focus the table and scroll horizontally to read all columns.</p>
      <div className={styles.tableScroll} role="region" aria-label="Progress props" tabIndex={0}>
        <table><caption className="sr-only">Progress props, types, defaults and behavior</caption>
          <thead><tr><th scope="col">Prop</th><th scope="col">Type</th><th scope="col">Default</th><th scope="col">Description</th></tr></thead>
          <tbody>{props.map(([name, type, defaultValue, description]) => <tr key={name}><th scope="row"><code>{name}</code></th><td><code>{type}</code></td><td><code>{defaultValue}</code></td><td>{description}</td></tr>)}</tbody>
        </table>
      </div>
      <h3 className="text-base font-semibold">Validation and state attributes</h3>
      <p>Zero produces an empty known fill; value equal to max fills the bar completely. Negative, NaN or above-max values fall back to indeterminate rather than clamping. Invalid max (zero, negative or NaN) falls back to 100; value is validated against that resolved maximum. Radix may log invalid prop diagnostics. Match upstream by using finite values and positive finite maxima: Radix 1.2.1 technically accepts positive Infinity, but infinite ranges do not describe meaningful completion.</p>
      <p>Root and indicator expose data-state (loading, complete or indeterminate), data-max and, only for known values, data-value. The fill uses the same validation as Radix so invalid values never produce a misleading determinate width. Native props can override Radix-generated ARIA; do not override role or value semantics inconsistently.</p>
      <h3 className="text-base font-semibold">Playground defaults and limitations</h3>
      <p>Reset restores value 40 and max 100. Changing the maximum preserves the completion ratio; Advance example adds one tenth of max, or starts at zero from indeterminate. These are local documentation interactions, not real work or network activity. Progress manages neither timing nor task lifecycle.</p>
    </section>
  </>;
}
