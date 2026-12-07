'use client';

import { useRef, useState } from 'react';
import { AspectRatio } from '@/components/ui/aspect-ratio';
import { Button } from '@/components/ui/button';
import { ExampleFrame } from '@/components/docs/example-frame';
import { PlaygroundChoice } from '@/components/docs/playground-choice';

// A local calibration chart, not a network photograph or a simulated video player.
export const aspectRatioChart = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="480" height="320" viewBox="0 0 480 320"><rect width="480" height="320" fill="#e8e4d5"/><rect x="24" y="24" width="136" height="272" fill="#333b3b"/><rect x="184" y="24" width="272" height="124" fill="#dbb52c"/><rect x="184" y="172" width="124" height="124" fill="#798d87"/><rect x="332" y="172" width="124" height="124" fill="#b66e4f"/></svg>')}`;
const imports = `'use client';

import { AspectRatio } from "@/components/ui/yads-aspect-ratio";
`;
export const chartAlt = 'Calibration chart: a tall graphite block beside yellow, sage and terracotta blocks';
const imageStyle = { display: 'block', width: '100%', height: '100%', objectFit: 'contain' as const };
export function aspectRatioPlaygroundSource(ratio: number, compact: boolean, cover: boolean) {
  return `${imports}
export default function ChartExample() {
  return <div style={{ width: '${compact ? '240px' : '100%'}', maxWidth: '${compact ? '100%' : '480px'}', minWidth: 0 }}>
    <AspectRatio ratio={${ratio}} data-ratio-preview>
      {/* Media sizing and cropping are consumer choices, not AspectRatio defaults. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src=${JSON.stringify(aspectRatioChart)} alt=${JSON.stringify(chartAlt)} style={{ display: 'block', width: '100%', height: '100%', objectFit: '${cover ? 'cover' : 'contain'}' }} />
    </AspectRatio>
  </div>;
}
`;
}
export function AspectRatioPlayground() {
  const [preset, setPreset] = useState('wide');
  const [custom, setCustom] = useState('1.4');
  const [customRatio, setCustomRatio] = useState(1.4);
  const [compact, setCompact] = useState(false);
  const [cover, setCover] = useState(false);
  const ratio = preset === 'square' ? 1 : preset === 'wide' ? 16 / 9 : preset === 'portrait' ? 3 / 4 : customRatio;
  const valid = custom.trim() !== '' && Number.isFinite(Number(custom)) && Number(custom) > 0;
  return <section id="aspect-ratio-playground" tabIndex={-1} aria-labelledby="aspect-ratio-playground-title" className="space-y-4">
    <h2 id="aspect-ratio-playground-title" className="text-xl font-semibold"><a href="#aspect-ratio-playground">Usage playground</a></h2>
    <p className="text-sm leading-relaxed">Reserve space from the parent width. Change the ratio and available width, then compare contain (whole chart) with cover (consumer-chosen cropping). Custom ratios must be positive and finite; invalid edits keep the last valid preview. Copy sample preserves the rendered ratio, width and media fit.</p>
    <ExampleFrame source={aspectRatioPlaygroundSource(ratio, compact, cover)} preview={<div style={{ width: compact ? '240px' : '100%', maxWidth: compact ? '100%' : '480px', minWidth: 0 }}>
      <AspectRatio ratio={ratio} data-ratio-preview>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={aspectRatioChart} alt={chartAlt} style={{ ...imageStyle, objectFit: cover ? 'cover' : 'contain' }} />
      </AspectRatio>
    </div>} controls={<div className="flex flex-wrap items-end gap-4 text-sm">
      <div>Ratio<PlaygroundChoice label="Ratio" value={preset} options={['square', 'wide', 'portrait', 'custom']} onValueChange={setPreset} /></div>
      {preset === 'custom' && <div><label htmlFor="aspect-ratio-custom">Custom ratio (width / height)</label><input id="aspect-ratio-custom" type="number" step="any" min="0" value={custom} aria-invalid={!valid} aria-describedby="aspect-ratio-custom-help" onChange={event => { const value = event.target.value; setCustom(value); if (value.trim() && Number.isFinite(Number(value)) && Number(value) > 0) setCustomRatio(Number(value)); }} style={{ display: 'block', width: '9rem', color: 'inherit', background: 'transparent', border: '1px solid currentColor', padding: '.5rem' }} /><p id="aspect-ratio-custom-help">{valid ? 'Positive finite numbers only.' : 'Enter a positive finite number; preview is unchanged.'}</p></div>}
      <div>Parent width<PlaygroundChoice label="Parent width" value={compact ? 'compact' : 'full'} options={['full', 'compact']} onValueChange={value => setCompact(value === 'compact')} /></div>
      <div>Media fit<PlaygroundChoice label="Media fit" value={cover ? 'cover' : 'contain'} options={['contain', 'cover']} onValueChange={value => setCover(value === 'cover')} /></div>
      <Button type="button" variant="ghost" onClick={() => { setPreset('wide'); setCustom('1.4'); setCustomRatio(1.4); setCompact(false); setCover(false); }}>Reset playground</Button>
    </div>} />
  </section>;
}
export const mediaSource = `${imports}
export default function MediaExample() {
  return <div style={{ width: '100%', maxWidth: '320px', minWidth: 0 }}>
    {/* Omitting ratio gives a square. This chart is redundant decoration here. */}
    <AspectRatio data-default-preview>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src=${JSON.stringify(aspectRatioChart)} alt="" style={{ display: 'block', width: '100%', height: '100%', objectFit: 'contain' }} />
    </AspectRatio>
    <p style={{ marginBlock: '1rem 0' }}>Calibration uses graphite, yellow, sage and terracotta reference blocks.</p>
  </div>;
}
`;
export function AspectRatioMediaExample() {
  return <div style={{ width: '100%', maxWidth: '320px', minWidth: 0 }}>
    <AspectRatio data-default-preview>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={aspectRatioChart} alt="" style={imageStyle} />
    </AspectRatio>
    <p style={{ marginBlock: '1rem 0' }}>Calibration uses graphite, yellow, sage and terracotta reference blocks.</p>
  </div>;
}
export const interactionSource = `${imports}
import { useState } from 'react';

export default function ContentExample() {
  const [saved, setSaved] = useState(false);
  return <div style={{ width: '100%', maxWidth: '320px', minWidth: 0 }}>
    <AspectRatio ratio={3 / 4} data-content-preview style={{ display: 'grid', placeItems: 'center' }}>
      <div style={{ padding: '12px', minWidth: 0, textAlign: 'center' }}>
        <h3 style={{ margin: '0 0 16px', fontSize: '1rem' }}>Calibration notes</h3>
        <button type="button" aria-pressed={saved} onClick={() => setSaved(value => !value)} style={{ minHeight: '44px', padding: '8px', font: 'inherit', color: 'inherit', background: 'transparent', border: '1px solid currentColor' }}>Save chart</button>
        <p role="status" style={{ margin: '16px 0 0' }}>{saved ? 'Saved locally.' : 'Not saved.'}</p>
      </div>
    </AspectRatio>
  </div>;
}
`;
export function AspectRatioContentExample() {
  const [saved, setSaved] = useState(false);
  return <div style={{ width: '100%', maxWidth: '320px', minWidth: 0 }}>
    <AspectRatio ratio={3 / 4} data-content-preview style={{ display: 'grid', placeItems: 'center' }}>
      <div style={{ padding: '12px', minWidth: 0, textAlign: 'center' }}>
        <h3 style={{ margin: '0 0 16px', fontSize: '1rem' }}>Calibration notes</h3>
        <button type="button" aria-pressed={saved} onClick={() => setSaved(value => !value)} style={{ minHeight: '44px', padding: '8px', font: 'inherit', color: 'inherit', background: 'transparent', border: '1px solid currentColor' }}>Save chart</button>
        <p role="status" style={{ margin: '16px 0 0' }}>{saved ? 'Saved locally.' : 'Not saved.'}</p>
      </div>
    </AspectRatio>
  </div>;
}
export const customizationSource = `${imports}
import { useRef, useState } from 'react';

export default function CompositionExample() {
  const ref = useRef<HTMLDivElement>(null);
  const [target, setTarget] = useState('Not inspected.');
  return <div style={{ width: '100%', maxWidth: '320px', minWidth: 0 }}>
    <style>{'.chartFrame:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }'}</style>
    <button type="button" style={{ minHeight: '44px', marginBottom: '12px' }} onClick={() => { ref.current?.focus(); setTarget(ref.current?.tagName || 'Missing ref'); }}>Focus frame ref</button>
    <AspectRatio ratio={7 / 5} asChild ref={ref} tabIndex={-1} className="chartFrame" title="Forwarded frame title" style={{ outlineOffset: '2px' }}>
      <div aria-label="Calibration frame" role="group" style={{ display: 'grid', placeItems: 'center' }}>7 : 5</div>
    </AspectRatio>
    <p role="status" style={{ margin: '12px 0 0' }}>Ref target: {target}</p>
  </div>;
}
`;
export function AspectRatioCustomizationExample() {
  const ref = useRef<HTMLDivElement>(null);
  const [target, setTarget] = useState('Not inspected.');
  return <div style={{ width: '100%', maxWidth: '320px', minWidth: 0 }}>
    <style>{'.chartFrame:focus-visible { outline: 2px solid currentColor; outline-offset: 2px; }'}</style>
    <button type="button" style={{ minHeight: '44px', marginBottom: '12px' }} onClick={() => { ref.current?.focus(); setTarget(ref.current?.tagName || 'Missing ref'); }}>Focus frame ref</button>
    <AspectRatio ratio={7 / 5} asChild ref={ref} tabIndex={-1} className="chartFrame" title="Forwarded frame title" style={{ outlineOffset: '2px' }}>
      <div aria-label="Calibration frame" role="group" style={{ display: 'grid', placeItems: 'center' }}>7 : 5</div>
    </AspectRatio>
    <p role="status" style={{ margin: '12px 0 0' }}>Ref target: {target}</p>
  </div>;
}
export function AspectRatioExamples() {
  return <>
    <section id="aspect-ratio-media" tabIndex={-1} aria-labelledby="aspect-ratio-media-title" className="space-y-4">
      <h2 id="aspect-ratio-media-title" className="text-xl font-semibold"><a href="#aspect-ratio-media">Default square and decorative media</a></h2>
      <p className="text-sm leading-relaxed">Omit ratio for 1:1. This decorative chart repeats the nearby text, so it has an empty alt. The playground chart instead conveys information with meaningful alt text. Both fixtures are self-contained. Video works as an ordinary child too: author width/height, controls, captions and any poster yourself; no player is supplied.</p>
      <ExampleFrame source={mediaSource} preview={<AspectRatioMediaExample />} />
    </section>
    <section id="aspect-ratio-content" tabIndex={-1} aria-labelledby="aspect-ratio-content-title" className="space-y-4">
      <h2 id="aspect-ratio-content-title" className="text-xl font-semibold"><a href="#aspect-ratio-content">Interactive content</a></h2>
      <p className="text-sm leading-relaxed">Children keep native interaction and focus. Save chart toggles local state only; nothing is uploaded. Aspect Ratio neither clips nor scrolls content. Choose a ratio with room for your content, language and zoom, or prefer natural document flow for unbounded text.</p>
      <ExampleFrame source={interactionSource} preview={<AspectRatioContentExample />} />
    </section>
    <section id="aspect-ratio-customization" tabIndex={-1} aria-labelledby="aspect-ratio-customization-title" className="space-y-4">
      <h2 id="aspect-ratio-customization-title" className="text-xl font-semibold"><a href="#aspect-ratio-customization">Customization and composition</a></h2>
      <p className="text-sm leading-relaxed">Size the external parent, not the inner ref target. asChild replaces only the inner div with one prop/ref-forwarding child; the sizing wrapper remains. This complete 7:5 recipe focuses the inner div, forwards native props and keeps an unclipped outline. No arbitrary visual variants are added.</p>
      <ExampleFrame source={customizationSource} preview={<AspectRatioCustomizationExample />} />
    </section>
  </>;
}
