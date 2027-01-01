"use client"

import * as React from "react"
import { Separator as SeparatorPrimitive } from "radix-ui"
import * as stylex from "@stylexjs/stylex"
import { color } from "@/styles/tokens.stylex"
import { sx, type XStyle } from "@/lib/sx"

const styles = stylex.create({
  base: {
    flexShrink: 0,
    backgroundColor: color.border,
  },
  horizontal: {
    height: 1,
    width: "100%",
  },
  vertical: {
    width: 1,
    alignSelf: "stretch",
  },
})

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
