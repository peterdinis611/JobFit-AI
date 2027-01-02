"use client"

import * as React from "react"
import { Toggle as TogglePrimitive } from "radix-ui"
import { sx, type XStyle } from "@/lib/sx"

import { styles } from "@/styles/components/ui/toggle.stylex";
export type ToggleVariant = "default" | "outline"
export type ToggleSize = "default" | "sm" | "lg"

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
