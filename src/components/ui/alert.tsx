import * as React from "react"
import * as stylex from "@stylexjs/stylex"
import { color } from "@/styles/tokens.stylex"
import { sx, type XStyle } from "@/lib/sx"

export type AlertVariant = "default" | "destructive"

const styles = stylex.create({
  alert: {
    position: "relative",
    display: "grid",
    width: "100%",
    gap: "0.125rem",
    borderRadius: "0.5rem",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
    paddingInline: "0.625rem",
    paddingBlock: "0.5rem",
    textAlign: "left",
    fontSize: "0.875rem",
  },
  default: {
    backgroundColor: color.card,
    color: color.cardForeground,
  },
  destructive: {
    backgroundColor: color.card,
    color: color.destructive,
  },
  title: {
    fontWeight: 500,
  },
  description: {
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  action: {
    position: "absolute",
    top: "0.5rem",
    right: "0.5rem",
  },
})

function Alert({
  className,
  xstyle,
  variant = "default",
  ...props
}: React.ComponentProps<"div"> & { variant?: AlertVariant; xstyle?: XStyle }) {
  return (
    <div
      data-slot="alert"
      role="alert"
      {...sx(className, styles.alert, variant === "destructive" ? styles.destructive : styles.default, xstyle)}
      {...props}
    />
  )
}

function AlertTitle({ className, xstyle, ...props }: React.ComponentProps<"div"> & { xstyle?: XStyle }) {
  return <div data-slot="alert-title" {...sx(className, styles.title, xstyle)} {...props} />
}

function AlertDescription({ className, xstyle, ...props }: React.ComponentProps<"div"> & { xstyle?: XStyle }) {
  return <div data-slot="alert-description" {...sx(className, styles.description, xstyle)} {...props} />
}

function AlertAction({ className, xstyle, ...props }: React.ComponentProps<"div"> & { xstyle?: XStyle }) {
  return <div data-slot="alert-action" {...sx(className, styles.action, xstyle)} {...props} />
}

export { Alert, AlertTitle, AlertDescription, AlertAction }
