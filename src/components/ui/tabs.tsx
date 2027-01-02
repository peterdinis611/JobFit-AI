"use client"

import * as React from "react"
import { Tabs as TabsPrimitive } from "radix-ui"
import { sx, type XStyle } from "@/lib/sx"

import { styles } from "@/styles/components/ui/tabs.stylex";
export type TabsListVariant = "default" | "line"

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
