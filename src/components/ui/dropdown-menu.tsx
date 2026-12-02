"use client";

import * as React from "react";
import * as DropdownMenuPrimitive from "@radix-ui/react-dropdown-menu";
import { Slottable } from "@radix-ui/react-slot";
import { Check, ChevronRight, Circle } from "lucide-react";

import "@fontsource-variable/jetbrains-mono";
import styles from "./dropdown-menu.module.css";

function cn(...classes: (string | false | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

const ThemeAnchor = React.createContext<{
  element: HTMLElement | null;
  setElement: React.Dispatch<React.SetStateAction<HTMLElement | null>>;
} | null>(null);

// Portals escape scoped canvases. Resolve the nearest explicit theme at the
// trigger, not at document.body, and carry it through every submenu portal.
function usePortalTheme() {
  const anchor = React.useContext(ThemeAnchor)?.element;
  const [theme, setTheme] = React.useState<"light" | "dark">();
  React.useLayoutEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const ancestors: HTMLElement[] = [];
    for (let node = anchor; node; node = node.parentElement)
      ancestors.push(node);
    function update() {
      for (const node of ancestors) {
        const explicit = node.getAttribute("data-theme");
        if (explicit === "light" || explicit === "dark") {
          setTheme(explicit);
          return;
        }
        if (node.classList.contains("dark")) {
          setTheme("dark");
          return;
        }
        if (node.classList.contains("light")) {
          setTheme("light");
          return;
        }
      }
      setTheme(media.matches ? "dark" : "light");
    }
    update();
    const observer = new MutationObserver(update);
    ancestors.forEach((node) =>
      observer.observe(node, {
        attributes: true,
        attributeFilter: ["class", "data-theme"],
      }),
    );
    media.addEventListener("change", update);
    return () => {
      observer.disconnect();
      media.removeEventListener("change", update);
    };
  }, [anchor]);
  return theme;
}

function DropdownMenu(
  props: React.ComponentProps<typeof DropdownMenuPrimitive.Root>,
) {
  const [element, setElement] = React.useState<HTMLElement | null>(null);
  const anchor = React.useMemo(() => ({ element, setElement }), [element]);
  return (
    <ThemeAnchor.Provider value={anchor}>
      <DropdownMenuPrimitive.Root {...props} />
    </ThemeAnchor.Provider>
  );
}

const DropdownMenuTrigger = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Trigger>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Trigger>
>((props, ref) => {
  const setElement = React.useContext(ThemeAnchor)?.setElement;
  return (
    <DropdownMenuPrimitive.Trigger
      {...props}
      ref={React.useCallback(
        (node: HTMLButtonElement | null) => {
          setElement?.(node);
          if (typeof ref === "function") return ref(node);
          if (ref) ref.current = node;
        },
        [setElement, ref],
      )}
    />
  );
});
DropdownMenuTrigger.displayName = DropdownMenuPrimitive.Trigger.displayName;

const DropdownMenuGroup = DropdownMenuPrimitive.Group;

const DropdownMenuPortal = DropdownMenuPrimitive.Portal;

const DropdownMenuSub = DropdownMenuPrimitive.Sub;

const DropdownMenuRadioGroup = DropdownMenuPrimitive.RadioGroup;

const DropdownMenuSubTrigger = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.SubTrigger>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.SubTrigger> & {
    inset?: boolean;
  }
>(({ className, inset, children, ...props }, ref) => (
  <DropdownMenuPrimitive.SubTrigger
    ref={ref}
    className={cn(styles.item, inset && styles.inset, className)}
    {...props}
  >
    <Slottable>{children}</Slottable>
    <ChevronRight className={styles.chevron} aria-hidden="true" />
  </DropdownMenuPrimitive.SubTrigger>
));
DropdownMenuSubTrigger.displayName =
  DropdownMenuPrimitive.SubTrigger.displayName;

const DropdownMenuSubContent = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.SubContent>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.SubContent>
>(({ className, ...props }, ref) => {
  const theme = usePortalTheme();
  return (
    <DropdownMenuPrimitive.SubContent
      data-yads-theme={theme}
      ref={ref}
      className={cn(styles.content, className)}
      {...props}
    />
  );
});
DropdownMenuSubContent.displayName =
  DropdownMenuPrimitive.SubContent.displayName;

const DropdownMenuContent = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Content>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Content>
>(({ className, sideOffset = 4, ...props }, ref) => {
  const theme = usePortalTheme();
  return (
    <DropdownMenuPrimitive.Portal>
      <DropdownMenuPrimitive.Content
        data-yads-theme={theme}
        ref={ref}
        sideOffset={sideOffset}
        className={cn(styles.content, className)}
        {...props}
      />
    </DropdownMenuPrimitive.Portal>
  );
});
DropdownMenuContent.displayName = DropdownMenuPrimitive.Content.displayName;

const DropdownMenuItem = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Item>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Item> & {
    inset?: boolean;
  }
>(({ className, inset, ...props }, ref) => (
  <DropdownMenuPrimitive.Item
    ref={ref}
    className={cn(styles.item, inset && styles.inset, className)}
    {...props}
  />
));
DropdownMenuItem.displayName = DropdownMenuPrimitive.Item.displayName;

const DropdownMenuCheckboxItem = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.CheckboxItem>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.CheckboxItem>
>(({ className, children, checked, ...props }, ref) => (
  <DropdownMenuPrimitive.CheckboxItem
    ref={ref}
    className={cn(styles.item, styles.inset, className)}
    checked={checked}
    {...props}
  >
    <span className={styles.indicator} aria-hidden="true">
      <DropdownMenuPrimitive.ItemIndicator>
        <Check className={styles.check} />
      </DropdownMenuPrimitive.ItemIndicator>
    </span>
    <Slottable>{children}</Slottable>
  </DropdownMenuPrimitive.CheckboxItem>
));
DropdownMenuCheckboxItem.displayName =
  DropdownMenuPrimitive.CheckboxItem.displayName;

const DropdownMenuRadioItem = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.RadioItem>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.RadioItem>
>(({ className, children, ...props }, ref) => (
  <DropdownMenuPrimitive.RadioItem
    ref={ref}
    className={cn(styles.item, styles.inset, className)}
    {...props}
  >
    <span className={styles.indicator} aria-hidden="true">
      <DropdownMenuPrimitive.ItemIndicator>
        <Circle className={styles.radio} />
      </DropdownMenuPrimitive.ItemIndicator>
    </span>
    <Slottable>{children}</Slottable>
  </DropdownMenuPrimitive.RadioItem>
));
DropdownMenuRadioItem.displayName = DropdownMenuPrimitive.RadioItem.displayName;

const DropdownMenuLabel = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Label>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Label> & {
    inset?: boolean;
  }
>(({ className, inset, ...props }, ref) => (
  <DropdownMenuPrimitive.Label
    ref={ref}
    className={cn(styles.label, inset && styles.inset, className)}
    {...props}
  />
));
DropdownMenuLabel.displayName = DropdownMenuPrimitive.Label.displayName;

const DropdownMenuSeparator = React.forwardRef<
  React.ElementRef<typeof DropdownMenuPrimitive.Separator>,
  React.ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Separator>
>(({ className, ...props }, ref) => (
  <DropdownMenuPrimitive.Separator
    ref={ref}
    className={cn(styles.separator, className)}
    {...props}
  />
));
DropdownMenuSeparator.displayName = DropdownMenuPrimitive.Separator.displayName;

const DropdownMenuShortcut = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLSpanElement>) => {
  return <span className={cn(styles.shortcut, className)} {...props} />;
};
DropdownMenuShortcut.displayName = "DropdownMenuShortcut";

export {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuGroup,
  DropdownMenuPortal,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuRadioGroup,
};
