import * as React from "react"

import { styles } from "@/styles/components/ui/alert.stylex";
import { sx, type XStyle } from "@/lib/sx"

export type AlertVariant = "default" | "destructive"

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
