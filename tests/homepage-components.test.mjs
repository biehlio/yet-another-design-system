import assert from 'node:assert/strict';
import { test } from 'node:test';
import catalog from '../src/lib/catalog.json' with { type: 'json' };
import registry from '../registry.json' with { type: 'json' };
import { buildHomepageComponents, homepageComponents, homepageMetadata } from '../src/lib/homepage-components.ts';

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
