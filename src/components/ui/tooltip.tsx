"use client"

import * as React from "react"
import { Tooltip as TooltipPrimitive } from "radix-ui"
import * as stylex from "@stylexjs/stylex"
import { color } from "@/styles/tokens.stylex"
import { sx, type XStyle } from "@/lib/sx"

const styles = stylex.create({
  content: {
    zIndex: 50,
    display: "inline-flex",
    width: "fit-content",
    maxWidth: "20rem",
    alignItems: "center",
    gap: "0.375rem",
    borderRadius: "0.375rem",
    backgroundColor: color.foreground,
    paddingInline: "0.75rem",
    paddingBlock: "0.375rem",
    fontSize: "0.75rem",
    color: color.background,
  },
  arrow: {
    zIndex: 50,
    width: "0.625rem",
    height: "0.625rem",
    transform: "translateY(calc(-50% - 2px)) rotate(45deg)",
    borderRadius: 2,
    backgroundColor: color.foreground,
    fill: color.foreground,
  },
})

function TooltipProvider({
  delayDuration = 0,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Provider>) {
  return <TooltipPrimitive.Provider data-slot="tooltip-provider" delayDuration={delayDuration} {...props} />
}

function Tooltip({ ...props }: React.ComponentProps<typeof TooltipPrimitive.Root>) {
  return <TooltipPrimitive.Root data-slot="tooltip" {...props} />
}

function TooltipTrigger({ ...props }: React.ComponentProps<typeof TooltipPrimitive.Trigger>) {
  return <TooltipPrimitive.Trigger data-slot="tooltip-trigger" {...props} />
}

function TooltipContent({
  className,
  xstyle,
  sideOffset = 0,
  children,
  ...props
}: React.ComponentProps<typeof TooltipPrimitive.Content> & { xstyle?: XStyle }) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Content
        data-slot="tooltip-content"
        sideOffset={sideOffset}
        {...sx(className, styles.content, xstyle)}
        {...props}
      >
        {children}
        <TooltipPrimitive.Arrow {...stylex.props(styles.arrow)} />
      </TooltipPrimitive.Content>
    </TooltipPrimitive.Portal>
  )
}

export { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger }
