"use client"

import * as React from "react"
import { Separator as SeparatorPrimitive } from "radix-ui"
import { sx, type XStyle } from "@/lib/sx"

import { styles } from "@/styles/components/ui/separator.stylex";
function Separator({
  className,
  xstyle,
  orientation = "horizontal",
  decorative = true,
  ...props
}: React.ComponentProps<typeof SeparatorPrimitive.Root> & { xstyle?: XStyle }) {
  return (
    <SeparatorPrimitive.Root
      data-slot="separator"
      decorative={decorative}
      orientation={orientation}
      {...sx(
        className,
        styles.base,
        orientation === "vertical" ? styles.vertical : styles.horizontal,
        xstyle,
      )}
      {...props}
    />
  )
}

export { Separator }
