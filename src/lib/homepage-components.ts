import catalog from './catalog.json' with { type: 'json' };

// Homepage discovery only; the documentation sidebar continues to use catalog groups.
export const homepageCategories = [
  { id: 'all', name: 'All' },
  { id: 'forms', name: 'Forms' },
  { id: 'actions', name: 'Actions' },
  { id: 'layout-content', name: 'Layout & content' },
  { id: 'tabs-accordions', name: 'Tabs & accordions' },
  { id: 'dialogs-popups', name: 'Dialogs & popups' },
  { id: 'feedback', name: 'Feedback' },
] as const;

export type HomepageCategory = typeof homepageCategories[number]['id'];
type ComponentCategory = Exclude<HomepageCategory, 'all'>;
type DiscoveryMetadata = { slug: string; purpose: string; categories: ComponentCategory[] };
type CatalogEntry = { group: string; name: string; slug: string };

export const homepageMetadata: DiscoveryMetadata[] = [
  { slug: 'accordion', purpose: 'Expand and collapse sections of content.', categories: ['tabs-accordions'] },
  { slug: 'alert', purpose: 'Highlight an important message in context.', categories: ['feedback'] },
  { slug: 'alert-dialog', purpose: 'Ask for confirmation before an important action.', categories: ['dialogs-popups'] },
  { slug: 'avatar', purpose: 'Identify a person with an image or initials.', categories: ['layout-content'] },
  { slug: 'badge', purpose: 'Mark status, counts or categories.', categories: ['layout-content', 'feedback'] },
  { slug: 'button', purpose: 'Trigger an action or follow a link.', categories: ['forms', 'actions'] },
  { slug: 'card', purpose: 'Group related content and actions on a surface.', categories: ['layout-content'] },
  { slug: 'checkbox', purpose: 'Choose one or more independent options.', categories: ['forms'] },
  { slug: 'dialog', purpose: 'Open a focused task above the page.', categories: ['dialogs-popups'] },
  { slug: 'dropdown-menu', purpose: 'Open a menu of actions from a trigger.', categories: ['actions', 'dialogs-popups'] },
  { slug: 'field', purpose: 'Connect a form control with its label and messages.', categories: ['forms'] },
  { slug: 'input', purpose: 'Enter a single line of text.', categories: ['forms'] },
  { slug: 'input-group', purpose: 'Pair an input with addons and actions.', categories: ['forms'] },
  { slug: 'label', purpose: 'Give a form control an accessible name.', categories: ['forms'] },
  { slug: 'native-select', purpose: 'Choose an option with the native browser select.', categories: ['forms'] },
  { slug: 'popover', purpose: 'Show interactive content beside a trigger.', categories: ['dialogs-popups'] },
  { slug: 'progress', purpose: 'Show how far a task has progressed.', categories: ['feedback'] },
  { slug: 'radio-group', purpose: 'Choose one option from a visible set.', categories: ['forms'] },
  { slug: 'select', purpose: 'Choose an option from a custom dropdown.', categories: ['forms'] },
  { slug: 'separator', purpose: 'Visually divide groups of content.', categories: ['layout-content'] },
  { slug: 'skeleton', purpose: 'Reserve space while content is loading.', categories: ['feedback'] },
  { slug: 'slider', purpose: 'Adjust a numeric value along a range.', categories: ['forms'] },
  { slug: 'switch', purpose: 'Turn a setting on or off.', categories: ['forms'] },
  { slug: 'table', purpose: 'Compare structured data in rows and columns.', categories: ['layout-content'] },
  { slug: 'tabs', purpose: 'Switch between related panels of content.', categories: ['tabs-accordions'] },
  { slug: 'textarea', purpose: 'Enter multiple lines of text.', categories: ['forms'] },
  { slug: 'tooltip', purpose: 'Explain a control on hover or keyboard focus.', categories: ['dialogs-popups'] },
];

// Fail the build on catalog drift instead of silently omitting new products.
export function buildHomepageComponents(entries: CatalogEntry[], metadata: DiscoveryMetadata[]) {
  const products = entries.filter(entry => entry.group === 'Components');
  const slugs = new Set(products.map(entry => entry.slug));
  if (slugs.size !== products.length) throw new Error('Duplicate component catalog slug');
  const bySlug = new Map<string, DiscoveryMetadata>();
  const categories = new Set<string>(homepageCategories.filter(category => category.id !== 'all').map(category => category.id));
  for (const entry of metadata) {
    if (!slugs.has(entry.slug)) throw new Error(`Invalid homepage component slug: ${entry.slug}`);
    if (bySlug.has(entry.slug)) throw new Error(`Duplicate homepage component: ${entry.slug}`);
    if (!entry.purpose.trim()) throw new Error(`Missing homepage purpose: ${entry.slug}`);
    if (!entry.categories.length || new Set(entry.categories).size !== entry.categories.length || entry.categories.some(category => !categories.has(category))) {
      throw new Error(`Invalid homepage categories: ${entry.slug}`);
    }
    bySlug.set(entry.slug, entry);
  }
  return products.map(product => {
    const metadata = bySlug.get(product.slug);
    if (!metadata) throw new Error(`Missing homepage component: ${product.slug}`);
    return { ...product, purpose: metadata.purpose, categories: metadata.categories };
  }).sort((a, b) => a.name.localeCompare(b.name, 'en'));
}

export const homepageComponents = buildHomepageComponents(catalog, homepageMetadata);

export function componentsInCategory(category: HomepageCategory) {
  return homepageComponents.filter(component => category === 'all' || component.categories.some(id => id === category));
}

export function searchHomepageComponents(category: HomepageCategory, query: string) {
  const text = query.trim().toLowerCase();
  return componentsInCategory(category).filter(component => component.name.toLowerCase().includes(text) || component.purpose.toLowerCase().includes(text));
}
