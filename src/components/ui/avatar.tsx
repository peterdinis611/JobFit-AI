"use client"

import * as React from "react"
import { Avatar as AvatarPrimitive } from "radix-ui"
import * as stylex from "@stylexjs/stylex"
import { color } from "@/styles/tokens.stylex"
import { sx, type XStyle } from "@/lib/sx"

const styles = stylex.create({
  root: {
    position: "relative",
    display: "flex",
    width: "2rem",
    height: "2rem",
    flexShrink: 0,
    borderRadius: 999,
    userSelect: "none",
    overflow: "hidden",
  },
  sm: { width: "1.5rem", height: "1.5rem" },
  lg: { width: "2.5rem", height: "2.5rem" },
  image: {
    aspectRatio: "1 / 1",
    width: "100%",
    height: "100%",
    borderRadius: 999,
    objectFit: "cover",
  },
  fallback: {
    display: "flex",
    width: "100%",
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 999,
    backgroundColor: color.muted,
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  badge: {
    position: "absolute",
    right: 0,
    bottom: 0,
    zIndex: 10,
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 999,
    backgroundColor: color.primary,
    color: color.primaryForeground,
    boxShadow: "0 0 0 2px var(--background)",
  },
  group: {
    display: "flex",
  },
  groupCount: {
    position: "relative",
    display: "flex",
    width: "2rem",
    height: "2rem",
    flexShrink: 0,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 999,
    backgroundColor: color.muted,
    fontSize: "0.875rem",
    color: color.mutedForeground,
    boxShadow: "0 0 0 2px var(--background)",
  },
})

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
