"use client"

import * as React from "react"
import { Toggle as TogglePrimitive } from "radix-ui"
import * as stylex from "@stylexjs/stylex"
import { color } from "@/styles/tokens.stylex"
import { sx, type XStyle } from "@/lib/sx"

export type ToggleVariant = "default" | "outline"
export type ToggleSize = "default" | "sm" | "lg"

const styles = stylex.create({
  base: {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "0.25rem",
    borderRadius: "0.5rem",
    fontSize: "0.875rem",
    fontWeight: 500,
    whiteSpace: "nowrap",
    outline: "none",
    backgroundColor: {
      default: "transparent",
      ":hover": color.muted,
    },
    color: color.foreground,
    ":disabled": {
      pointerEvents: "none",
      opacity: 0.5,
    },
  },
  outline: {
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.input,
  },
  sizeDefault: {
    height: "2rem",
    minWidth: "2rem",
    paddingInline: "0.625rem",
  },
  sm: {
    height: "1.75rem",
    minWidth: "1.75rem",
    paddingInline: "0.625rem",
    fontSize: "0.8rem",
  },
  lg: {
    height: "2.25rem",
    minWidth: "2.25rem",
    paddingInline: "0.625rem",
  },
})

function Toggle({
  className,
  xstyle,
  variant = "default",
  size = "default",
  ...props
}: React.ComponentProps<typeof TogglePrimitive.Root> & {
  variant?: ToggleVariant
  size?: ToggleSize
  xstyle?: XStyle
}) {
  return (
    <TogglePrimitive.Root
      data-slot="toggle"
      {...sx(
        className,
        styles.base,
        variant === "outline" && styles.outline,
        size === "sm" ? styles.sm : size === "lg" ? styles.lg : styles.sizeDefault,
        xstyle,
      )}
      {...props}
    />
  )
}

export { Toggle }
