"use client"

import * as React from "react"
import { Avatar as AvatarPrimitive } from "radix-ui"
import { sx, type XStyle } from "@/lib/sx"

import { styles } from "@/styles/components/ui/avatar.stylex";
function Avatar({
  className,
  xstyle,
  size = "default",
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Root> & {
  size?: "default" | "sm" | "lg"
  xstyle?: XStyle
}) {
  return (
    <AvatarPrimitive.Root
      data-slot="avatar"
      data-size={size}
      {...sx(className, styles.root, size === "sm" && styles.sm, size === "lg" && styles.lg, xstyle)}
      {...props}
    />
  )
}

function AvatarImage({
  className,
  xstyle,
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Image> & { xstyle?: XStyle }) {
  return <AvatarPrimitive.Image data-slot="avatar-image" {...sx(className, styles.image, xstyle)} {...props} />
}

function AvatarFallback({
  className,
  xstyle,
  ...props
}: React.ComponentProps<typeof AvatarPrimitive.Fallback> & { xstyle?: XStyle }) {
  return (
    <AvatarPrimitive.Fallback data-slot="avatar-fallback" {...sx(className, styles.fallback, xstyle)} {...props} />
  )
}

function AvatarBadge({ className, xstyle, ...props }: React.ComponentProps<"span"> & { xstyle?: XStyle }) {
  return <span data-slot="avatar-badge" {...sx(className, styles.badge, xstyle)} {...props} />
}

function AvatarGroup({ className, xstyle, ...props }: React.ComponentProps<"div"> & { xstyle?: XStyle }) {
  return <div data-slot="avatar-group" {...sx(className, styles.group, xstyle)} {...props} />
}

function AvatarGroupCount({ className, xstyle, ...props }: React.ComponentProps<"div"> & { xstyle?: XStyle }) {
  return <div data-slot="avatar-group-count" {...sx(className, styles.groupCount, xstyle)} {...props} />
}

export { Avatar, AvatarImage, AvatarFallback, AvatarGroup, AvatarGroupCount, AvatarBadge }
