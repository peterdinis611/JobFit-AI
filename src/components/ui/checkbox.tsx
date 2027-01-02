"use client"

import * as React from "react"
import { Checkbox as CheckboxPrimitive } from "radix-ui"
import { CheckIcon } from "@/components/icons"
import * as stylex from "@stylexjs/stylex"
import { sx, type XStyle } from "@/lib/sx"

import { styles } from "@/styles/components/ui/checkbox.stylex";
function Checkbox({
  className,
  xstyle,
  ...props
}: React.ComponentProps<typeof CheckboxPrimitive.Root> & { xstyle?: XStyle }) {
  return (
    <CheckboxPrimitive.Root data-slot="checkbox" {...sx(className, styles.root, xstyle)} {...props}>
      <CheckboxPrimitive.Indicator data-slot="checkbox-indicator" {...stylex.props(styles.indicator)}>
        <CheckIcon {...stylex.props(styles.icon)} />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  )
}

export { Checkbox }
