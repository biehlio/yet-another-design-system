'use client';

import * as React from 'react';
import * as SelectPrimitive from '@radix-ui/react-select';
import '@fontsource-variable/jetbrains-mono';
import styles from './select.module.css';

const ThemeContext = React.createContext<{
  theme: 'light' | 'dark';
  setTrigger: React.Dispatch<React.SetStateAction<HTMLElement | null>>;
} | null>(null);

export type SelectProps = React.ComponentProps<typeof SelectPrimitive.Root>;

function Select(props: SelectProps) {
  const [trigger, setTrigger] = React.useState<HTMLElement | null>(null);
  const [theme, setTheme] = React.useState<'light' | 'dark'>('light');
  // A body portal loses scoped ancestors. Track the nearest explicit trigger
  // theme (including local light islands); standalone Select defaults to light.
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
  return <ThemeContext.Provider value={context}>
    <SelectPrimitive.Root {...props} />
  </ThemeContext.Provider>;
}

const SelectValue = SelectPrimitive.Value;
const SelectGroup = SelectPrimitive.Group;

const SelectTrigger = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Trigger>,
  Omit<React.ComponentPropsWithoutRef<typeof SelectPrimitive.Trigger>, 'asChild'>
>(({ className, children, ...props }, ref) => {
  const context = React.useContext(ThemeContext);
  const setTrigger = context?.setTrigger;
  return <SelectPrimitive.Trigger {...props} data-yads-theme={context?.theme}
    className={[styles.trigger, className].filter(Boolean).join(' ')}
    ref={React.useCallback((node: HTMLButtonElement | null) => {
      setTrigger?.(node);
      if (typeof ref === 'function') {
        const cleanup = (ref as React.RefCallback<HTMLButtonElement>)(node);
        if (typeof cleanup === 'function') return () => { setTrigger?.(null); cleanup(); };
      } else if (ref) ref.current = node;
    }, [setTrigger, ref])}>
    {children}
    <SelectPrimitive.Icon className={styles.icon}><span className={styles.chevron} /></SelectPrimitive.Icon>
  </SelectPrimitive.Trigger>;
});
SelectTrigger.displayName = 'SelectTrigger';

const SelectScrollUpButton = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.ScrollUpButton>,
  Omit<React.ComponentPropsWithoutRef<typeof SelectPrimitive.ScrollUpButton>, 'asChild' | 'children'>
>(({ className, ...props }, ref) => <SelectPrimitive.ScrollUpButton {...props} ref={ref} className={[styles.scroll, className].filter(Boolean).join(' ')}><span className={`${styles.chevron} ${styles.up}`} /></SelectPrimitive.ScrollUpButton>);
SelectScrollUpButton.displayName = 'SelectScrollUpButton';
const SelectScrollDownButton = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.ScrollDownButton>,
  Omit<React.ComponentPropsWithoutRef<typeof SelectPrimitive.ScrollDownButton>, 'asChild' | 'children'>
>(({ className, ...props }, ref) => <SelectPrimitive.ScrollDownButton {...props} ref={ref} className={[styles.scroll, className].filter(Boolean).join(' ')}><span className={styles.chevron} /></SelectPrimitive.ScrollDownButton>);
SelectScrollDownButton.displayName = 'SelectScrollDownButton';

const SelectContent = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Content>,
  Omit<React.ComponentPropsWithoutRef<typeof SelectPrimitive.Content>, 'asChild'>
>(({ className, children, position = 'popper', sideOffset = 4, ...props }, ref) => {
  const theme = React.useContext(ThemeContext)?.theme;
  return <SelectPrimitive.Portal>
    <SelectPrimitive.Content {...props} ref={ref} position={position} sideOffset={sideOffset}
      data-yads-theme={theme} className={[styles.content, className].filter(Boolean).join(' ')}>
      <SelectScrollUpButton />
      <SelectPrimitive.Viewport className={styles.viewport}>{children}</SelectPrimitive.Viewport>
      <SelectScrollDownButton />
    </SelectPrimitive.Content>
  </SelectPrimitive.Portal>;
});
SelectContent.displayName = 'SelectContent';

const SelectLabel = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Label>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Label>
>(({ className, ...props }, ref) => <SelectPrimitive.Label {...props} ref={ref} className={[styles.label, className].filter(Boolean).join(' ')} />);
SelectLabel.displayName = 'SelectLabel';

const SelectItem = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Item>,
  Omit<React.ComponentPropsWithoutRef<typeof SelectPrimitive.Item>, 'asChild'>
>(({ className, children, ...props }, ref) => <SelectPrimitive.Item {...props} ref={ref} className={[styles.item, className].filter(Boolean).join(' ')}>
  <SelectPrimitive.ItemIndicator className={styles.indicator}><span aria-hidden="true">✓</span></SelectPrimitive.ItemIndicator>
  <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
</SelectPrimitive.Item>);
SelectItem.displayName = 'SelectItem';

const SelectSeparator = React.forwardRef<
  React.ElementRef<typeof SelectPrimitive.Separator>,
  React.ComponentPropsWithoutRef<typeof SelectPrimitive.Separator>
>(({ className, ...props }, ref) => <SelectPrimitive.Separator {...props} ref={ref} className={[styles.separator, className].filter(Boolean).join(' ')} />);
SelectSeparator.displayName = 'SelectSeparator';

export { Select, SelectTrigger, SelectValue, SelectContent, SelectGroup, SelectLabel, SelectItem, SelectSeparator, SelectScrollUpButton, SelectScrollDownButton };
