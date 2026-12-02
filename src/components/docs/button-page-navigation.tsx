'use client';

import { useEffect, useRef, useState } from 'react';
import styles from './button-page.module.css';

const sections = [
  ['button-introduction', 'Introduction'],
  ['button-playground', 'Usage playground'],
  ['button-installation', 'Installation'],
  ['button-variants', 'Variants'],
  ['button-sizes', 'Sizes'],
  ['button-icons', 'Leading and trailing icons'],
  ['button-icon-only', 'Icon only'],
  ['button-full-width', 'Full width'],
  ['button-disabled', 'Disabled'],
  ['loading', 'Static loading'],
  ['loading-action', 'Interactive loading'],
  ['button-links', 'Link composition'],
  ['button-loading-links', 'Pending links'],
  ['button-customization', 'className customization'],
  ['button-composition', 'buttonVariants composition'],
  ['button-accessibility', 'Accessibility'],
  ['button-api', 'API reference'],
] as const;

/** Tracks the section at the reading edge, including fragment loads and passive scrolling. */
export function ButtonPageNavigation() {
  const [active, setActive] = useState<string>(sections[0][0]);
  const menu = useRef<HTMLDetailsElement>(null);
  const summary = useRef<HTMLElement>(null);

  useEffect(() => {
    let frame = 0;
    let cancelled = false;
    const initialHash = window.location.hash;
    const cancelFragmentAlignment = () => { cancelled = true; };
    function update() {
      frame = 0;
      const first = document.getElementById(sections[0][0]);
      if (!first) return;
      // Use the same responsive clearance as native fragment navigation.
      const edge = parseFloat(getComputedStyle(first).scrollMarginTop) + 4;
      let current: string = sections[0][0];
      for (const [id] of sections) {
        if ((document.getElementById(id)?.getBoundingClientRect().top ?? Infinity) <= edge) current = id;
      }
      setActive(current);
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    update();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    window.addEventListener('hashchange', schedule);
    // Hydration/font metrics can move a freshly loaded fragment after the
    // browser's initial scroll. Align once, without undoing reader interaction.
    for (const event of ['wheel', 'touchstart', 'pointerdown', 'keydown']) {
      window.addEventListener(event, cancelFragmentAlignment, { passive: true });
    }
    document.fonts.ready.then(() => {
      if (!cancelled && window.location.hash === initialHash) {
        const id = initialHash.slice(1);
        if (sections.some(([section]) => section === id)) {
          document.getElementById(id)?.scrollIntoView({ block: 'start' });
        }
      }
      if (!cancelled) schedule();
    });
    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      for (const event of ['wheel', 'touchstart', 'pointerdown', 'keydown']) {
        window.removeEventListener(event, cancelFragmentAlignment);
      }
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      window.removeEventListener('hashchange', schedule);
    };
  }, []);

  const links = (mobile: boolean) => (
    <ol>
      {sections.map(([id, label]) => (
        <li key={id}>
          <a
            href={`#${id}`}
            aria-current={active === id ? 'location' : undefined}
            onClick={mobile ? () => {
              if (menu.current) menu.current.open = false;
              document.getElementById(id)?.focus({ preventScroll: true });
            } : undefined}
          >
            {label}
          </a>
        </li>
      ))}
    </ol>
  );

  return <>
    <nav aria-label="Page sections" className={styles.mobileNavigation}>
      <details ref={menu} onKeyDown={(event) => {
        if (event.key === 'Escape' && menu.current?.open) {
          menu.current.open = false;
          summary.current?.focus();
          event.preventDefault();
        }
      }}>
        <summary ref={summary}>On this page <span>{sections.find(([id]) => id === active)?.[1]}</span></summary>
        {links(true)}
      </details>
    </nav>
    <nav aria-label="On this page" className={styles.desktopNavigation}>
      <p>On this page</p>
      {links(false)}
    </nav>
  </>;
}
