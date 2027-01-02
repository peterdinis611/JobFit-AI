"use client"

import * as React from "react"
import { Switch as SwitchPrimitive } from "radix-ui"
import * as stylex from "@stylexjs/stylex"

import { styles } from "@/styles/components/ui/switch.stylex";
import { sx, type XStyle } from "@/lib/sx"

function Switch({
  className,
  xstyle,
  size = "default",
  ...props
}: React.ComponentProps<typeof SwitchPrimitive.Root> & {
  size?: "sm" | "default"
  xstyle?: XStyle
}) {
  return (
    <SwitchPrimitive.Root
      data-slot="switch"
      data-size={size}
      {...sx(className, styles.root, size === "sm" ? styles.sm : styles.default, xstyle)}
      {...props}
    >
      <SwitchPrimitive.Thumb
        data-slot="switch-thumb"
        {...stylex.props(styles.thumb, size === "sm" ? styles.thumbSm : styles.thumbDefault)}
      />
    </SwitchPrimitive.Root>
  )
}

export { Switch }
