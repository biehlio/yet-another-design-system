'use client';

import { useId, useState } from 'react';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { ExampleFrame } from '@/components/docs/example-frame';
import { PlaygroundChoice } from '@/components/docs/playground-choice';

const layout = { display: 'grid', gap: '1rem', width: '100%', maxWidth: '24rem', minWidth: 0 } as const;
const row = { display: 'flex', alignItems: 'center', gap: '1rem', minWidth: 0 } as const;
const bars = { display: 'grid', gap: '.5rem', flex: 1, minWidth: 0 } as const;
const imports = `'use client';

import { useId, useState } from 'react';
import { Skeleton } from "@/components/ui/yads-skeleton";
`;
const layoutSource = `const layout = { display: 'grid', gap: '1rem', width: '100%', maxWidth: '24rem', minWidth: 0 } as const;
const row = { display: 'flex', alignItems: 'center', gap: '1rem', minWidth: 0 } as const;
const bars = { display: 'grid', gap: '.5rem', flex: 1, minWidth: 0 } as const;`;
const placeholderSource = `<div style={row}>
          <Skeleton style={{ width: 48, height: 48 }} />
          <div style={bars}>
            <Skeleton style={{ width: '100%', maxWidth: 250, height: 16 }} />
            <Skeleton style={{ width: '80%', maxWidth: 200, height: 16 }} />
          </div>
        </div>`;

export function SkeletonPlaceholder() {
  return <div style={row}>
    <Skeleton style={{ width: 48, height: 48 }} />
    <div style={bars}>
      <Skeleton style={{ width: '100%', maxWidth: 250, height: 16 }} />
      <Skeleton style={{ width: '80%', maxWidth: 200, height: 16 }} />
    </div>
  </div>;
}

export function skeletonPlaygroundSource(loading: boolean) {
  return `${imports}
${layoutSource}

export default function ProfilePreview() {
  const id = useId();
  const [loading, setLoading] = useState(${loading});
  return <div style={layout}>
    <section aria-labelledby={id} aria-describedby={\`\${id}-status\`} aria-busy={loading} style={layout}>
      <h3 id={id}>Contributor profile</h3>
      {loading ? ${placeholderSource} : <div><strong>Alex Morgan</strong><p>Maintains the component library.</p></div>}
    </section>
    <p id={\`\${id}-status\`} role="status">{loading ? 'Profile preview pending.' : 'Profile preview ready.'}</p>
    <button type="button" onClick={() => setLoading(current => !current)}>{loading ? 'Show profile' : 'Show placeholders'}</button>
  </div>;
}
`;
}

export function SkeletonLoadingExample({ initialLoading = true, documentationControls = false }: { initialLoading?: boolean; documentationControls?: boolean }) {
  const id = useId();
  const [loading, setLoading] = useState(initialLoading);
  const preview = <div style={layout}>
    <section aria-labelledby={id} aria-describedby={`${id}-status`} aria-busy={loading} style={layout}>
      <h3 id={id}>Contributor profile</h3>
      {loading ? <SkeletonPlaceholder /> : <div><strong>Alex Morgan</strong><p>Maintains the component library.</p></div>}
    </section>
    <p id={`${id}-status`} role="status">{loading ? 'Profile preview pending.' : 'Profile preview ready.'}</p>
    <Button type="button" onClick={() => setLoading(current => !current)}>{loading ? 'Show profile' : 'Show placeholders'}</Button>
  </div>;
  return documentationControls ? <ExampleFrame source={skeletonPlaygroundSource(loading)} preview={preview} controls={<div className="flex flex-wrap items-center gap-4 text-sm">
    <label className="flex flex-wrap items-center gap-2">Preview state
      <PlaygroundChoice label="Preview state" value={loading ? 'loading' : 'ready'} options={[{ value: 'loading', label: 'Loading' }, { value: 'ready', label: 'Ready' }]} onValueChange={value => setLoading(value === 'loading')} />
    </label>
    <Button type="button" variant="ghost" onClick={() => setLoading(true)}>Reset playground</Button>
  </div>} /> : preview;
}

export function SkeletonPlayground() {
  return <section id="skeleton-playground" tabIndex={-1} aria-labelledby="skeleton-playground-title" className="space-y-4">
    <h2 id="skeleton-playground-title" className="text-xl font-semibold"><a href="#skeleton-playground">Usage playground</a></h2>
    <p className="text-sm leading-relaxed">Preview a profile waiting for content, then replace its placeholders with local content. You control the transition; this example makes no request and runs no timer. In an application, use your actual loading state.</p>
    <SkeletonLoadingExample documentationControls />
  </section>;
}

export const compositionSource = `${imports}
${layoutSource}

export default function ProfilePlaceholder() {
  return <div style={layout}>
    ${placeholderSource}
  </div>;
}
`;
export const customizationSource = `${imports}
${layoutSource}

export default function ArticlePlaceholder() {
  return <div style={layout}>
    <style>{\`.articlePlaceholder.articlePlaceholder { width: 100%; height: 8rem; animation: none; }\`}</style>
    <Skeleton className="articlePlaceholder" />
    <Skeleton style={{ width: '70%', height: 20 }} />
    <Skeleton style={{ width: '100%', height: 16 }} />
  </div>;
}
`;

export function SkeletonExamples() {
  return <>
    <section id="skeleton-composition" tabIndex={-1} aria-labelledby="skeleton-composition-title" className="space-y-4">
      <h2 id="skeleton-composition-title" className="text-xl font-semibold"><a href="#skeleton-composition">Composed placeholders</a></h2>
      <p className="text-sm leading-relaxed">Match the shape of the expected content with consumer-defined dimensions. This square 48px portrait and two 16px text bars shrink within their container. Skeleton has no default width or height, avatar mode or text API. Reserve space in your layout to limit shifts when content arrives.</p>
      <ExampleFrame source={compositionSource} preview={<div style={layout}><SkeletonPlaceholder /></div>} />
    </section>
    <section id="skeleton-customization" tabIndex={-1} aria-labelledby="skeleton-customization-title" className="space-y-4">
      <h2 id="skeleton-customization-title" className="text-xl font-semibold"><a href="#skeleton-customization">className customization</a></h2>
      <p className="text-sm leading-relaxed">Size placeholders with style or a scoped class. This recipe keeps theme colors, disables the article block’s pulse and leaves the text bars animated unless reduced motion is requested. No shimmer configuration is needed.</p>
      <ExampleFrame source={customizationSource} preview={<div style={layout}>
        <style>{`.articlePlaceholder.articlePlaceholder { width: 100%; height: 8rem; animation: none; }`}</style>
        <Skeleton className="articlePlaceholder" />
        <Skeleton style={{ width: '70%', height: 20 }} />
        <Skeleton style={{ width: '100%', height: 16 }} />
      </div>} />
    </section>
  </>;
}
