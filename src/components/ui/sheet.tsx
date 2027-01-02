"use client"

import * as React from "react"
import { Dialog as SheetPrimitive } from "radix-ui"
import { XIcon } from "@/components/icons"
import * as stylex from "@stylexjs/stylex"
import { sx, type XStyle } from "@/lib/sx"

import { styles } from "@/styles/components/ui/sheet.stylex";
import { Button } from "@/components/ui/button"

const sideStyles = {
  top: styles.top,
  right: styles.right,
  bottom: styles.bottom,
  left: styles.left,
} as const

function Sheet({ ...props }: React.ComponentProps<typeof SheetPrimitive.Root>) {
  return <SheetPrimitive.Root data-slot="sheet" {...props} />
}

function SheetTrigger({ ...props }: React.ComponentProps<typeof SheetPrimitive.Trigger>) {
  return <SheetPrimitive.Trigger data-slot="sheet-trigger" {...props} />
}

function SheetClose({ ...props }: React.ComponentProps<typeof SheetPrimitive.Close>) {
  return <SheetPrimitive.Close data-slot="sheet-close" {...props} />
}

function SheetPortal({ ...props }: React.ComponentProps<typeof SheetPrimitive.Portal>) {
  return <SheetPrimitive.Portal data-slot="sheet-portal" {...props} />
}

function SheetOverlay({
  className,
  xstyle,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Overlay> & { xstyle?: XStyle }) {
  return (
    <SheetPrimitive.Overlay
      data-slot="sheet-overlay"
      {...sx(className, styles.overlay, xstyle)}
      {...props}
    />
  )
}

function SheetContent({
  className,
  xstyle,
  children,
  side = "right",
  showCloseButton = true,
  overlayClassName,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Content> & {
  side?: "top" | "right" | "bottom" | "left"
  showCloseButton?: boolean
  overlayClassName?: string
  xstyle?: XStyle
}) {
  return (
    <SheetPortal>
      <SheetOverlay className={overlayClassName} />
      <SheetPrimitive.Content
        data-slot="sheet-content"
        data-side={side}
        {...sx(className, styles.content, sideStyles[side], xstyle)}
        {...props}
      >
        {children}
        {showCloseButton && (
          <SheetPrimitive.Close data-slot="sheet-close" asChild>
            <Button variant="ghost" size="icon-sm" xstyle={styles.close}>
              <XIcon />
              <span {...stylex.props(styles.srOnly)}>Close</span>
            </Button>
          </SheetPrimitive.Close>
        )}
      </SheetPrimitive.Content>
    </SheetPortal>
  )
}

function SheetHeader({ className, xstyle, ...props }: React.ComponentProps<"div"> & { xstyle?: XStyle }) {
  return <div data-slot="sheet-header" {...sx(className, styles.header, xstyle)} {...props} />
}

function SheetFooter({ className, xstyle, ...props }: React.ComponentProps<"div"> & { xstyle?: XStyle }) {
  return <div data-slot="sheet-footer" {...sx(className, styles.footer, xstyle)} {...props} />
}

function SheetTitle({
  className,
  xstyle,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Title> & { xstyle?: XStyle }) {
  return <SheetPrimitive.Title data-slot="sheet-title" {...sx(className, styles.title, xstyle)} {...props} />
}

function SheetDescription({
  className,
  xstyle,
  ...props
}: React.ComponentProps<typeof SheetPrimitive.Description> & { xstyle?: XStyle }) {
  return (
    <SheetPrimitive.Description
      data-slot="sheet-description"
      {...sx(className, styles.description, xstyle)}
      {...props}
    />
  )
}

export {
  Sheet,
  SheetTrigger,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetDescription,
}
