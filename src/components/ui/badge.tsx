import * as React from "react"
import { Slot } from "radix-ui"
import * as stylex from "@stylexjs/stylex"
import { color } from "@/styles/tokens.stylex"
import { sx, type XStyle } from "@/lib/sx"

export type BadgeVariant =
  | "default"
  | "secondary"
  | "destructive"
  | "outline"
  | "ghost"
  | "link"

const styles = stylex.create({
  base: {
    display: "inline-flex",
    height: "1.25rem",
    width: "fit-content",
    flexShrink: 0,
    alignItems: "center",
    justifyContent: "center",
    gap: "0.25rem",
    overflow: "hidden",
    borderRadius: "999px",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "transparent",
    paddingInline: "0.5rem",
    paddingBlock: "0.125rem",
    fontSize: "0.75rem",
    fontWeight: 500,
    whiteSpace: "nowrap",
  },
  default: {
    backgroundColor: color.primary,
    color: color.primaryForeground,
  },
  secondary: {
    backgroundColor: color.secondary,
    color: color.secondaryForeground,
  },
  destructive: {
    backgroundColor: "color-mix(in srgb, var(--destructive) 10%, transparent)",
    color: color.destructive,
  },
  outline: {
    borderColor: color.border,
    color: color.foreground,
  },
  ghost: {
    backgroundColor: {
      default: "transparent",
      ":hover": color.muted,
    },
    color: color.foreground,
  },
  link: {
    color: color.primary,
    textUnderlineOffset: 4,
    textDecoration: {
      default: "none",
      ":hover": "underline",
    },
  },
})

const variantStyles = {
  default: styles.default,
  secondary: styles.secondary,
  destructive: styles.destructive,
  outline: styles.outline,
  ghost: styles.ghost,
  link: styles.link,
} as const

function Badge({
  className,
  xstyle,
  variant = "default",
  asChild = false,
  ...props
}: React.ComponentProps<"span"> & {
  variant?: BadgeVariant
  asChild?: boolean
  xstyle?: XStyle
}) {
  const Comp = asChild ? Slot.Root : "span"

  return (
    <Comp
      data-slot="badge"
      data-variant={variant}
      {...sx(className, styles.base, variantStyles[variant], xstyle)}
      {...props}
    />
  )
}

export { Badge }
