'use client';

import { useState } from 'react';
import { Badge, type BadgeVariant } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ExampleFrame } from '@/components/docs/example-frame';
import { PlaygroundChoice } from '@/components/docs/playground-choice';

const layout = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '.75rem', width: '100%', minWidth: 0 } as const;
const imports = `import { Badge } from "@/components/ui/yads-badge";`;
const layoutSource = `const layout = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '.75rem', width: '100%', minWidth: 0 } as const;`;
const iconSource = `function CheckIcon() {
  return <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" focusable="false"><path d="m3 8 3 3 7-7" /></svg>;
}`;
function CheckIcon() {
  return <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" focusable="false"><path d="m3 8 3 3 7-7" /></svg>;
}

export function badgePlaygroundSource(label: string, variant: BadgeVariant, icon: boolean) {
  return `${imports}
${icon ? `\n${iconSource}\n` : ''}
export default function BadgeExample() {
  return (
    <Badge variant=${JSON.stringify(variant)}>${icon ? '<CheckIcon />' : ''}{${JSON.stringify(label)}}</Badge>
  );
}
`;
}

export function BadgePlayground() {
  const [label, setLabel] = useState('Published');
  const [variant, setVariant] = useState<BadgeVariant>('default');
  const [icon, setIcon] = useState(false);
  return <section id="badge-playground" tabIndex={-1} aria-labelledby="badge-playground-title" className="space-y-4">
    <h2 id="badge-playground-title" className="text-xl font-semibold"><a href="#badge-playground">Usage playground</a></h2>
    <p className="text-sm leading-relaxed">Choose an appearance and write a short, meaningful label. Appearance does not supply a status name or announce changes. Reset restores Published, default and no icon.</p>
    <ExampleFrame source={badgePlaygroundSource(label, variant, icon)} preview={<Badge variant={variant} data-badge-preview>{icon && <CheckIcon />}{label}</Badge>}
      controls={<div className="flex flex-wrap items-center gap-4 text-sm">
        <label className="flex min-w-0 flex-wrap items-center gap-2">Label<input className="min-w-0 max-w-full border border-border bg-background p-2" value={label} onChange={event => setLabel(event.target.value)} /></label>
        <label className="flex flex-wrap items-center gap-2">Variant<PlaygroundChoice label="Variant" value={variant} options={['default', 'secondary', 'destructive', 'outline'].map(value => ({ value, label: value }))} onValueChange={next => setVariant(next as BadgeVariant)} /></label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={icon} onChange={event => setIcon(event.target.checked)} />Decorative icon</label>
        <Button type="button" variant="ghost" onClick={() => { setLabel('Published'); setVariant('default'); setIcon(false); }}>Reset playground</Button>
      </div>} />
  </section>;
}

export const variantsSource = `${imports}

${layoutSource}

export default function StatusExamples() {
  return <div style={layout}>
    <Badge>Published</Badge>
    <Badge variant="secondary">Draft</Badge>
    <Badge variant="destructive">Failed</Badge>
    <Badge variant="outline">Archived</Badge>
  </div>;
}
`;
export function BadgeVariantsExample() {
  return <div style={layout}><Badge>Published</Badge><Badge variant="secondary">Draft</Badge><Badge variant="destructive">Failed</Badge><Badge variant="outline">Archived</Badge></div>;
}

export const contentSource = `${imports}

${layoutSource}
${iconSource}

export default function ContentExamples() {
  return <div style={layout}>
    <Badge><CheckIcon />Verified</Badge>
    <span>Unread messages: <Badge variant="secondary">8</Badge></span>
    <span>Open issues: <Badge variant="outline">99</Badge></span>
    <span>Results: <Badge variant="secondary">20+</Badge></span>
    <div style={{ width: '12rem', maxWidth: '100%' }}><Badge variant="outline">Awaiting security review from the platform team</Badge></div>
  </div>;
}
`;
export function BadgeContentExample() {
  return <div style={layout}>
    <Badge><CheckIcon />Verified</Badge>
    <span>Unread messages: <Badge variant="secondary">8</Badge></span>
    <span>Open issues: <Badge variant="outline">99</Badge></span>
    <span>Results: <Badge variant="secondary">20+</Badge></span>
    <div style={{ width: '12rem', maxWidth: '100%' }}><Badge variant="outline">Awaiting security review from the platform team</Badge></div>
  </div>;
}

export const linkSource = `${imports}

export default function LinkedCategory() {
  return <div style={{ display: 'grid', gap: '1rem', width: '100%', minWidth: 0 }}>
    <div><Badge asChild variant="outline"><a href="#badge-category">Release notes</a></Badge></div>
    <p id="badge-category" tabIndex={-1}>Release notes category destination in this example.</p>
  </div>;
}
`;
export function BadgeLinkExample() {
  return <div style={{ display: 'grid', gap: '1rem', width: '100%', minWidth: 0 }}>
    <div><Badge asChild variant="outline"><a href="#badge-category">Release notes</a></Badge></div>
    <p id="badge-category" tabIndex={-1}>Release notes category destination in this example.</p>
  </div>;
}
export const customizationSource = `${imports}

export default function CustomBadge() {
  return <>
    <style>{\`.categoryBadge.categoryBadge { padding: .25rem .75rem; border-width: 2px; }\`}</style>
    <Badge variant="outline" className="categoryBadge">Documentation</Badge>
  </>;
}
`;
export function BadgeExamples() {
  return <>
    <section id="badge-variants" tabIndex={-1} aria-labelledby="badge-variants-title" className="space-y-4">
      <h2 id="badge-variants-title" className="text-xl font-semibold"><a href="#badge-variants">Variants</a></h2>
      <p className="text-sm leading-relaxed">Default, secondary, destructive and outline change appearance only. Published, Draft, Failed and Archived carry the meaning in text, not just color. Badge is not an alert or an action button.</p>
      <ExampleFrame source={variantsSource} preview={<BadgeVariantsExample />} />
    </section>
    <section id="badge-content" tabIndex={-1} aria-labelledby="badge-content-title" className="space-y-4">
      <h2 id="badge-content-title" className="text-xl font-semibold"><a href="#badge-content">Icons, counts and long labels</a></h2>
      <p className="text-sm leading-relaxed">Hide decorative icons from assistive technology and keep a visible label. Give counts context with surrounding text; these counts are static examples, not notifications. Long labels wrap, including unbroken words, rather than truncate. No icon library is required.</p>
      <ExampleFrame source={contentSource} preview={<BadgeContentExample />} />
    </section>
    <section id="badge-link" tabIndex={-1} aria-labelledby="badge-link-title" className="space-y-4">
      <h2 id="badge-link-title" className="text-xl font-semibold"><a href="#badge-link">Link composition</a></h2>
      <p className="text-sm leading-relaxed">Use asChild with one direct native anchor. Put href and anchor-specific attributes on the child. The anchor remains a real link: Tab focuses it, Enter follows its href, and a visible ring and underline distinguish it from static labels. This example goes to the local category text below.</p>
      <ExampleFrame source={linkSource} preview={<BadgeLinkExample />} />
    </section>
    <section id="badge-customization" tabIndex={-1} aria-labelledby="badge-customization-title" className="space-y-4">
      <h2 id="badge-customization-title" className="text-xl font-semibold"><a href="#badge-customization">className customization</a></h2>
      <p className="text-sm leading-relaxed">Use ordinary CSS to adjust padding or border width while retaining scoped colors, wrapping and link focus. Inline style also passes through. The copied module includes the full recipe.</p>
      <ExampleFrame source={customizationSource} preview={<><style>{`.categoryBadge.categoryBadge { padding: .25rem .75rem; border-width: 2px; }`}</style><Badge variant="outline" className="categoryBadge">Documentation</Badge></>} />
    </section>
  </>;
}
