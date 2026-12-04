'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { componentsInCategory, homepageCategories, homepageComponents, searchHomepageComponents, type HomepageCategory } from '@/lib/homepage-components';
import { Input } from '@/components/ui/input';
import styles from './landing-page.module.css';

export function ComponentDirectory() {
  const [category, setCategory] = useState<HomepageCategory>('all');
  const [query, setQuery] = useState('');
  const components = searchHomepageComponents(category, query);

  useEffect(() => {
    // Fragment navigation must still reach legacy links after narrowing the list.
    const revealComponent = () => {
      const slug = window.location.hash.slice(1);
      if (!homepageComponents.some(component => component.slug === slug)) return;
      setCategory('all');
      setQuery('');
      requestAnimationFrame(() => document.getElementById(slug)?.scrollIntoView());
    };
    revealComponent();
    window.addEventListener('hashchange', revealComponent);
    return () => window.removeEventListener('hashchange', revealComponent);
  }, []);

  return <section id="components" aria-labelledby="components-title" className={styles.directory}>
    <h2 id="components-title" className="text-2xl font-medium tracking-tight">Components</h2>
    <div className={styles.search}>
      <label htmlFor="homepage-component-search" className="mb-2 block text-sm">Search components</label>
      <Input id="homepage-component-search" type="search" value={query} onChange={event => setQuery(event.target.value)} placeholder="Name or purpose" />
    </div>
    <div role="group" aria-label="Filter components by purpose" className={styles.filters}>
      {homepageCategories.map(({ id, name }) => <button key={id} type="button" className={styles.filter} aria-pressed={category === id} onClick={() => setCategory(id)}>
        <span>{name}</span><span className={styles.filterCount}>{componentsInCategory(id).length}</span>
      </button>)}
    </div>
    <div className={styles.resultControls}>
      <p role="status" aria-live="polite" aria-atomic="true" className="text-sm text-muted-foreground">{components.length} {components.length === 1 ? 'component' : 'components'}</p>
      <button type="button" className={styles.filter} onClick={() => { setCategory('all'); setQuery(''); }}>Clear filters</button>
    </div>
    {components.length === 0 && <p className={styles.emptyState}>No components match these filters. Try another name or purpose, choose a different category, or use Clear filters to start again.</p>}
    <nav aria-label="Component directory" className={styles.components}>
      {components.map(({ name, slug, purpose }) => <Link id={slug} key={slug} className={styles.componentLink} href={`/${slug}/`}>
        <span className="flex items-center justify-between gap-4 font-medium"><span>{name}</span><span aria-hidden="true">↗</span></span>
        <span className="mt-2 block text-sm text-muted-foreground">{purpose}</span>
      </Link>)}
    </nav>
    <p className="mt-6 text-sm text-muted-foreground">Design tokens: <Link className={styles.resourceLink} href="/colors/">Colors</Link></p>
  </section>;
}
