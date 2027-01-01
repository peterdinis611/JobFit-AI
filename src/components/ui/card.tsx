import * as React from "react"
import * as stylex from "@stylexjs/stylex"
import { color, radius } from "@/styles/tokens.stylex"
import { sx, type XStyle } from "@/lib/sx"

const styles = stylex.create({
  card: {
    display: "flex",
    flexDirection: "column",
    gap: "1rem",
    overflow: "hidden",
    borderRadius: radius.xxl,
    backgroundColor: color.card,
    paddingBlock: "1rem",
    fontSize: "0.875rem",
    color: color.cardForeground,
    boxShadow: "0 0 0 1px var(--border)",
  },
  cardSm: {
    gap: "0.75rem",
    paddingBlock: "0.75rem",
  },
  header: {
    display: "grid",
    alignItems: "start",
    gap: "0.25rem",
    paddingInline: "1rem",
  },
  title: {
    fontFamily: "var(--font-heading)",
    fontSize: "1rem",
    lineHeight: 1.375,
    fontWeight: 500,
  },
  description: {
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  action: {
    gridColumnStart: "2",
    gridRow: "span 2",
    alignSelf: "start",
    justifySelf: "end",
  },
  content: {
    paddingInline: "1rem",
  },
  footer: {
    display: "flex",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopStyle: "solid",
    borderTopColor: color.border,
    backgroundColor: "color-mix(in srgb, var(--muted) 50%, transparent)",
    padding: "1rem",
  },
})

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
