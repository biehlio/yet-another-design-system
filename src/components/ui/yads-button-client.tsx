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
  /** Native buttons only. Defaults to false; ignored with asChild. */
  loading?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, loading = false, children, ...props }, ref) => {
    const classes = buttonVariants({ variant, size, className })
    // Slot composition stays unchanged; loading is a native-button capability.
    if (asChild) {
      return <Slot className={classes} ref={ref} {...props}>{children}</Slot>
    }
    const { dangerouslySetInnerHTML, ...nativeProps } = props
    const suppressActivation = (event: React.SyntheticEvent) => {
      event.preventDefault()
      event.stopPropagation()
    }
    const suppressActivationKey = (event: React.KeyboardEvent<HTMLButtonElement>) => {
      if (event.key === "Enter" || event.key === " ") suppressActivation(event)
    }
    return (
      <button
        className={classes}
        ref={ref}
        {...nativeProps}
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
        <span
          className={styles.content}
          style={loading ? { opacity: 0 } : undefined}
          dangerouslySetInnerHTML={dangerouslySetInnerHTML}
        >
          {children}
        </span>
        {loading && <span className={styles.spinner} aria-hidden="true" />}
      </button>
    )
  }
)
Button.displayName = "Button"

export { Button }
