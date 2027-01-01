"use client"

import * as React from "react"
import { Checkbox as CheckboxPrimitive } from "radix-ui"
import { CheckIcon } from "@/components/icons"
import * as stylex from "@stylexjs/stylex"
import { color } from "@/styles/tokens.stylex"
import { sx, type XStyle } from "@/lib/sx"

const styles = stylex.create({
  root: {
    position: "relative",
    display: "flex",
    width: "1rem",
    height: "1rem",
    flexShrink: 0,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 4,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.input,
    outline: "none",
    ":focus-visible": {
      borderColor: color.ring,
      boxShadow: "0 0 0 3px color-mix(in srgb, var(--ring) 50%, transparent)",
    },
    ":disabled": {
      cursor: "not-allowed",
      opacity: 0.5,
    },
  },
  indicator: {
    display: "grid",
    placeContent: "center",
    color: "currentColor",
  },
  icon: {
    width: "0.875rem",
    height: "0.875rem",
  },
})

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
