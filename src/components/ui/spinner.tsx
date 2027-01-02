"use client"

import { Loader2Icon } from "@/components/icons"
import { useI18n } from "@/lib/i18n/provider"
import { sx, type XStyle } from "@/lib/sx"

import { styles } from "@/styles/components/ui/spinner.stylex";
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
