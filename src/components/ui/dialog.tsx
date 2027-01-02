"use client"

import * as React from "react"
import { Dialog as DialogPrimitive } from "radix-ui"
import { XIcon } from "@/components/icons"
import * as stylex from "@stylexjs/stylex"
import { sx, type XStyle } from "@/lib/sx"

import { styles } from "@/styles/components/ui/dialog.stylex";
import { Button } from "@/components/ui/button"

function Dialog({ ...props }: React.ComponentProps<typeof DialogPrimitive.Root>) {
  return <DialogPrimitive.Root data-slot="dialog" {...props} />
}

function DialogTrigger({ ...props }: React.ComponentProps<typeof DialogPrimitive.Trigger>) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />
}

function DialogPortal({ ...props }: React.ComponentProps<typeof DialogPrimitive.Portal>) {
  return <DialogPrimitive.Portal data-slot="dialog-portal" {...props} />
}

function DialogClose({ ...props }: React.ComponentProps<typeof DialogPrimitive.Close>) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />
}

function DialogOverlay({
  className,
  xstyle,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Overlay> & { xstyle?: XStyle }) {
  return (
    <DialogPrimitive.Overlay
      data-slot="dialog-overlay"
      {...sx(className, styles.overlay, xstyle)}
      {...props}
    />
  )
}

function DialogContent({
  className,
  xstyle,
  children,
  showCloseButton = true,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Content> & {
  showCloseButton?: boolean
  xstyle?: XStyle
}) {
  return (
    <DialogPortal>
      <DialogOverlay />
      <DialogPrimitive.Content
        data-slot="dialog-content"
        {...sx(className, styles.content, xstyle)}
        {...props}
      >
        {children}
        {showCloseButton && (
          <DialogPrimitive.Close data-slot="dialog-close" asChild>
            <Button variant="ghost" size="icon-sm" xstyle={styles.close}>
              <XIcon />
              <span {...stylex.props(styles.srOnly)}>Close</span>
            </Button>
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Content>
    </DialogPortal>
  )
}

function DialogHeader({ className, xstyle, ...props }: React.ComponentProps<"div"> & { xstyle?: XStyle }) {
  return <div data-slot="dialog-header" {...sx(className, styles.header, xstyle)} {...props} />
}

function DialogFooter({
  className,
  xstyle,
  showCloseButton = false,
  children,
  ...props
}: React.ComponentProps<"div"> & { showCloseButton?: boolean; xstyle?: XStyle }) {
  return (
    <div data-slot="dialog-footer" {...sx(className, styles.footer, xstyle)} {...props}>
      {children}
      {showCloseButton && (
        <DialogPrimitive.Close asChild>
          <Button variant="outline">Close</Button>
        </DialogPrimitive.Close>
      )}
    </div>
  )
}

function DialogTitle({
  className,
  xstyle,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Title> & { xstyle?: XStyle }) {
  return <DialogPrimitive.Title data-slot="dialog-title" {...sx(className, styles.title, xstyle)} {...props} />
}

function DialogDescription({
  className,
  xstyle,
  ...props
}: React.ComponentProps<typeof DialogPrimitive.Description> & { xstyle?: XStyle }) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      {...sx(className, styles.description, xstyle)}
      {...props}
    />
  )
}

export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
}
