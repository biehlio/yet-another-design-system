'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { componentForHomepageHash, componentsInCategory, homepageCategories, homepageDiscoveryUrl, readHomepageDiscoveryState, searchHomepageComponents, stateForHomepageAnchor, type HomepageDiscoveryState } from '@/lib/homepage-components';
import { Input } from '@/components/ui/input';
import styles from './landing-page.module.css';

export function ComponentDirectory() {
  const [state, setState] = useState<HomepageDiscoveryState>({ category: 'all', query: '' });
  const { category, query } = state;
  const components = searchHomepageComponents(category, query);

  function updateState(next: HomepageDiscoveryState, mode: 'push' | 'replace') {
    const url = homepageDiscoveryUrl(new URL(window.location.href), next);
    if (url.href !== window.location.href) window.history[mode === 'push' ? 'pushState' : 'replaceState'](window.history.state, '', url);
    setState(next);
  }

  useEffect(() => {
    let previousHash = window.location.hash;
    let frame = 0;
    const restore = (revealAnchor: boolean) => {
      const url = new URL(window.location.href);
      const parsed = readHomepageDiscoveryState(url.search);
      const next = revealAnchor ? stateForHomepageAnchor(parsed, url.hash) : parsed;
      if (next !== parsed) window.history.replaceState(window.history.state, '', homepageDiscoveryUrl(url, next));
      setState(next);
      const target = revealAnchor && componentForHomepageHash(url.hash);
      if (target) {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => document.getElementById(target.slug)?.scrollIntoView());
      }
    };
    const navigate = () => {
      const changedHash = window.location.hash !== previousHash;
      previousHash = window.location.hash;
      // Same-hash history restores filters; an old fragment must not reset edits.
      restore(changedHash);
    };
    restore(true);
    window.addEventListener('popstate', navigate);
    window.addEventListener('hashchange', navigate);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('popstate', navigate);
      window.removeEventListener('hashchange', navigate);
    };
  }, []);

  return <section id="components" aria-labelledby="components-title" className={styles.directory}>
    <h2 id="components-title" className="text-2xl font-medium tracking-tight">Components</h2>
    <div className={styles.search}>
      <label htmlFor="homepage-component-search" className="mb-2 block text-sm">Search components</label>
      <Input id="homepage-component-search" type="search" value={query} onChange={event => updateState({ category, query: event.target.value }, 'replace')} placeholder="Name or purpose" />
    </div>
    <div role="group" aria-label="Filter components by purpose" className={styles.filters}>
      {homepageCategories.map(({ id, name }) => <button key={id} type="button" className={styles.filter} aria-pressed={category === id} onClick={() => { if (id !== category) updateState({ category: id, query }, 'push'); }}>
        <span>{name}</span><span className={styles.filterCount}>{componentsInCategory(id).length}</span>
      </button>)}
    </div>
    <div className={styles.resultControls}>
      <p role="status" aria-live="polite" aria-atomic="true" className="text-sm text-muted-foreground">{components.length} {components.length === 1 ? 'component' : 'components'}</p>
      <button type="button" className={styles.filter} onClick={() => { if (category !== 'all' || query !== '') updateState({ category: 'all', query: '' }, 'push'); }}>Clear filters</button>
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
