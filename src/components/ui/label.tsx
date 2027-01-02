"use client"

import * as React from "react"
import { Label as LabelPrimitive } from "radix-ui"
import { sx, type XStyle } from "@/lib/sx"

import { styles } from "@/styles/components/ui/label.stylex";
function Label({
  className,
  xstyle,
  ...props
}: React.ComponentProps<typeof LabelPrimitive.Root> & { xstyle?: XStyle }) {
  return (
    <LabelPrimitive.Root
      data-slot="label"
      {...sx(className, styles.label, xstyle)}
      {...props}
    />
  )
}

export { Label }
