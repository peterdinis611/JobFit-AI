import * as React from "react"

import { styles } from "@/styles/components/ui/card.stylex";
import { sx, type XStyle } from "@/lib/sx"

function Card({
  className,
  xstyle,
  size = "default",
  ...props
}: React.ComponentProps<"div"> & { size?: "default" | "sm"; xstyle?: XStyle }) {
  return (
    <div
      data-slot="card"
      data-size={size}
      {...sx(className, styles.card, size === "sm" && styles.cardSm, xstyle)}
      {...props}
    />
  )
}

function CardHeader({ className, xstyle, ...props }: React.ComponentProps<"div"> & { xstyle?: XStyle }) {
  return <div data-slot="card-header" {...sx(className, styles.header, xstyle)} {...props} />
}

function CardTitle({ className, xstyle, ...props }: React.ComponentProps<"div"> & { xstyle?: XStyle }) {
  return <div data-slot="card-title" {...sx(className, styles.title, xstyle)} {...props} />
}

function CardDescription({ className, xstyle, ...props }: React.ComponentProps<"div"> & { xstyle?: XStyle }) {
  return <div data-slot="card-description" {...sx(className, styles.description, xstyle)} {...props} />
}

function CardAction({ className, xstyle, ...props }: React.ComponentProps<"div"> & { xstyle?: XStyle }) {
  return <div data-slot="card-action" {...sx(className, styles.action, xstyle)} {...props} />
}

function CardContent({ className, xstyle, ...props }: React.ComponentProps<"div"> & { xstyle?: XStyle }) {
  return <div data-slot="card-content" {...sx(className, styles.content, xstyle)} {...props} />
}

function CardFooter({ className, xstyle, ...props }: React.ComponentProps<"div"> & { xstyle?: XStyle }) {
  return <div data-slot="card-footer" {...sx(className, styles.footer, xstyle)} {...props} />
}

export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardAction,
  CardDescription,
  CardContent,
}
