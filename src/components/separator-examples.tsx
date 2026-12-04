'use client';

import { useState } from 'react';
import { Separator, type SeparatorProps } from '@/components/ui/separator';
import { Button } from '@/components/ui/button';
import { ExampleFrame } from '@/components/docs/example-frame';
import { PlaygroundChoice } from '@/components/docs/playground-choice';

type Orientation = NonNullable<SeparatorProps['orientation']>;
const imports = `'use client';

import { Separator } from "@/components/ui/yads-separator";
`;
const layout = { display: 'grid', gap: '1rem', width: '100%', maxWidth: '24rem', minWidth: 0 } as const;

export function separatorPlaygroundSource(orientation: Orientation, decorative: boolean) {
  return `${imports}
export default function NotesExample() {
  return <div style={{ display: 'flex', flexDirection: '${orientation === 'horizontal' ? 'column' : 'row'}', alignItems: '${orientation === 'horizontal' ? 'stretch' : 'center'}', gap: '1rem', width: '100%', maxWidth: '24rem', minWidth: 0${orientation === 'vertical' ? ", height: '6rem'" : ''} }}>
    <p style={{ margin: 0, minWidth: 0 }}>Design notes</p>
    <Separator orientation="${orientation}" decorative={${decorative}} />
    <p style={{ margin: 0, minWidth: 0 }}>Implementation notes</p>
  </div>;
}
`;
}

export function SeparatorPreview({ orientation = 'horizontal', decorative = true }: Pick<SeparatorProps, 'orientation' | 'decorative'>) {
  return <div style={{ display: 'flex', flexDirection: orientation === 'horizontal' ? 'column' : 'row', alignItems: orientation === 'horizontal' ? 'stretch' : 'center', gap: '1rem', width: '100%', maxWidth: '24rem', minWidth: 0, ...(orientation === 'vertical' ? { height: '6rem' } : {}) }}>
    <p style={{ margin: 0, minWidth: 0 }}>Design notes</p>
    <Separator orientation={orientation} decorative={decorative} />
    <p style={{ margin: 0, minWidth: 0 }}>Implementation notes</p>
  </div>;
}

export function SeparatorPlayground() {
  const [orientation, setOrientation] = useState<Orientation>('horizontal');
  const [decorative, setDecorative] = useState(true);
  return <section id="separator-playground" tabIndex={-1} aria-labelledby="separator-playground-title" className="space-y-4">
    <h2 id="separator-playground-title" className="text-xl font-semibold"><a href="#separator-playground">Usage playground</a></h2>
    <p className="text-sm leading-relaxed">Separate two groups of notes. Change the line’s orientation and whether it adds a semantic boundary. Vertical mode gives the parent an explicit 6rem height; orientation alone does not create layout.</p>
    <ExampleFrame source={separatorPlaygroundSource(orientation, decorative)} preview={<SeparatorPreview orientation={orientation} decorative={decorative} />} controls={<div className="flex flex-wrap items-center gap-4 text-sm">
      <label className="flex flex-wrap items-center gap-2">Orientation
        <PlaygroundChoice label="Orientation" value={orientation} options={[{ value: 'horizontal', label: 'Horizontal' }, { value: 'vertical', label: 'Vertical' }]} onValueChange={setOrientation} />
      </label>
      <label className="flex flex-wrap items-center gap-2">Meaning
        <PlaygroundChoice label="Meaning" value={decorative ? 'decorative' : 'semantic'} options={[{ value: 'decorative', label: 'Decorative' }, { value: 'semantic', label: 'Semantic' }]} onValueChange={value => setDecorative(value === 'decorative')} />
      </label>
      <Button type="button" variant="ghost" onClick={() => { setOrientation('horizontal'); setDecorative(true); }}>Reset playground</Button>
    </div>} />
  </section>;
}

export const compositionSource = `${imports}
export default function LibrarySummary() {
  return <div style={{ display: 'grid', gap: '1rem', width: '100%', maxWidth: '24rem', minWidth: 0 }}>
    <div><h3>Component library</h3><p>Reusable building blocks for the web.</p></div>
    <Separator />
    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', height: '1.25rem' }}>
      <span>Blog</span><Separator orientation="vertical" /><span>Docs</span><Separator orientation="vertical" /><span>Source</span>
    </div>
  </div>;
}
`;
export function SeparatorComposition() {
  return <div style={layout}>
    <div><h3>Component library</h3><p>Reusable building blocks for the web.</p></div>
    <Separator />
    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', height: '1.25rem' }}>
      <span>Blog</span><Separator orientation="vertical" /><span>Docs</span><Separator orientation="vertical" /><span>Source</span>
    </div>
  </div>;
}

export const customizationSource = `${imports}
export default function SectionBoundary() {
  return <div style={{ display: 'grid', gap: '1rem', width: '100%', maxWidth: '24rem', minWidth: 0 }}>
    <style>{\`.sectionBoundary.sectionBoundary { height: 3px; width: 75%; }\`}</style>
    <p>Account details</p>
    <Separator decorative={false} className="sectionBoundary" />
    <p>Notification preferences</p>
  </div>;
}
`;

export function SeparatorExamples() {
  return <>
    <section id="separator-composition" tabIndex={-1} aria-labelledby="separator-composition-title" className="space-y-4">
      <h2 id="separator-composition-title" className="text-xl font-semibold"><a href="#separator-composition">Horizontal and vertical composition</a></h2>
      <p className="text-sm leading-relaxed">A horizontal line spans the available width. Vertical lines use 100% of their parent’s height: this row explicitly sets 1.25rem (20px). A flex row with only automatic height may leave the line with no visible height. Use an explicit parent height or set the Separator’s own height. The text labels below are not links.</p>
      <ExampleFrame source={compositionSource} preview={<SeparatorComposition />} />
    </section>
    <section id="separator-customization" tabIndex={-1} aria-labelledby="separator-customization-title" className="space-y-4">
      <h2 id="separator-customization-title" className="text-xl font-semibold"><a href="#separator-customization">className customization</a></h2>
      <p className="text-sm leading-relaxed">Override dimensions with style or a sufficiently specific class. This 3px, three-quarter-width semantic boundary retains the scoped light/dark color. Margin and surrounding layout belong to the consumer; there are no size or variant props.</p>
      <ExampleFrame source={customizationSource} preview={<div style={layout}>
        <style>{`.sectionBoundary.sectionBoundary { height: 3px; width: 75%; }`}</style>
        <p>Account details</p><Separator decorative={false} className="sectionBoundary" /><p>Notification preferences</p>
      </div>} />
    </section>
  </>;
}
