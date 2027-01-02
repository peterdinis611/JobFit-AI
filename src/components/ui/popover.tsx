"use client"

import * as React from "react"
import { Popover as PopoverPrimitive } from "radix-ui"
import { sx, type XStyle } from "@/lib/sx"

import { styles } from "@/styles/components/ui/popover.stylex";
function Popover({ ...props }: React.ComponentProps<typeof PopoverPrimitive.Root>) {
  return <PopoverPrimitive.Root data-slot="popover" {...props} />
}
function PopoverTrigger({ ...props }: React.ComponentProps<typeof PopoverPrimitive.Trigger>) {
  return <PopoverPrimitive.Trigger data-slot="popover-trigger" {...props} />
}
function PopoverAnchor({ ...props }: React.ComponentProps<typeof PopoverPrimitive.Anchor>) {
  return <PopoverPrimitive.Anchor data-slot="popover-anchor" {...props} />
}

function PopoverContent({
  className,
  xstyle,
  align = "center",
  sideOffset = 4,
  ...props
}: React.ComponentProps<typeof PopoverPrimitive.Content> & { xstyle?: XStyle }) {
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        data-slot="popover-content"
        align={align}
        sideOffset={sideOffset}
        {...sx(className, styles.content, xstyle)}
        {...props}
      />
    </PopoverPrimitive.Portal>
  )
}

function PopoverHeader({ className, xstyle, ...props }: React.ComponentProps<"div"> & { xstyle?: XStyle }) {
  return <div data-slot="popover-header" {...sx(className, styles.header, xstyle)} {...props} />
}
function PopoverTitle({ className, xstyle, ...props }: React.ComponentProps<"h2"> & { xstyle?: XStyle }) {
  return <div data-slot="popover-title" {...sx(className, styles.title, xstyle)} {...props} />
}
function PopoverDescription({ className, xstyle, ...props }: React.ComponentProps<"p"> & { xstyle?: XStyle }) {
  return <p data-slot="popover-description" {...sx(className, styles.description, xstyle)} {...props} />
}

export {
  Popover,
  PopoverAnchor,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
}
