import assert from 'node:assert/strict';
import { test } from 'node:test';
import catalog from '../src/lib/catalog.json' with { type: 'json' };
import registry from '../registry.json' with { type: 'json' };
import { buildHomepageComponents, componentForHomepageHash, componentsInCategory, homepageCategories, homepageComponents, homepageDiscoveryUrl, homepageMetadata, readHomepageDiscoveryState, searchHomepageComponents, stateForHomepageAnchor } from '../src/lib/homepage-components.ts';

test('homepage components cover every catalog and registry product once, excluding tokens', () => {
  const slugs = homepageComponents.map(component => component.slug).sort();
  assert.equal(slugs.length, catalog.filter(entry => entry.group === 'Components').length);
  assert.deepEqual(slugs, catalog.filter(entry => entry.group === 'Components').map(entry => entry.slug).sort());
  assert.deepEqual(slugs, registry.items.map(item => item.name).sort());
  assert.equal(new Set(slugs).size, slugs.length);
  assert.ok(!slugs.includes('colors'));
  for (const component of homepageComponents) assert.ok(component.purpose.length > 15);
});

test('homepage coverage rejects new or missing products rather than silently whitelisting', () => {
  assert.throws(() => buildHomepageComponents([...catalog, { group: 'Components', name: 'New', slug: 'new' }], homepageMetadata), /Missing homepage component: new/);
  assert.throws(() => buildHomepageComponents(catalog, homepageMetadata.slice(1)), /Missing homepage component: accordion/);
});

test('homepage search matches every name and purpose case-insensitively, without hidden keywords or fuzzy matching', () => {
  for (const component of homepageComponents) {
    assert.ok(searchHomepageComponents('all', component.name.toUpperCase()).some(result => result.slug === component.slug));
    assert.deepEqual(searchHomepageComponents('all', component.purpose.toUpperCase()).map(result => result.slug), [component.slug]);
  }
  assert.deepEqual(searchHomepageComponents('all', '  iNpUt  ').map(result => result.name), ['Input', 'Input Group']);
  for (const query of ['buton', 'dropdown-menu', 'colors', 'zz-no-match']) assert.deepEqual(searchHomepageComponents('all', query), []);
});

test('homepage search combines each category with names and purposes, retaining A–Z and selective overlaps once', () => {
  const cases = [
    ['forms', 'tExT', ['Input', 'Textarea']],
    ['actions', 'TRIGGER', ['Button', 'Dropdown Menu']],
    ['layout-content', 'content', ['Card', 'Separator']],
    ['tabs-accordions', 'CONTENT', ['Accordion', 'Collapsible', 'Tabs']],
    ['dialogs-popups', 'focus', ['Dialog', 'Tooltip']],
    ['feedback', 'STATUS', ['Badge']],
    ['actions', 'choose', []],
    ['all', 'choose', ['Checkbox', 'Native Select', 'Radio Group', 'Select']],
    ['all', 'content', ['Accordion', 'Card', 'Collapsible', 'Popover', 'Separator', 'Skeleton', 'Tabs']],
  ];
  for (const [category, query, names] of cases) assert.deepEqual(searchHomepageComponents(category, query).map(result => result.name), names);
  for (const [query, categories] of [['Button', ['forms', 'actions']], ['Dropdown Menu', ['actions', 'dialogs-popups']], ['Badge', ['feedback', 'layout-content']]]) {
    for (const category of ['all', ...categories]) assert.deepEqual(searchHomepageComponents(category, query).map(result => result.name), [query]);
  }
});

test('homepage Layout & content includes Breadcrumb with a distinct searchable purpose', () => {
  assert.deepEqual(componentsInCategory('layout-content').map(component => component.name), ['Aspect Ratio', 'Avatar', 'Badge', 'Breadcrumb', 'Card', 'Pagination', 'Separator', 'Table']);
  assert.deepEqual(searchHomepageComponents('layout-content', 'hierarchy').map(component => component.name), ['Breadcrumb']);
});

test('homepage whitespace search preserves each full category and fixed membership counts', () => {
  for (const { id } of homepageCategories) {
    const members = componentsInCategory(id);
    for (const query of ['', ' ', '\t\n  ']) assert.deepEqual(searchHomepageComponents(id, query), members);
    searchHomepageComponents(id, 'zz-no-match');
    assert.deepEqual(componentsInCategory(id), members);
  }
});

test('homepage URL state round-trips categories and encoded query text, preserving unrelated parameters and fragments', () => {
  for (const { id } of homepageCategories) {
    for (const query of ['', '  ', '  InPuT  ', 'café ☕ + & = # ? % /']) {
      const original = new URL('https://example.test/?utm=a%20b&tag=one&tag=two&category=invalid&q=old#components');
      const state = { category: id, query };
      const next = homepageDiscoveryUrl(original, state);
      assert.deepEqual(readHomepageDiscoveryState(next.search), state);
      assert.equal(next.pathname, '/');
      assert.equal(next.hash, '#components');
      assert.equal(next.searchParams.get('utm'), 'a b');
      assert.deepEqual(next.searchParams.getAll('tag'), ['one', 'two']);
      assert.equal(next.searchParams.has('category'), id !== 'all');
      assert.equal(next.searchParams.has('q'), query !== '');
      assert.equal(original.searchParams.get('category'), 'invalid', 'Writer does not mutate its input URL');
    }
  }
  const next = homepageDiscoveryUrl(new URL('https://example.test/?category=forms&category=actions&q=old&q=new#%62utton'), { category: 'all', query: '' });
  assert.equal(next.search, '');
  assert.equal(next.hash, '#%62utton');
});

test('homepage URL parsing falls back independently for missing, unknown, duplicate or malformed owned parameters', () => {
  const cases = [
    ['', 'all', ''],
    ['?category=unknown&q=INPUT', 'all', 'INPUT'],
    ['?category=Forms&q=zz-no-match', 'all', 'zz-no-match'],
    ['?category=forms&category=actions&q=input', 'all', 'input'],
    ['?category=forms&q=input&q=button', 'forms', ''],
    ['?category=forms&q=input&%71=button', 'forms', ''],
    ['?category=%zz&q=input', 'all', 'input'],
    ['?category=forms&q=%zz', 'forms', ''],
    ['?category=forms&q=%C3%28', 'forms', ''],
    ['?category=forms&q=%ED%A0%80', 'forms', ''],
    ['?category=%zz&q=%E0%A4%A', 'all', ''],
    ['?category=forms&q', 'forms', ''],
    ['?category=&q=+++', 'all', '   '],
    ['?%63ategory=forms&%71=Input+Group', 'forms', 'Input Group'],
    ['?q=%25%26%3D%2B%23', 'all', '%&=+#'],
    ['?q=zz-no-match', 'all', 'zz-no-match'],
    ['?unrelated=%zz&category=feedback&q=status', 'feedback', 'status'],
  ];
  for (const [search, category, query] of cases) assert.deepEqual(readHomepageDiscoveryState(search), { category, query }, search);
});

test('homepage anchor priority resets only excluded component targets and safely decodes fragments', () => {
  const state = { category: 'forms', query: 'input' };
  for (const hash of ['#input', '#input-group', '#components', '#unknown', '#%E0%A4%A']) assert.equal(stateForHomepageAnchor(state, hash), state);
  for (const hash of ['#button', '#card', '#switch', '#%62utton']) assert.deepEqual(stateForHomepageAnchor(state, hash), { category: 'all', query: '' });
  assert.equal(componentForHomepageHash('#%62utton').slug, 'button');
  assert.equal(componentForHomepageHash('#%E0%A4%A'), undefined);
  assert.equal(componentForHomepageHash('#components'), undefined);
});

test('homepage coverage rejects invalid slugs, duplicate entries and incomplete metadata', () => {
  const first = homepageMetadata[0];
  assert.throws(() => buildHomepageComponents(catalog, [...homepageMetadata, { ...first, slug: 'typo' }]), /Invalid homepage component slug/);
  assert.throws(() => buildHomepageComponents(catalog, [...homepageMetadata, { ...first, slug: 'colors' }]), /Invalid homepage component slug/);
  assert.throws(() => buildHomepageComponents(catalog, [...homepageMetadata, first]), /Duplicate homepage component/);
  assert.throws(() => buildHomepageComponents([...catalog, catalog[1]], homepageMetadata), /Duplicate component catalog slug/);
  for (const replacement of [{ purpose: ' ' }, { categories: [] }, { categories: ['typo'] }, { categories: ['all'] }, { categories: ['forms', 'forms'] }]) {
    assert.throws(() => buildHomepageComponents(catalog, [{ ...first, ...replacement }, ...homepageMetadata.slice(1)]), /Missing homepage purpose|Invalid homepage categories/);
  }
});

test('Collapsible is a single disclosure in Tabs & accordions, distinct from Accordion', () => {
  const component = homepageComponents.find(entry => entry.slug === 'collapsible');
  assert.equal(component.name, 'Collapsible');
  assert.equal(component.purpose, 'Reveal or hide a single section of content.');
  assert.deepEqual(component.categories, ['tabs-accordions']);
  assert.deepEqual(componentsInCategory('tabs-accordions').map(entry => entry.name), ['Accordion', 'Collapsible', 'Tabs']);
});

test('Pagination is discoverable only in Layout & content with an exact purpose', () => {
  const pagination = homepageComponents.find(component => component.slug === 'pagination');
  assert.deepEqual(pagination.categories, ['layout-content']);
  assert.equal(pagination.purpose, 'Navigate between pages of results.');
  assert.deepEqual(componentsInCategory('layout-content').map(component => component.name), ['Aspect Ratio', 'Avatar', 'Badge', 'Breadcrumb', 'Card', 'Pagination', 'Separator', 'Table']);
});


test('Toggle is discoverable in Actions only with a distinct searchable purpose', () => {
  const toggle = homepageComponents.find(component => component.slug === 'toggle');
  assert.deepEqual(toggle.categories, ['actions']);
  assert.equal(toggle.purpose, 'Keep an action pressed or unpressed.');
  assert.deepEqual(componentsInCategory('actions').map(component => component.name), ['Button', 'Dropdown Menu', 'Toggle', 'Toggle Group']);
  assert.deepEqual(searchHomepageComponents('actions', 'pressed').map(component => component.name), ['Toggle']);
  assert.deepEqual(searchHomepageComponents('forms', 'Toggle'), []);
});

test('Toggle Group is Actions only without changing other category membership', () => {
  const component = homepageComponents.find(entry => entry.slug === 'toggle-group');
  assert.deepEqual(component.categories, ['actions']);
  assert.equal(component.purpose, 'Select one or several persistent actions together.');
  assert.deepEqual(searchHomepageComponents('actions', 'several').map(entry => entry.slug), ['toggle-group']);
  for (const { id } of homepageCategories.filter(entry => !['all', 'actions'].includes(entry.id))) {
    assert.ok(!componentsInCategory(id).some(entry => entry.slug === 'toggle-group'));
  }
});

test('Aspect Ratio is Layout & content only with a distinct searchable purpose', () => {
  const component = homepageComponents.find(entry => entry.slug === 'aspect-ratio');
  assert.deepEqual(component.categories, ['layout-content']);
  assert.equal(component.purpose, 'Reserve a width-based frame for media.');
  assert.deepEqual(searchHomepageComponents('layout-content', 'width-based').map(entry => entry.slug), ['aspect-ratio']);
  for (const { id } of homepageCategories.filter(entry => !['all', 'layout-content'].includes(entry.id))) {
    assert.ok(!componentsInCategory(id).some(entry => entry.slug === 'aspect-ratio'));
  }
});
