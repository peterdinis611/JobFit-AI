"use client"

import * as React from "react"
import { ToggleGroup as ToggleGroupPrimitive } from "radix-ui"
import * as stylex from "@stylexjs/stylex"
import { sx, type XStyle } from "@/lib/sx"
import { Toggle, type ToggleSize, type ToggleVariant } from "@/components/ui/toggle"

const styles = stylex.create({
  group: {
    display: "flex",
    width: "fit-content",
    flexDirection: "row",
    alignItems: "center",
    gap: "0.25rem",
    borderRadius: "0.5rem",
  },
  vertical: {
    flexDirection: "column",
    alignItems: "stretch",
  },
  item: {
    flexShrink: 0,
  },
})

const ToggleGroupContext = React.createContext<{
  size?: ToggleSize
  variant?: ToggleVariant
  spacing?: number
  orientation?: "horizontal" | "vertical"
}>({
  size: "default",
  variant: "default",
  spacing: 2,
  orientation: "horizontal",
})

function ToggleGroup({
  className,
  xstyle,
  variant,
  size,
  spacing = 2,
  orientation = "horizontal",
  children,
  ...props
}: React.ComponentProps<typeof ToggleGroupPrimitive.Root> & {
  variant?: ToggleVariant
  size?: ToggleSize
  spacing?: number
  orientation?: "horizontal" | "vertical"
  xstyle?: XStyle
}) {
  return (
    <ToggleGroupPrimitive.Root
      data-slot="toggle-group"
      data-variant={variant}
      data-size={size}
      data-spacing={spacing}
      data-orientation={orientation}
      {...sx(className, styles.group, orientation === "vertical" && styles.vertical, xstyle)}
      {...props}
    >
      <ToggleGroupContext.Provider value={{ variant, size, spacing, orientation }}>
        {children}
      </ToggleGroupContext.Provider>
    </ToggleGroupPrimitive.Root>
  )
}

function ToggleGroupItem({
  className,
  xstyle,
  children,
  variant = "default",
  size = "default",
  ...props
}: React.ComponentProps<typeof ToggleGroupPrimitive.Item> & {
  variant?: ToggleVariant
  size?: ToggleSize
  xstyle?: XStyle
}) {
  const context = React.useContext(ToggleGroupContext)

  return (
    <ToggleGroupPrimitive.Item data-slot="toggle-group-item" asChild {...props}>
      <Toggle
        variant={context.variant || variant}
        size={context.size || size}
        className={className}
        xstyle={[styles.item, xstyle]}
      >
        {children}
      </Toggle>
    </ToggleGroupPrimitive.Item>
  )
}

export { ToggleGroup, ToggleGroupItem }
