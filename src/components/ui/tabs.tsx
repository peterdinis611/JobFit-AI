"use client"

import * as React from "react"
import { Tabs as TabsPrimitive } from "radix-ui"
import * as stylex from "@stylexjs/stylex"
import { color } from "@/styles/tokens.stylex"
import { sx, type XStyle } from "@/lib/sx"

export type TabsListVariant = "default" | "line"

const styles = stylex.create({
  tabs: {
    display: "flex",
    gap: "0.5rem",
    flexDirection: "column",
  },
  list: {
    display: "inline-flex",
    width: "fit-content",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: "0.5rem",
    padding: 3,
    color: color.mutedForeground,
    height: "2rem",
  },
  listDefault: {
    backgroundColor: color.muted,
  },
  listLine: {
    gap: "0.25rem",
    backgroundColor: "transparent",
    borderRadius: 0,
  },
  trigger: {
    position: "relative",
    display: "inline-flex",
    height: "calc(100% - 1px)",
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: "0.375rem",
    borderRadius: "0.375rem",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "transparent",
    paddingInline: "0.375rem",
    paddingBlock: "0.125rem",
    fontSize: "0.875rem",
    fontWeight: 500,
    whiteSpace: "nowrap",
    color: {
      default: "color-mix(in srgb, var(--foreground) 60%, transparent)",
      ":hover": color.foreground,
    },
    backgroundColor: "transparent",
    outline: "none",
    ":disabled": {
      pointerEvents: "none",
      opacity: 0.5,
    },
  },
  content: {
    flex: 1,
    fontSize: "0.875rem",
    outline: "none",
  },
})

function Tabs({
  className,
  xstyle,
  orientation = "horizontal",
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Root> & { xstyle?: XStyle }) {
  return (
    <TabsPrimitive.Root
      data-slot="tabs"
      data-orientation={orientation}
      {...sx(className, styles.tabs, xstyle)}
      {...props}
    />
  )
}

function TabsList({
  className,
  xstyle,
  variant = "default",
  ...props
}: React.ComponentProps<typeof TabsPrimitive.List> & {
  variant?: TabsListVariant
  xstyle?: XStyle
}) {
  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      data-variant={variant}
      {...sx(className, styles.list, variant === "line" ? styles.listLine : styles.listDefault, xstyle)}
      {...props}
    />
  )
}

function TabsTrigger({
  className,
  xstyle,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Trigger> & { xstyle?: XStyle }) {
  return (
    <TabsPrimitive.Trigger data-slot="tabs-trigger" {...sx(className, styles.trigger, xstyle)} {...props} />
  )
}

function TabsContent({
  className,
  xstyle,
  ...props
}: React.ComponentProps<typeof TabsPrimitive.Content> & { xstyle?: XStyle }) {
  return (
    <TabsPrimitive.Content data-slot="tabs-content" {...sx(className, styles.content, xstyle)} {...props} />
  )
}

export { Tabs, TabsList, TabsTrigger, TabsContent }
