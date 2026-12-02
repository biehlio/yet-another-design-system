'use client'

import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import type { VariantProps } from "class-variance-authority"

import { buttonVariants } from "./yads-button-variants"
import styles from "./button.module.css"

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean
  /** Defaults to false. Retains focus and suppresses activation while busy. */
  loading?: boolean
}

const suppressActivation = (event: React.SyntheticEvent) => {
  event.preventDefault()
  event.stopPropagation()
}
const suppressActivationKey = (event: React.KeyboardEvent) => {
  if (event.key === "Enter" || event.key === " ") suppressActivation(event)
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, loading = false, disabled, children, ...props }, ref) => {
    const classes = buttonVariants({ variant, size, className })
    const loadingClasses = loading ? `${classes} ${styles.loading}` : classes
    if (asChild) {
      if (!disabled && !loading) {
        return <Slot className={classes} ref={ref} {...props}>{children}</Slot>
      }
      // Blocked link composition requires a direct anchor child.
      // Slot gives child props (including handlers) precedence. Apply the blocked
      // contract to the child itself so neither its handlers nor its href win.
      const child = React.Children.only(children) as React.ReactElement<React.HTMLProps<HTMLElement>>
      const composedChild = React.cloneElement(child, {
        disabled: undefined,
        href: undefined,
        role: "link",
        tabIndex: disabled ? -1 : (child.props.tabIndex ?? props.tabIndex ?? 0),
        "aria-disabled": true,
        "aria-busy": loading || child.props["aria-busy"] || props["aria-busy"],
        onClick: suppressActivation,
        onClickCapture: suppressActivation,
        onAuxClick: suppressActivation,
        onAuxClickCapture: suppressActivation,
        onKeyDown: suppressActivationKey,
        onKeyDownCapture: suppressActivationKey,
        onKeyUp: suppressActivationKey,
        onKeyUpCapture: suppressActivationKey,
      })
      return <Slot
        {...props}
        className={loadingClasses}
        ref={ref}
        onClick={undefined}
        onClickCapture={undefined}
        onAuxClick={undefined}
        onAuxClickCapture={undefined}
        onKeyDown={undefined}
        onKeyDownCapture={undefined}
        onKeyUp={undefined}
        onKeyUpCapture={undefined}
      >{composedChild}</Slot>
    }
    return (
      <button
        className={loadingClasses}
        ref={ref}
        {...props}
        disabled={disabled}
        aria-busy={loading || props["aria-busy"]}
        aria-disabled={loading || props["aria-disabled"]}
        onClickCapture={loading ? suppressActivation : props.onClickCapture}
        onKeyDownCapture={loading ? (event) => {
          suppressActivationKey(event)
          if (!event.defaultPrevented) props.onKeyDownCapture?.(event)
        } : props.onKeyDownCapture}
        onKeyUpCapture={loading ? (event) => {
          suppressActivationKey(event)
          if (!event.defaultPrevented) props.onKeyUpCapture?.(event)
        } : props.onKeyUpCapture}
      >
        {children}
      </button>
    )
  }
)
Button.displayName = "Button"

export { Button }
