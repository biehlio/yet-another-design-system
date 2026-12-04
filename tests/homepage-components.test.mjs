import assert from 'node:assert/strict';
import { test } from 'node:test';
import catalog from '../src/lib/catalog.json' with { type: 'json' };
import registry from '../registry.json' with { type: 'json' };
import { buildHomepageComponents, componentsInCategory, homepageCategories, homepageComponents, homepageMetadata, searchHomepageComponents } from '../src/lib/homepage-components.ts';

test('homepage components cover every catalog and registry product once, excluding tokens', () => {
  const slugs = homepageComponents.map(component => component.slug).sort();
  assert.equal(slugs.length, 27);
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
    ['tabs-accordions', 'CONTENT', ['Accordion', 'Tabs']],
    ['dialogs-popups', 'focus', ['Dialog', 'Tooltip']],
    ['feedback', 'STATUS', ['Badge']],
    ['actions', 'choose', []],
    ['all', 'choose', ['Checkbox', 'Native Select', 'Radio Group', 'Select']],
    ['all', 'content', ['Accordion', 'Card', 'Popover', 'Separator', 'Skeleton', 'Tabs']],
  ];
  for (const [category, query, names] of cases) assert.deepEqual(searchHomepageComponents(category, query).map(result => result.name), names);
  for (const [query, categories] of [['Button', ['forms', 'actions']], ['Dropdown Menu', ['actions', 'dialogs-popups']], ['Badge', ['feedback', 'layout-content']]]) {
    for (const category of ['all', ...categories]) assert.deepEqual(searchHomepageComponents(category, query).map(result => result.name), [query]);
  }
});

test('homepage whitespace search preserves each full category and fixed membership counts', () => {
  for (const { id } of homepageCategories) {
    const members = componentsInCategory(id);
    for (const query of ['', ' ', '\t\n  ']) assert.deepEqual(searchHomepageComponents(id, query), members);
    searchHomepageComponents(id, 'zz-no-match');
    assert.deepEqual(componentsInCategory(id), members);
  }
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
