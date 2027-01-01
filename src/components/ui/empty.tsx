import * as React from "react"
import * as stylex from "@stylexjs/stylex"
import { color } from "@/styles/tokens.stylex"
import { sx, type XStyle } from "@/lib/sx"

const styles = stylex.create({
  empty: {
    display: "flex",
    width: "100%",
    minWidth: 0,
    flex: 1,
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: "1rem",
    borderRadius: "0.75rem",
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: color.border,
    padding: "1.5rem",
    textAlign: "center",
  },
  header: {
    display: "flex",
    maxWidth: "24rem",
    flexDirection: "column",
    alignItems: "center",
    gap: "0.5rem",
  },
  media: {
    marginBottom: "0.5rem",
    display: "flex",
    flexShrink: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  mediaIcon: {
    width: "2rem",
    height: "2rem",
    borderRadius: "0.5rem",
    backgroundColor: color.muted,
    color: color.foreground,
  },
  title: {
    fontFamily: "var(--font-heading)",
    fontSize: "0.875rem",
    fontWeight: 500,
    letterSpacing: "-0.01em",
  },
  description: {
    fontSize: "0.875rem",
    lineHeight: 1.625,
    color: color.mutedForeground,
  },
  content: {
    display: "flex",
    width: "100%",
    maxWidth: "24rem",
    minWidth: 0,
    flexDirection: "column",
    alignItems: "center",
    gap: "0.625rem",
    fontSize: "0.875rem",
  },
})

function Empty({ className, xstyle, ...props }: React.ComponentProps<"div"> & { xstyle?: XStyle }) {
  return <div data-slot="empty" {...sx(className, styles.empty, xstyle)} {...props} />
}
function EmptyHeader({ className, xstyle, ...props }: React.ComponentProps<"div"> & { xstyle?: XStyle }) {
  return <div data-slot="empty-header" {...sx(className, styles.header, xstyle)} {...props} />
}
function EmptyMedia({
  className,
  xstyle,
  variant = "default",
  ...props
}: React.ComponentProps<"div"> & { variant?: "default" | "icon"; xstyle?: XStyle }) {
  return (
    <div
      data-slot="empty-icon"
      data-variant={variant}
      {...sx(className, styles.media, variant === "icon" && styles.mediaIcon, xstyle)}
      {...props}
    />
  )
}
function EmptyTitle({ className, xstyle, ...props }: React.ComponentProps<"div"> & { xstyle?: XStyle }) {
  return <div data-slot="empty-title" {...sx(className, styles.title, xstyle)} {...props} />
}
function EmptyDescription({ className, xstyle, ...props }: React.ComponentProps<"p"> & { xstyle?: XStyle }) {
  return <div data-slot="empty-description" {...sx(className, styles.description, xstyle)} {...props} />
}
function EmptyContent({ className, xstyle, ...props }: React.ComponentProps<"div"> & { xstyle?: XStyle }) {
  return <div data-slot="empty-content" {...sx(className, styles.content, xstyle)} {...props} />
}

export { Empty, EmptyHeader, EmptyTitle, EmptyDescription, EmptyContent, EmptyMedia }
