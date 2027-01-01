import * as React from "react"
import { Slot } from "radix-ui"
import * as stylex from "@stylexjs/stylex"
import { color, radius } from "@/styles/tokens.stylex"
import { sx, type XStyle } from "@/lib/sx"

export type ButtonVariant =
  | "default"
  | "outline"
  | "secondary"
  | "ghost"
  | "destructive"
  | "link"

export type ButtonSize =
  | "default"
  | "xs"
  | "sm"
  | "lg"
  | "icon"
  | "icon-xs"
  | "icon-sm"
  | "icon-lg"

const styles = stylex.create({
  base: {
    display: "inline-flex",
    flexShrink: 0,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.xl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "transparent",
    backgroundClip: "padding-box",
    fontSize: "0.875rem",
    fontWeight: 500,
    whiteSpace: "nowrap",
    transitionProperty: "all",
    transitionDuration: "150ms",
    outline: "none",
    userSelect: "none",
    ":focus-visible": {
      borderColor: color.ring,
      boxShadow: "0 0 0 3px color-mix(in srgb, var(--ring) 50%, transparent)",
    },
    ":disabled": {
      pointerEvents: "none",
      opacity: 0.5,
    },
  },
  default: {
    backgroundColor: {
      default: color.primary,
      ":hover": "color-mix(in srgb, var(--primary) 80%, transparent)",
    },
    color: color.primaryForeground,
  },
  outline: {
    borderColor: color.border,
    backgroundColor: {
      default: color.background,
      ":hover": color.muted,
    },
    color: color.foreground,
  },
  secondary: {
    backgroundColor: {
      default: color.secondary,
      ":hover": "color-mix(in srgb, var(--secondary) 92%, var(--foreground))",
    },
    color: color.secondaryForeground,
  },
  ghost: {
    backgroundColor: {
      default: "transparent",
      ":hover": color.muted,
    },
    color: color.foreground,
  },
  destructive: {
    backgroundColor: {
      default: "color-mix(in srgb, var(--destructive) 10%, transparent)",
      ":hover": "color-mix(in srgb, var(--destructive) 20%, transparent)",
    },
    color: color.destructive,
  },
  link: {
    backgroundColor: "transparent",
    color: color.primary,
    textUnderlineOffset: 4,
    textDecoration: {
      default: "none",
      ":hover": "underline",
    },
  },
  sizeDefault: {
    height: "2rem",
    gap: "0.375rem",
    paddingInline: "0.625rem",
  },
  xs: {
    height: "1.5rem",
    gap: "0.25rem",
    borderRadius: "min(var(--radius-md), 10px)",
    paddingInline: "0.5rem",
    fontSize: "0.75rem",
  },
  sm: {
    height: "1.75rem",
    gap: "0.25rem",
    borderRadius: "min(var(--radius-md), 12px)",
    paddingInline: "0.625rem",
    fontSize: "0.8rem",
  },
  lg: {
    height: "2.25rem",
    gap: "0.375rem",
    paddingInline: "0.625rem",
  },
  icon: {
    width: "2rem",
    height: "2rem",
    padding: 0,
  },
  iconXs: {
    width: "1.5rem",
    height: "1.5rem",
    padding: 0,
    borderRadius: "min(var(--radius-md), 10px)",
  },
  iconSm: {
    width: "1.75rem",
    height: "1.75rem",
    padding: 0,
    borderRadius: "min(var(--radius-md), 12px)",
  },
  iconLg: {
    width: "2.25rem",
    height: "2.25rem",
    padding: 0,
  },
})

const variantStyles = {
  default: styles.default,
  outline: styles.outline,
  secondary: styles.secondary,
  ghost: styles.ghost,
  destructive: styles.destructive,
  link: styles.link,
} as const

const sizeStyles = {
  default: styles.sizeDefault,
  xs: styles.xs,
  sm: styles.sm,
  lg: styles.lg,
  icon: styles.icon,
  "icon-xs": styles.iconXs,
  "icon-sm": styles.iconSm,
  "icon-lg": styles.iconLg,
} as const

function Button({
  className,
  xstyle,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"button"> & {
  variant?: ButtonVariant
  size?: ButtonSize
  asChild?: boolean
  xstyle?: XStyle
}) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      {...sx(className, styles.base, variantStyles[variant], sizeStyles[size], xstyle)}
      {...props}
    />
  )
}

export { Button }
