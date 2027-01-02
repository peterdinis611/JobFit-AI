"use client"

import * as React from "react"
import { Progress as ProgressPrimitive } from "radix-ui"
import * as stylex from "@stylexjs/stylex"

import { styles } from "@/styles/components/ui/progress.stylex";
import { sx, type XStyle } from "@/lib/sx"

function Progress({
  className,
  xstyle,
  indicatorXstyle,
  value,
  ...props
}: React.ComponentProps<typeof ProgressPrimitive.Root> & {
  xstyle?: XStyle
  indicatorXstyle?: XStyle
}) {
  return (
    <ProgressPrimitive.Root data-slot="progress" {...sx(className, styles.root, xstyle)} {...props}>
      <ProgressPrimitive.Indicator
        data-slot="progress-indicator"
        {...stylex.props(styles.indicator, indicatorXstyle)}
        ref={(node) => {
          node?.style.setProperty("transform", `translateX(-${100 - (value || 0)}%)`)
        }}
      />
    </ProgressPrimitive.Root>
  )
}

export { Progress }
