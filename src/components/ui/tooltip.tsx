'use client';

import * as React from 'react';
import * as TooltipPrimitive from '@radix-ui/react-tooltip';
import '@fontsource-variable/jetbrains-mono';
import styles from './tooltip.module.css';

const ProviderContext = React.createContext(false);
const ThemeContext = React.createContext<{
  theme: 'light' | 'dark';
  setTrigger: React.Dispatch<React.SetStateAction<HTMLElement | null>>;
} | null>(null);

export type TooltipProviderProps = React.ComponentProps<typeof TooltipPrimitive.Provider>;
export type TooltipProps = React.ComponentProps<typeof TooltipPrimitive.Root>;

function TooltipProvider(props: TooltipProviderProps) {
  return <ProviderContext.Provider value={true}><TooltipPrimitive.Provider {...props} /></ProviderContext.Provider>;
}

function TooltipRoot(props: TooltipProps) {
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
  return <ThemeContext.Provider value={context}><TooltipPrimitive.Root {...props} /></ThemeContext.Provider>;
}

function Tooltip(props: TooltipProps) {
  const provided = React.useContext(ProviderContext);
  return provided ? <TooltipRoot {...props} /> : <TooltipProvider><TooltipRoot {...props} /></TooltipProvider>;
}

const TooltipTrigger = React.forwardRef<
  React.ElementRef<typeof TooltipPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof TooltipPrimitive.Trigger>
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
  return <TooltipPrimitive.Trigger {...props} ref={composedRef} data-yads-theme={context?.theme}
    className={[styles.trigger, className].filter(Boolean).join(' ')} />;
});
TooltipTrigger.displayName = 'TooltipTrigger';

const TooltipContent = React.forwardRef<
  React.ElementRef<typeof TooltipPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof TooltipPrimitive.Content>
>(({ className, sideOffset = 6, collisionPadding = 8, forceMount, ...props }, ref) => {
  const theme = React.useContext(ThemeContext)?.theme;
  return <TooltipPrimitive.Portal forceMount={forceMount}>
    <TooltipPrimitive.Content {...props} forceMount={forceMount} ref={ref} sideOffset={sideOffset} collisionPadding={collisionPadding}
      data-yads-theme={theme} className={[styles.content, className].filter(Boolean).join(' ')} />
  </TooltipPrimitive.Portal>;
});
TooltipContent.displayName = 'TooltipContent';

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider };
