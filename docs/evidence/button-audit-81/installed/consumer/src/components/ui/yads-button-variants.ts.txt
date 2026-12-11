import { cva } from "class-variance-authority"

import "@fontsource-variable/jetbrains-mono"
import styles from "./button.module.css"

const buttonVariants = cva(
  styles.button,
  {
    variants: {
      variant: {
        default: styles.default,
        destructive: styles.destructive,
        outline: styles.outline,
        secondary: styles.secondary,
        ghost: styles.ghost,
        link: styles.link,
      },
      size: {
        default: styles.regular,
        sm: styles.small,
        lg: styles.large,
        icon: styles.icon,
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

export { buttonVariants }
