import * as React from "react"

import { styles } from "@/styles/components/ui/empty.stylex";
import { sx, type XStyle } from "@/lib/sx"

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
