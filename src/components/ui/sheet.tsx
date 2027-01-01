"use client"

import * as React from "react"
import { Dialog as SheetPrimitive } from "radix-ui"
import { XIcon } from "@/components/icons"
import * as stylex from "@stylexjs/stylex"
import { color } from "@/styles/tokens.stylex"
import { sx, type XStyle } from "@/lib/sx"
import { Button } from "@/components/ui/button"

const styles = stylex.create({
  overlay: {
    position: "fixed",
    inset: 0,
    zIndex: 50,
    backgroundColor: "rgb(0 0 0 / 0.1)",
  },
  content: {
    position: "fixed",
    zIndex: 50,
    display: "flex",
    flexDirection: "column",
    gap: "1rem",
    backgroundColor: color.popover,
    fontSize: "0.875rem",
    color: color.popoverForeground,
    boxShadow: "0 10px 30px rgb(0 0 0 / 0.12)",
    transitionProperty: "transform, opacity",
    transitionDuration: "200ms",
  },
  right: {
    insetBlock: 0,
    right: 0,
    height: "100%",
    width: "75%",
    maxWidth: { default: null, "@media (min-width: 640px)": "24rem" },
    borderLeftWidth: 1,
    borderLeftStyle: "solid",
    borderLeftColor: color.border,
  },
  left: {
    insetBlock: 0,
    left: 0,
    height: "100%",
    width: "75%",
    maxWidth: { default: null, "@media (min-width: 640px)": "24rem" },
    borderRightWidth: 1,
    borderRightStyle: "solid",
    borderRightColor: color.border,
  },
  top: {
    insetInline: 0,
    top: 0,
    height: "auto",
    borderBottomWidth: 1,
    borderBottomStyle: "solid",
    borderBottomColor: color.border,
  },
  bottom: {
    insetInline: 0,
    bottom: 0,
    height: "auto",
    borderTopWidth: 1,
    borderTopStyle: "solid",
    borderTopColor: color.border,
  },
  close: {
    position: "absolute",
    top: "0.75rem",
    right: "0.75rem",
  },
  header: {
    display: "flex",
    flexDirection: "column",
    gap: "0.125rem",
    padding: "1rem",
  },
  footer: {
    marginTop: "auto",
    display: "flex",
    flexDirection: "column",
    gap: "0.5rem",
    padding: "1rem",
  },
  title: {
    fontFamily: "var(--font-heading)",
    fontSize: "1rem",
    fontWeight: 500,
    color: color.foreground,
  },
  description: {
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  srOnly: {
    position: "absolute",
    width: 1,
    height: 1,
    padding: 0,
    margin: -1,
    overflow: "hidden",
    clip: "rect(0, 0, 0, 0)",
    whiteSpace: "nowrap",
    borderWidth: 0,
  },
})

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
