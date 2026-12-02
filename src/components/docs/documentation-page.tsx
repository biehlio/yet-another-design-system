import type { ReactNode } from 'react';
import { PageNavigation, type PageSection } from './page-navigation';
import styles from './documentation-page.module.css';

/** Stable heading anchors and focusable section targets are supplied by each page. */
export function DocumentationPage({
  id,
  sections,
  children,
}: {
  id: string;
  sections: readonly [PageSection, ...PageSection[]];
  children: ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={styles.page}>
      <PageNavigation sections={sections} />
      <div className={styles.content}>{children}</div>
    </section>
  );
}
