'use client';

import { useState } from 'react';
import { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, BreadcrumbSeparator, BreadcrumbEllipsis } from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import { ExampleFrame } from '@/components/docs/example-frame';
import { PlaygroundChoice } from '@/components/docs/playground-choice';

const imports = `import { Breadcrumb, BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbPage, BreadcrumbSeparator, BreadcrumbEllipsis } from "@/components/ui/yads-breadcrumb";`;

export function breadcrumbPlaygroundSource(page: string, separator: string) {
  return `${imports}

export default function DocumentationPath() {
  return <div style={{ width: '100%', minWidth: 0 }}>
    <Breadcrumb aria-label="Documentation path">
      <BreadcrumbList>
        <BreadcrumbItem><BreadcrumbLink href="#breadcrumb-root">Home</BreadcrumbLink></BreadcrumbItem>
        <BreadcrumbSeparator>{${JSON.stringify(separator)}}</BreadcrumbSeparator>
        <BreadcrumbItem><BreadcrumbLink href="#breadcrumb-components">Components</BreadcrumbLink></BreadcrumbItem>
        <BreadcrumbSeparator>{${JSON.stringify(separator)}}</BreadcrumbSeparator>
        <BreadcrumbItem><BreadcrumbPage>{${JSON.stringify(page)}}</BreadcrumbPage></BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
    <p id="breadcrumb-root" tabIndex={-1}>Home: the documentation library.</p>
    <p id="breadcrumb-components" tabIndex={-1}>Components: reusable interface primitives.</p>
  </div>;
}
`;
}
export function BreadcrumbPath({ page = 'Breadcrumb', separator = '›', ...props }: { page?: string; separator?: string } & React.ComponentProps<typeof Breadcrumb>) {
  return <div style={{ width: '100%', minWidth: 0 }}>
    <Breadcrumb aria-label="Documentation path" {...props}><BreadcrumbList>
      <BreadcrumbItem><BreadcrumbLink href="#breadcrumb-root">Home</BreadcrumbLink></BreadcrumbItem>
      <BreadcrumbSeparator>{separator}</BreadcrumbSeparator>
      <BreadcrumbItem><BreadcrumbLink href="#breadcrumb-components">Components</BreadcrumbLink></BreadcrumbItem>
      <BreadcrumbSeparator>{separator}</BreadcrumbSeparator>
      <BreadcrumbItem><BreadcrumbPage>{page}</BreadcrumbPage></BreadcrumbItem>
    </BreadcrumbList></Breadcrumb>
    <p id="breadcrumb-root" tabIndex={-1}>Home: the documentation library.</p>
    <p id="breadcrumb-components" tabIndex={-1}>Components: reusable interface primitives.</p>
  </div>;
}
export function BreadcrumbPlayground() {
  const [page, setPage] = useState('Breadcrumb');
  const [separator, setSeparator] = useState('›');
  return <section id="breadcrumb-playground" tabIndex={-1} aria-labelledby="breadcrumb-playground-title" className="space-y-4">
    <h2 id="breadcrumb-playground-title" className="text-xl font-semibold"><a href="#breadcrumb-playground">Usage playground</a></h2>
    <p className="text-sm leading-relaxed">Write the current page and choose a decorative separator. The two native links lead to the local library descriptions below, not invented routes. Reset restores Breadcrumb and the chevron. The application authors every step; no route parsing or automatic truncation is included.</p>
    <ExampleFrame source={breadcrumbPlaygroundSource(page, separator)} preview={<BreadcrumbPath page={page} separator={separator} />} controls={<div className="flex flex-wrap items-center gap-4 text-sm">
      <label className="flex min-w-0 flex-wrap items-center gap-2">Current page<input className="min-w-0 max-w-full border border-border bg-background p-2" value={page} onChange={event => setPage(event.target.value)} /></label>
      <label className="flex flex-wrap items-center gap-2">Separator<PlaygroundChoice label="Separator" value={separator} options={[{ value: '›', label: 'Chevron' }, { value: '/', label: 'Slash' }]} onValueChange={setSeparator} /></label>
      <Button type="button" variant="ghost" onClick={() => { setPage('Breadcrumb'); setSeparator('›'); }}>Reset playground</Button>
    </div>} />
  </section>;
}

export const wrappingSource = `${imports}

export default function LongPath() {
  return <div style={{ width: '100%', maxWidth: '22rem', minWidth: 0 }}>
    <Breadcrumb aria-label="Guide path"><BreadcrumbList>
      <BreadcrumbItem><BreadcrumbLink href="#breadcrumb-guides">Guides and implementation notes</BreadcrumbLink></BreadcrumbItem>
      <BreadcrumbSeparator />
      <BreadcrumbItem><BreadcrumbPage>InternationalizationAndAccessibleNavigationAcrossApplications</BreadcrumbPage></BreadcrumbItem>
    </BreadcrumbList></Breadcrumb>
    <p id="breadcrumb-guides" tabIndex={-1}>Guides: implementation notes for your application.</p>
  </div>;
}
`;
export function BreadcrumbWrapping() {
  return <div style={{ width: '100%', maxWidth: '22rem', minWidth: 0 }}>
    <Breadcrumb aria-label="Guide path"><BreadcrumbList>
      <BreadcrumbItem><BreadcrumbLink href="#breadcrumb-guides">Guides and implementation notes</BreadcrumbLink></BreadcrumbItem>
      <BreadcrumbSeparator />
      <BreadcrumbItem><BreadcrumbPage>InternationalizationAndAccessibleNavigationAcrossApplications</BreadcrumbPage></BreadcrumbItem>
    </BreadcrumbList></Breadcrumb>
    <p id="breadcrumb-guides" tabIndex={-1}>Guides: implementation notes for your application.</p>
  </div>;
}
export const ellipsisSource = `${imports}

export default function ShortenedPath() {
  return <div style={{ width: '100%', minWidth: 0 }}>
    <p>Two intermediate archive levels are omitted from this visual path.</p>
    <Breadcrumb aria-label="Archive path"><BreadcrumbList>
      <BreadcrumbItem><BreadcrumbLink href="#breadcrumb-archive">Archive</BreadcrumbLink></BreadcrumbItem>
      <BreadcrumbSeparator />
      <BreadcrumbItem aria-hidden="true"><BreadcrumbEllipsis /></BreadcrumbItem>
      <BreadcrumbSeparator />
      <BreadcrumbItem><BreadcrumbPage>Release notes</BreadcrumbPage></BreadcrumbItem>
    </BreadcrumbList></Breadcrumb>
    <p id="breadcrumb-archive" tabIndex={-1}>Archive: browse the complete release history.</p>
  </div>;
}
`;
export function BreadcrumbOmission() {
  return <div style={{ width: '100%', minWidth: 0 }}>
    <p>Two intermediate archive levels are omitted from this visual path.</p>
    <Breadcrumb aria-label="Archive path"><BreadcrumbList>
      <BreadcrumbItem><BreadcrumbLink href="#breadcrumb-archive">Archive</BreadcrumbLink></BreadcrumbItem>
      <BreadcrumbSeparator />
      <BreadcrumbItem aria-hidden="true"><BreadcrumbEllipsis /></BreadcrumbItem>
      <BreadcrumbSeparator />
      <BreadcrumbItem><BreadcrumbPage>Release notes</BreadcrumbPage></BreadcrumbItem>
    </BreadcrumbList></Breadcrumb>
    <p id="breadcrumb-archive" tabIndex={-1}>Archive: browse the complete release history.</p>
  </div>;
}
export const customizationSource = `${imports}

export default function SpacedPath() {
  return <div style={{ width: '100%', minWidth: 0 }}>
    <style>{\`.spacedPath.spacedPath { column-gap: 1rem; row-gap: .5rem; }\`}</style>
    <Breadcrumb aria-label="Settings path"><BreadcrumbList className="spacedPath">
      <BreadcrumbItem><BreadcrumbLink href="#breadcrumb-settings">Settings</BreadcrumbLink></BreadcrumbItem>
      <BreadcrumbSeparator>/</BreadcrumbSeparator>
      <BreadcrumbItem><BreadcrumbPage>Profile</BreadcrumbPage></BreadcrumbItem>
    </BreadcrumbList></Breadcrumb>
    <p id="breadcrumb-settings" tabIndex={-1}>Settings: manage your account preferences.</p>
  </div>;
}
`;
export function BreadcrumbCustom() {
  return <div style={{ width: '100%', minWidth: 0 }}>
    <style>{`.spacedPath.spacedPath { column-gap: 1rem; row-gap: .5rem; }`}</style>
    <Breadcrumb aria-label="Settings path"><BreadcrumbList className="spacedPath">
      <BreadcrumbItem><BreadcrumbLink href="#breadcrumb-settings">Settings</BreadcrumbLink></BreadcrumbItem>
      <BreadcrumbSeparator>/</BreadcrumbSeparator>
      <BreadcrumbItem><BreadcrumbPage>Profile</BreadcrumbPage></BreadcrumbItem>
    </BreadcrumbList></Breadcrumb>
    <p id="breadcrumb-settings" tabIndex={-1}>Settings: manage your account preferences.</p>
  </div>;
}
export function BreadcrumbExamples() {
  return <>
    <section id="breadcrumb-wrapping" tabIndex={-1} aria-labelledby="breadcrumb-wrapping-title" className="space-y-4">
      <h2 id="breadcrumb-wrapping-title" className="text-xl font-semibold"><a href="#breadcrumb-wrapping">Long paths and wrapping</a></h2>
      <p className="text-sm leading-relaxed">Lists wrap between steps and long labels break within a step, including unbroken text. This example constrains the available width to 22rem. Nothing is automatically clipped, collapsed or hidden at a breakpoint. Keep the full current-page name readable; avoid fixed heights and overflow clipping.</p>
      <ExampleFrame source={wrappingSource} preview={<BreadcrumbWrapping />} />
    </section>
    <section id="breadcrumb-ellipsis" tabIndex={-1} aria-labelledby="breadcrumb-ellipsis-title" className="space-y-4">
      <h2 id="breadcrumb-ellipsis-title" className="text-xl font-semibold"><a href="#breadcrumb-ellipsis">Optional visual ellipsis</a></h2>
      <p className="text-sm leading-relaxed">Ellipsis is a decorative span inside an aria-hidden item, not a button or a hidden menu. Hide the ellipsis-only item too, so it does not become an empty accessible list step. It does not reveal omitted ancestors. Explain omissions in nearby text when useful, and retain another way to browse the full hierarchy. If you need a disclosure, author a separately labeled real button and accessible menu; never make this aria-hidden marker interactive. No Dropdown Menu dependency is required.</p>
      <ExampleFrame source={ellipsisSource} preview={<BreadcrumbOmission />} />
    </section>
    <section id="breadcrumb-customization" tabIndex={-1} aria-labelledby="breadcrumb-customization-title" className="space-y-4">
      <h2 id="breadcrumb-customization-title" className="text-xl font-semibold"><a href="#breadcrumb-customization">className customization</a></h2>
      <p className="text-sm leading-relaxed">Each part accepts className and style. Adjust list gaps or provide decorative separator text or an aria-hidden SVG while retaining wrapping, scoped colors, link underlines and focus outlines. The copied module includes this complete spacing recipe and its local destination.</p>
      <ExampleFrame source={customizationSource} preview={<BreadcrumbCustom />} />
    </section>
  </>;
}
