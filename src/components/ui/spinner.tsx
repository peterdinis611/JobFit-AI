"use client"

import { Loader2Icon } from "@/components/icons"
import * as stylex from "@stylexjs/stylex"
import { useI18n } from "@/lib/i18n/provider"
import { sx, type XStyle } from "@/lib/sx"

const spin = stylex.keyframes({
  to: { transform: "rotate(360deg)" },
})

const styles = stylex.create({
  spinner: {
    width: "1rem",
    height: "1rem",
    animationName: spin,
    animationDuration: "1s",
    animationTimingFunction: "linear",
    animationIterationCount: "infinite",
  },
})

function Spinner({
  className,
  xstyle,
  "aria-hidden": ariaHidden,
}: {
  className?: string
  xstyle?: XStyle
  "aria-hidden"?: boolean | "true" | "false"
}) {
  const { dict } = useI18n()
  const compiled = sx(className, styles.spinner, xstyle)
  return (
    <Loader2Icon
      data-slot="spinner"
      role="status"
      aria-label={dict.common.loading}
      aria-hidden={ariaHidden}
      className={compiled.className}
      style={compiled.style}
    />
  )
}

export { Spinner }
