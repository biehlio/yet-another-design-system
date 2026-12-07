import { AspectRatioShowcase } from '@/components/aspect-ratio-showcase';
import { ToggleGroupShowcase } from '@/components/toggle-group-showcase';
import { ToggleShowcase } from '@/components/toggle-showcase';
import { PaginationShowcase } from '@/components/pagination-showcase';
import { BreadcrumbShowcase } from '@/components/breadcrumb-showcase';
import { CollapsibleShowcase } from '@/components/collapsible-showcase';
import { TableShowcase } from '@/components/table-showcase';
import { AvatarShowcase } from '@/components/avatar-showcase';
import { AlertShowcase } from '@/components/alert-showcase';
import { BadgeShowcase } from '@/components/badge-showcase';
import { SeparatorShowcase } from '@/components/separator-showcase';
import { SkeletonShowcase } from '@/components/skeleton-showcase';
import { AlertDialogShowcase } from '@/components/alert-dialog-showcase';
import { ProgressShowcase } from '@/components/progress-showcase';
import { AccordionShowcase } from '@/components/accordion-showcase';
import type { Metadata } from 'next';
import catalog from '@/lib/catalog.json';
import { CardShowcase } from '@/components/card-showcase';
import { SwitchShowcase } from '@/components/switch-showcase';
import { ButtonShowcase } from '@/components/button-showcase';
import { DialogShowcase } from '@/components/dialog-showcase';
import { LabelShowcase } from '@/components/label-showcase';
import { CheckboxShowcase } from '@/components/checkbox-showcase';
import { LandingPage } from '@/components/landing-page';
import { DropdownMenuShowcase } from '@/components/dropdown-menu-showcase';
import { FieldShowcase } from '@/components/field-showcase';
import { InputGroupShowcase } from '@/components/input-group-showcase';
import { InputShowcase } from '@/components/input-showcase';
import { SliderShowcase } from '@/components/slider-showcase';
import { RadioGroupShowcase } from '@/components/radio-group-showcase';
import { SelectShowcase } from '@/components/select-showcase';
import { NativeSelectShowcase } from '@/components/native-select-showcase';
import { TabsShowcase } from '@/components/tabs-showcase';
import { TextareaShowcase } from '@/components/textarea-showcase';
import { PopoverShowcase } from '@/components/popover-showcase';
import { TooltipShowcase } from '@/components/tooltip-showcase';

const showcases = new Map([
  ['aspect-ratio', <AspectRatioShowcase key="aspect-ratio" />],
  ['toggle-group', <ToggleGroupShowcase key="toggle-group" />],
  ['toggle', <ToggleShowcase key="toggle" />],
  ['pagination', <PaginationShowcase key="pagination" />],
  ['breadcrumb', <BreadcrumbShowcase key="breadcrumb" />],
  ['collapsible', <CollapsibleShowcase key="collapsible" />],
  ['table', <TableShowcase key="table" />],
  ['avatar', <AvatarShowcase key="avatar" />],
  ['alert', <AlertShowcase key="alert" />],
  ['badge', <BadgeShowcase key="badge" />],
  ['separator', <SeparatorShowcase key="separator" />],
  ['skeleton', <SkeletonShowcase key="skeleton" />],
  ['alert-dialog', <AlertDialogShowcase key="alert-dialog" />],
  ['progress', <ProgressShowcase key="progress" />],
  ['accordion', <AccordionShowcase key="accordion" />],
  ['button', <ButtonShowcase key="button" />],
  ['card', <CardShowcase key="card" />],
  ['switch', <SwitchShowcase key="switch" />],
  ['dropdown-menu', <DropdownMenuShowcase key="dropdown-menu" />],
  ['dialog', <DialogShowcase key="dialog" />],
  ['label', <LabelShowcase key="label" />],
  ['checkbox', <CheckboxShowcase key="checkbox" />],
  ['field', <FieldShowcase key="field" />],
  ['input-group', <InputGroupShowcase key="input-group" />],
  ['input', <InputShowcase key="input" />],
  ['slider', <SliderShowcase key="slider" />],
  ['radio-group', <RadioGroupShowcase key="radio-group" />],
  ['select', <SelectShowcase key="select" />],
  ['native-select', <NativeSelectShowcase key="native-select" />],
  ['textarea', <TextareaShowcase key="textarea" />],
  ['tabs', <TabsShowcase key="tabs" />],
  ['popover', <PopoverShowcase key="popover" />],
  ['tooltip', <TooltipShowcase key="tooltip" />],
]);

type PageProps = { params: Promise<{ slug?: string[] }> };

// The homepage remains available even when the catalog has no published entries.
export function generateStaticParams() {
  return [{ slug: [] }, ...catalog.map(({ slug }) => ({ slug: [slug] }))];
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const entry = catalog.find(entry => entry.slug === slug?.[0]);
  return {
    title: entry ? `${entry.name} | Yet Another Design System` : 'Yet Another Design System | React components',
    ...(!slug?.length && { description: 'Explore the complete collection of React components with scoped light and dark styles. Install just the primitives you need.' }),
  };
}

export default async function Page({ params }: PageProps) {
  const { slug } = await params;
  if (!slug?.length) return <LandingPage />;
  const entry = catalog.find(entry => entry.slug === slug[0]);
  const showcase = showcases.get(slug[0]);
  return <main id="main-content" className="min-w-0 flex-1 p-6 md:p-12">
    {showcase ?? <section className="mx-auto max-w-3xl space-y-6">
      <h1 className="text-5xl font-bold tracking-tight">{entry?.name ?? 'Catalog'}</h1>
      <p>Warm paper in light mode. Layered graphite and soft ivory in dark mode. A yellow accent connects both.</p>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4" aria-label="Theme colors">
        {['background', 'foreground', 'primary', 'secondary', 'card', 'popover', 'muted', 'accent'].map(token => <div key={token} className="space-y-2">
          <div className="h-24 border border-border" style={{ backgroundColor: `hsl(var(--${token}))` }} />
          <p className="text-sm">{token}</p>
        </div>)}
      </div>
    </section>}
  </main>;
}
