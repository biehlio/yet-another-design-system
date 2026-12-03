'use client';

import * as React from 'react';
import * as PopoverPrimitive from '@radix-ui/react-popover';
import '@fontsource-variable/jetbrains-mono';
import styles from './popover.module.css';

const ThemeContext = React.createContext<{
  theme: 'light' | 'dark';
  setTrigger: React.Dispatch<React.SetStateAction<HTMLElement | null>>;
} | null>(null);

export type PopoverProps = React.ComponentProps<typeof PopoverPrimitive.Root>;

function Popover(props: PopoverProps) {
  const [trigger, setTrigger] = React.useState<HTMLElement | null>(null);
  const [theme, setTheme] = React.useState<'light' | 'dark'>('light');
  // Body portals lose scoped ancestors. Observe the trigger's nearest explicit
  // theme, including live changes and light islands within a dark document.
  React.useLayoutEffect(() => {
    const ancestors: HTMLElement[] = [];
    for (let node = trigger; node; node = node.parentElement) ancestors.push(node);
    function update() {
      for (const node of ancestors) {
        const explicit = node.getAttribute('data-theme');
        if (explicit === 'light' || explicit === 'dark') { setTheme(explicit); return; }
        if (node.classList.contains('dark')) { setTheme('dark'); return; }
        if (node.classList.contains('light')) { setTheme('light'); return; }
      }
      setTheme('light');
    }
    update();
    const observer = new MutationObserver(update);
    ancestors.forEach(node => observer.observe(node, { attributes: true, attributeFilter: ['class', 'data-theme'] }));
    return () => observer.disconnect();
  }, [trigger]);
  const context = React.useMemo(() => ({ theme, setTrigger }), [theme]);
  return <ThemeContext.Provider value={context}><PopoverPrimitive.Root {...props} /></ThemeContext.Provider>;
}

const PopoverTrigger = React.forwardRef<
  React.ElementRef<typeof PopoverPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Trigger>
>(({ className, ...props }, ref) => {
  const context = React.useContext(ThemeContext);
  const setTrigger = context?.setTrigger;
  const composedRef = React.useCallback((node: HTMLButtonElement | null) => {
    setTrigger?.(node);
    if (typeof ref === 'function') {
      const cleanup = (ref as React.RefCallback<HTMLButtonElement>)(node);
      if (typeof cleanup === 'function') return () => { setTrigger?.(null); cleanup(); };
    } else if (ref) ref.current = node;
  }, [setTrigger, ref]);
  return <PopoverPrimitive.Trigger {...props} ref={composedRef} data-yads-theme={context?.theme}
    className={[styles.trigger, className].filter(Boolean).join(' ')} />;
});
PopoverTrigger.displayName = 'PopoverTrigger';

const PopoverContent = React.forwardRef<
  React.ElementRef<typeof PopoverPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Content>
>(({ className, sideOffset = 4, collisionPadding = 8, forceMount, ...props }, ref) => {
  const theme = React.useContext(ThemeContext)?.theme;
  return <PopoverPrimitive.Portal forceMount={forceMount}>
    <PopoverPrimitive.Content {...props} forceMount={forceMount} ref={ref} sideOffset={sideOffset} collisionPadding={collisionPadding}
      data-yads-theme={theme} className={[styles.content, theme, className].filter(Boolean).join(' ')} />
  </PopoverPrimitive.Portal>;
});
PopoverContent.displayName = 'PopoverContent';

export { Popover, PopoverTrigger, PopoverContent };
