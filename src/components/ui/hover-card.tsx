"use client"

import * as React from "react"
import { HoverCard as HoverCardPrimitive } from "radix-ui"
import * as stylex from "@stylexjs/stylex"
import { color } from "@/styles/tokens.stylex"
import { sx, type XStyle } from "@/lib/sx"

const styles = stylex.create({
  content: {
    zIndex: 50,
    width: "16rem",
    borderRadius: "0.5rem",
    backgroundColor: color.popover,
    padding: "0.625rem",
    fontSize: "0.875rem",
    color: color.popoverForeground,
    boxShadow: "0 8px 24px rgb(0 0 0 / 0.12)",
    outline: "none",
  },
})

function HoverCard({ ...props }: React.ComponentProps<typeof HoverCardPrimitive.Root>) {
  return <HoverCardPrimitive.Root data-slot="hover-card" {...props} />
}
function HoverCardTrigger({ ...props }: React.ComponentProps<typeof HoverCardPrimitive.Trigger>) {
  return <HoverCardPrimitive.Trigger data-slot="hover-card-trigger" {...props} />
}

function HoverCardContent({
  className,
  xstyle,
  align = "center",
  sideOffset = 4,
  ...props
}: React.ComponentProps<typeof HoverCardPrimitive.Content> & { xstyle?: XStyle }) {
  return (
    <HoverCardPrimitive.Portal data-slot="hover-card-portal">
      <HoverCardPrimitive.Content
        data-slot="hover-card-content"
        align={align}
        sideOffset={sideOffset}
        {...sx(className, styles.content, xstyle)}
        {...props}
      />
    </HoverCardPrimitive.Portal>
  )
}

export { HoverCard, HoverCardTrigger, HoverCardContent }
