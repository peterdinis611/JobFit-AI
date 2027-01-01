"use client"

import * as React from "react"
import { Dialog as DialogPrimitive } from "radix-ui"
import { XIcon } from "@/components/icons"
import * as stylex from "@stylexjs/stylex"
import { color, radius } from "@/styles/tokens.stylex"
import { sx, type XStyle } from "@/lib/sx"
import { Button } from "@/components/ui/button"

const styles = stylex.create({
  overlay: {
    position: "fixed",
    inset: 0,
    isolation: "isolate",
    zIndex: 50,
    backgroundColor: "rgb(0 0 0 / 0.1)",
    backdropFilter: "blur(4px)",
  },
  content: {
    position: "fixed",
    top: "50%",
    left: "50%",
    zIndex: 50,
    display: "grid",
    width: "100%",
    maxWidth: {
      default: "calc(100% - 2rem)",
      "@media (min-width: 640px)": "24rem",
    },
    transform: "translate(-50%, -50%)",
    gap: "1rem",
    borderRadius: radius.xl,
    backgroundColor: color.popover,
    padding: "1rem",
    fontSize: "0.875rem",
    color: color.popoverForeground,
    boxShadow: "0 0 0 1px color-mix(in srgb, var(--foreground) 10%, transparent)",
    outline: "none",
  },
  close: {
    position: "absolute",
    top: "0.5rem",
    right: "0.5rem",
  },
  header: {
    display: "flex",
    flexDirection: "column",
    gap: "0.5rem",
  },
  footer: {
    marginInline: "-1rem",
    marginBottom: "-1rem",
    display: "flex",
    flexDirection: {
      default: "column-reverse",
      "@media (min-width: 640px)": "row",
    },
    justifyContent: {
      default: null,
      "@media (min-width: 640px)": "flex-end",
    },
    gap: "0.5rem",
    borderBottomLeftRadius: radius.xl,
    borderBottomRightRadius: radius.xl,
    borderTopWidth: 1,
    borderTopStyle: "solid",
    borderTopColor: color.border,
    backgroundColor: "color-mix(in srgb, var(--muted) 50%, transparent)",
    padding: "1rem",
  },
  title: {
    fontFamily: "var(--font-heading)",
    fontSize: "1rem",
    lineHeight: 1,
    fontWeight: 500,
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
