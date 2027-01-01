"use client"

import * as React from "react"
import { Label as LabelPrimitive } from "radix-ui"
import * as stylex from "@stylexjs/stylex"
import { sx, type XStyle } from "@/lib/sx"

const styles = stylex.create({
  label: {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    fontSize: "0.875rem",
    lineHeight: 1,
    fontWeight: 500,
    userSelect: "none",
  },
})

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
