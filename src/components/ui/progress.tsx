"use client"

import * as React from "react"
import { Progress as ProgressPrimitive } from "radix-ui"
import * as stylex from "@stylexjs/stylex"
import { color } from "@/styles/tokens.stylex"
import { sx, type XStyle } from "@/lib/sx"

const styles = stylex.create({
  root: {
    position: "relative",
    display: "flex",
    height: "0.25rem",
    width: "100%",
    alignItems: "center",
    overflowX: "hidden",
    borderRadius: 999,
    backgroundColor: color.muted,
  },
  indicator: {
    width: "100%",
    height: "100%",
    flex: 1,
    backgroundColor: color.primary,
    transitionProperty: "transform",
  },
})

function Progress({
  className,
  xstyle,
  value,
  ...props
}: React.ComponentProps<typeof ProgressPrimitive.Root> & { xstyle?: XStyle }) {
  return (
    <ProgressPrimitive.Root data-slot="progress" {...sx(className, styles.root, xstyle)} {...props}>
      <ProgressPrimitive.Indicator
        data-slot="progress-indicator"
        {...stylex.props(styles.indicator)}
        ref={(node) => {
          node?.style.setProperty("transform", `translateX(-${100 - (value || 0)}%)`)
        }}
      />
    </ProgressPrimitive.Root>
  )
}

export { Progress }
