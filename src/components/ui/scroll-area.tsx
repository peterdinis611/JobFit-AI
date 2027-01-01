"use client"

import * as React from "react"
import { ScrollArea as ScrollAreaPrimitive } from "radix-ui"
import * as stylex from "@stylexjs/stylex"
import { color } from "@/styles/tokens.stylex"
import { sx, type XStyle } from "@/lib/sx"

const styles = stylex.create({
  root: { position: "relative" },
  viewport: {
    width: "100%",
    height: "100%",
    borderRadius: "inherit",
    outline: "none",
  },
  scrollbar: {
    display: "flex",
    touchAction: "none",
    padding: 1,
    userSelect: "none",
  },
  vertical: {
    height: "100%",
    width: "0.625rem",
  },
  horizontal: {
    height: "0.625rem",
    flexDirection: "column",
  },
  thumb: {
    position: "relative",
    flex: 1,
    borderRadius: 999,
    backgroundColor: color.border,
  },
})

function ScrollArea({
  className,
  xstyle,
  children,
  ...props
}: React.ComponentProps<typeof ScrollAreaPrimitive.Root> & { xstyle?: XStyle }) {
  return (
    <ScrollAreaPrimitive.Root data-slot="scroll-area" {...sx(className, styles.root, xstyle)} {...props}>
      <ScrollAreaPrimitive.Viewport data-slot="scroll-area-viewport" {...stylex.props(styles.viewport)}>
        {children}
      </ScrollAreaPrimitive.Viewport>
      <ScrollBar />
      <ScrollAreaPrimitive.Corner />
    </ScrollAreaPrimitive.Root>
  )
}

function ScrollBar({
  className,
  xstyle,
  orientation = "vertical",
  ...props
}: React.ComponentProps<typeof ScrollAreaPrimitive.ScrollAreaScrollbar> & { xstyle?: XStyle }) {
  return (
    <ScrollAreaPrimitive.ScrollAreaScrollbar
      data-slot="scroll-area-scrollbar"
      data-orientation={orientation}
      orientation={orientation}
      {...sx(className, styles.scrollbar, orientation === "vertical" ? styles.vertical : styles.horizontal, xstyle)}
      {...props}
    >
      <ScrollAreaPrimitive.ScrollAreaThumb data-slot="scroll-area-thumb" {...stylex.props(styles.thumb)} />
    </ScrollAreaPrimitive.ScrollAreaScrollbar>
  )
}

export { ScrollArea, ScrollBar }
