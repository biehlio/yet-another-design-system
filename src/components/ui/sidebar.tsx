"use client";
import { cn } from "@/lib/utils";
import Link, { LinkProps } from "next/link";
import React, { useState, createContext, useContext } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { IconMenu2, IconX } from "@tabler/icons-react";
import { usePathname } from "next/navigation";
import { ModeToggle } from "@/components/mode-toggle";
import { Button } from '@/components/ui/button';

interface Links {
  label: string;
  href: string;
  icon?: React.ReactElement | React.ReactNode;
}

interface SidebarContextProps {
  open: boolean;
  setOpen: React.Dispatch<React.SetStateAction<boolean>>;
  animate: boolean;
}

const SidebarContext = createContext<SidebarContextProps | undefined>(
  undefined,
);

export const useSidebar = () => {
  const context = useContext(SidebarContext);
  if (!context) {
    throw new Error("useSidebar must be used within a SidebarProvider");
  }
  return context;
};

export const SidebarProvider = ({
  children,
  open: openProp,
  setOpen: setOpenProp,
  animate = true,
}: {
  children: React.ReactNode;
  open?: boolean;
  setOpen?: React.Dispatch<React.SetStateAction<boolean>>;
  animate?: boolean;
}) => {
  const [openState, setOpenState] = useState(false);

  const open = openProp !== undefined ? openProp : openState;
  const setOpen = setOpenProp !== undefined ? setOpenProp : setOpenState;

  return (
    <SidebarContext.Provider value={{ open, setOpen, animate: animate }}>
      {children}
    </SidebarContext.Provider>
  );
};

export const Sidebar = ({
  children,
  open,
  setOpen,
  animate,
}: {
  children: React.ReactNode;
  open?: boolean;
  setOpen?: React.Dispatch<React.SetStateAction<boolean>>;
  animate?: boolean;
}) => {
  return (
    <SidebarProvider open={open} setOpen={setOpen} animate={animate}>
      {children}
    </SidebarProvider>
  );
};

export const SidebarBody = (props: React.ComponentProps<typeof motion.div>) => {
  return (
    <>
      <DesktopSidebar {...props} />
      <MobileSidebar {...(props as React.ComponentProps<"div">)} />
    </>
  );
};

export const DesktopSidebar = ({
  className,
  children,
  ...props
}: React.ComponentProps<typeof motion.div>) => {
  const { open, setOpen, animate } = useSidebar();
  return (
    <>
      <motion.div
        className={cn(
          "hidden h-full w-[240px] flex-shrink-0 px-4 py-4 md:flex md:flex-col",
          className,
        )}
        animate={{
          width: animate ? (open ? "240px" : "60px") : "240px",
        }}
        onMouseEnter={() => { if (animate) setOpen(true); }}
        onMouseLeave={() => { if (animate) setOpen(false); }}
        {...props}
      >
        {children}
      </motion.div>
    </>
  );
};

export const MobileSidebar = ({
  className,
  children,
  ...props
}: React.ComponentProps<"div">) => {
  const { open, setOpen } = useSidebar();
  return (
    <>
      <div
        className={cn(
          "flex w-full flex-row items-center justify-between px-4 py-4 md:hidden",
        )}
        {...props}
      >
        <div className="z-20 flex w-full items-center justify-between">
          <Link className="text-sm font-semibold" href="/">
            <p className="text-xl font-bold leading-tight">
              yet-another
              <br />
              <span className="text-xs font-medium uppercase tracking-tighter opacity-75">
                design system
              </span>
            </p>
          </Link>
          <div className="flex items-center gap-2">
            <ModeToggle />
            <Button type="button" variant="ghost" size="icon" className="h-11 w-11" aria-label="Open navigation" aria-expanded={open} onClick={() => setOpen(!open)}><IconMenu2 aria-hidden="true" /></Button>
          </div>
        </div>
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ x: "-100%", opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: "-100%", opacity: 0 }}
              transition={{
                duration: 0.3,
                ease: "easeInOut",
              }}
              className={cn(
                "fixed inset-0 z-[100] flex h-full w-full flex-col justify-between bg-background p-10",
                className,
              )}
            >
              <Button type="button" variant="ghost" size="icon" aria-label="Close navigation"
                className="absolute right-6 top-6 z-50 grid h-11 w-11 place-items-center"
                onClick={() => setOpen(false)}
              >
                <IconX aria-hidden="true" />
              </Button>
              {children}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
};

export const SidebarLink = ({
  link,
  className,
  ...props
}: {
  link: Links;
  className?: string;
  props?: LinkProps;
}) => {
  const pathname = usePathname();
  const { open, animate, setOpen } = useSidebar();
  return (
    <Link
      href={link.href}
      onClick={() => setOpen(false)}
      aria-current={pathname.replace(/\/$/, '') === link.href ? 'page' : undefined}
      className={cn(
        "group/sidebar flex items-center justify-start gap-2 rounded-md px-4 py-2",
        className,
        pathname.replace(/\/$/, "") === link.href &&
          "bg-accent text-accent-foreground",
      )}
      {...props}
    >
      {link.icon}

      <motion.span
        animate={{
          display: animate ? (open ? "inline-block" : "none") : "inline-block",
          opacity: animate ? (open ? 1 : 0) : 1,
        }}
        className="!m-0 inline-block min-w-0 whitespace-normal break-words !p-0 text-sm transition duration-150 group-hover/sidebar:translate-x-1"
      >
        {link.label}
      </motion.span>
    </Link>
  );
};
