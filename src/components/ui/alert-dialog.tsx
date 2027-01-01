"use client"

import * as React from "react"
import { AlertDialog as AlertDialogPrimitive } from "radix-ui"
import * as stylex from "@stylexjs/stylex"
import { color, radius } from "@/styles/tokens.stylex"
import { sx, type XStyle } from "@/lib/sx"
import { Button, type ButtonSize, type ButtonVariant } from "@/components/ui/button"

const styles = stylex.create({
  overlay: {
    position: "fixed",
    inset: 0,
    zIndex: 50,
    backgroundColor: "rgb(0 0 0 / 0.1)",
  },
  content: {
    position: "fixed",
    top: "50%",
    left: "50%",
    zIndex: 50,
    display: "grid",
    width: "100%",
    maxWidth: {
      default: "20rem",
      "@media (min-width: 640px)": "24rem",
    },
    transform: "translate(-50%, -50%)",
    gap: "1rem",
    borderRadius: radius.xl,
    backgroundColor: color.popover,
    padding: "1rem",
    color: color.popoverForeground,
    boxShadow: "0 0 0 1px color-mix(in srgb, var(--foreground) 10%, transparent)",
    outline: "none",
  },
  header: {
    display: "grid",
    gap: "0.375rem",
    textAlign: {
      default: "center",
      "@media (min-width: 640px)": "left",
    },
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
    borderTopWidth: 1,
    borderTopStyle: "solid",
    borderTopColor: color.border,
    backgroundColor: "color-mix(in srgb, var(--muted) 50%, transparent)",
    padding: "1rem",
  },
  media: {
    marginBottom: "0.5rem",
    display: "inline-flex",
    width: "2.5rem",
    height: "2.5rem",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: "0.375rem",
    backgroundColor: color.muted,
  },
  title: {
    fontFamily: "var(--font-heading)",
    fontSize: "1rem",
    fontWeight: 500,
  },
  description: {
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
})

function AlertDialog({ ...props }: React.ComponentProps<typeof AlertDialogPrimitive.Root>) {
  return <AlertDialogPrimitive.Root data-slot="alert-dialog" {...props} />
}

function AlertDialogTrigger({ ...props }: React.ComponentProps<typeof AlertDialogPrimitive.Trigger>) {
  return <AlertDialogPrimitive.Trigger data-slot="alert-dialog-trigger" {...props} />
}

function AlertDialogPortal({ ...props }: React.ComponentProps<typeof AlertDialogPrimitive.Portal>) {
  return <AlertDialogPrimitive.Portal data-slot="alert-dialog-portal" {...props} />
}

function AlertDialogOverlay({
  className,
  xstyle,
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Overlay> & { xstyle?: XStyle }) {
  return (
    <AlertDialogPrimitive.Overlay
      data-slot="alert-dialog-overlay"
      {...sx(className, styles.overlay, xstyle)}
      {...props}
    />
  )
}

function AlertDialogContent({
  className,
  xstyle,
  size = "default",
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Content> & {
  size?: "default" | "sm"
  xstyle?: XStyle
}) {
  return (
    <AlertDialogPortal>
      <AlertDialogOverlay />
      <AlertDialogPrimitive.Content
        data-slot="alert-dialog-content"
        data-size={size}
        {...sx(className, styles.content, xstyle)}
        {...props}
      />
    </AlertDialogPortal>
  )
}

function AlertDialogHeader({ className, xstyle, ...props }: React.ComponentProps<"div"> & { xstyle?: XStyle }) {
  return <div data-slot="alert-dialog-header" {...sx(className, styles.header, xstyle)} {...props} />
}

function AlertDialogFooter({ className, xstyle, ...props }: React.ComponentProps<"div"> & { xstyle?: XStyle }) {
  return <div data-slot="alert-dialog-footer" {...sx(className, styles.footer, xstyle)} {...props} />
}

function AlertDialogMedia({ className, xstyle, ...props }: React.ComponentProps<"div"> & { xstyle?: XStyle }) {
  return <div data-slot="alert-dialog-media" {...sx(className, styles.media, xstyle)} {...props} />
}

function AlertDialogTitle({
  className,
  xstyle,
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Title> & { xstyle?: XStyle }) {
  return (
    <AlertDialogPrimitive.Title data-slot="alert-dialog-title" {...sx(className, styles.title, xstyle)} {...props} />
  )
}

function AlertDialogDescription({
  className,
  xstyle,
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Description> & { xstyle?: XStyle }) {
  return (
    <AlertDialogPrimitive.Description
      data-slot="alert-dialog-description"
      {...sx(className, styles.description, xstyle)}
      {...props}
    />
  )
}

function AlertDialogAction({
  className,
  xstyle,
  variant = "default",
  size = "default",
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Action> & {
  variant?: ButtonVariant
  size?: ButtonSize
  xstyle?: XStyle
}) {
  return (
    <Button variant={variant} size={size} xstyle={xstyle} asChild>
      <AlertDialogPrimitive.Action data-slot="alert-dialog-action" className={className} {...props} />
    </Button>
  )
}

function AlertDialogCancel({
  className,
  xstyle,
  variant = "outline",
  size = "default",
  ...props
}: React.ComponentProps<typeof AlertDialogPrimitive.Cancel> & {
  variant?: ButtonVariant
  size?: ButtonSize
  xstyle?: XStyle
}) {
  return (
    <Button variant={variant} size={size} xstyle={xstyle} asChild>
      <AlertDialogPrimitive.Cancel data-slot="alert-dialog-cancel" className={className} {...props} />
    </Button>
  )
}

export {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogOverlay,
  AlertDialogPortal,
  AlertDialogTitle,
  AlertDialogTrigger,
}
