"use client"

import * as React from "react"
import { DropdownMenu as DropdownMenuPrimitive } from "radix-ui"
import { CheckIcon, ChevronRightIcon } from "@/components/icons"
import * as stylex from "@stylexjs/stylex"
import { color } from "@/styles/tokens.stylex"
import { sx, type XStyle } from "@/lib/sx"

const styles = stylex.create({
  content: {
    zIndex: 50,
    maxHeight: "var(--radix-dropdown-menu-content-available-height)",
    minWidth: "8rem",
    overflowX: "hidden",
    overflowY: "auto",
    borderRadius: "0.5rem",
    backgroundColor: color.popover,
    padding: "0.25rem",
    color: color.popoverForeground,
    boxShadow: "0 8px 24px rgb(0 0 0 / 0.12)",
  },
  item: {
    position: "relative",
    display: "flex",
    cursor: "default",
    alignItems: "center",
    gap: "0.375rem",
    borderRadius: "0.375rem",
    paddingInline: "0.375rem",
    paddingBlock: "0.25rem",
    fontSize: "0.875rem",
    outline: "none",
    userSelect: "none",
    ":focus": {
      backgroundColor: color.accent,
      color: color.accentForeground,
    },
  },
  itemInset: {
    paddingLeft: "1.75rem",
  },
  destructive: {
    color: color.destructive,
  },
  checkboxItem: {
    position: "relative",
    display: "flex",
    cursor: "default",
    alignItems: "center",
    gap: "0.375rem",
    borderRadius: "0.375rem",
    paddingBlock: "0.25rem",
    paddingRight: "2rem",
    paddingLeft: "0.375rem",
    fontSize: "0.875rem",
    outline: "none",
    userSelect: "none",
    ":focus": {
      backgroundColor: color.accent,
      color: color.accentForeground,
    },
  },
  indicator: {
    pointerEvents: "none",
    position: "absolute",
    right: "0.5rem",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  label: {
    paddingInline: "0.375rem",
    paddingBlock: "0.25rem",
    fontSize: "0.75rem",
    fontWeight: 500,
    color: color.mutedForeground,
  },
  separator: {
    marginInline: "-0.25rem",
    marginBlock: "0.25rem",
    height: 1,
    backgroundColor: color.border,
  },
  shortcut: {
    marginLeft: "auto",
    fontSize: "0.75rem",
    letterSpacing: "0.1em",
    color: color.mutedForeground,
  },
  subTrigger: {
    display: "flex",
    cursor: "default",
    alignItems: "center",
    gap: "0.375rem",
    borderRadius: "0.375rem",
    paddingInline: "0.375rem",
    paddingBlock: "0.25rem",
    fontSize: "0.875rem",
    outline: "none",
    userSelect: "none",
    ":focus": {
      backgroundColor: color.accent,
      color: color.accentForeground,
    },
  },
  subIcon: {
    marginLeft: "auto",
  },
  subContent: {
    zIndex: 50,
    minWidth: 96,
    overflow: "hidden",
    borderRadius: "0.5rem",
    backgroundColor: color.popover,
    padding: "0.25rem",
    color: color.popoverForeground,
    boxShadow: "0 10px 28px rgb(0 0 0 / 0.14)",
  },
})

function DropdownMenu({ ...props }: React.ComponentProps<typeof DropdownMenuPrimitive.Root>) {
  return <DropdownMenuPrimitive.Root data-slot="dropdown-menu" {...props} />
}
function DropdownMenuPortal({ ...props }: React.ComponentProps<typeof DropdownMenuPrimitive.Portal>) {
  return <DropdownMenuPrimitive.Portal data-slot="dropdown-menu-portal" {...props} />
}
function DropdownMenuTrigger({ ...props }: React.ComponentProps<typeof DropdownMenuPrimitive.Trigger>) {
  return <DropdownMenuPrimitive.Trigger data-slot="dropdown-menu-trigger" {...props} />
}
function DropdownMenuGroup({ ...props }: React.ComponentProps<typeof DropdownMenuPrimitive.Group>) {
  return <DropdownMenuPrimitive.Group data-slot="dropdown-menu-group" {...props} />
}
function DropdownMenuRadioGroup({ ...props }: React.ComponentProps<typeof DropdownMenuPrimitive.RadioGroup>) {
  return <DropdownMenuPrimitive.RadioGroup data-slot="dropdown-menu-radio-group" {...props} />
}
function DropdownMenuSub({ ...props }: React.ComponentProps<typeof DropdownMenuPrimitive.Sub>) {
  return <DropdownMenuPrimitive.Sub data-slot="dropdown-menu-sub" {...props} />
}

function DropdownMenuContent({
  className,
  xstyle,
  align = "start",
  sideOffset = 4,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Content> & { xstyle?: XStyle }) {
  return (
    <DropdownMenuPrimitive.Portal>
      <DropdownMenuPrimitive.Content
        data-slot="dropdown-menu-content"
        sideOffset={sideOffset}
        align={align}
        {...sx(className, styles.content, xstyle)}
        {...props}
      />
    </DropdownMenuPrimitive.Portal>
  )
}

function DropdownMenuItem({
  className,
  xstyle,
  inset,
  variant = "default",
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Item> & {
  inset?: boolean
  variant?: "default" | "destructive"
  xstyle?: XStyle
}) {
  return (
    <DropdownMenuPrimitive.Item
      data-slot="dropdown-menu-item"
      data-inset={inset}
      data-variant={variant}
      {...sx(className, styles.item, inset && styles.itemInset, variant === "destructive" && styles.destructive, xstyle)}
      {...props}
    />
  )
}

function DropdownMenuCheckboxItem({
  className,
  xstyle,
  children,
  checked,
  inset,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.CheckboxItem> & { inset?: boolean; xstyle?: XStyle }) {
  return (
    <DropdownMenuPrimitive.CheckboxItem
      data-slot="dropdown-menu-checkbox-item"
      data-inset={inset}
      checked={checked}
      {...sx(className, styles.checkboxItem, inset && styles.itemInset, xstyle)}
      {...props}
    >
      <span data-slot="dropdown-menu-checkbox-item-indicator" {...stylex.props(styles.indicator)}>
        <DropdownMenuPrimitive.ItemIndicator>
          <CheckIcon />
        </DropdownMenuPrimitive.ItemIndicator>
      </span>
      {children}
    </DropdownMenuPrimitive.CheckboxItem>
  )
}

function DropdownMenuRadioItem({
  className,
  xstyle,
  children,
  inset,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.RadioItem> & { inset?: boolean; xstyle?: XStyle }) {
  return (
    <DropdownMenuPrimitive.RadioItem
      data-slot="dropdown-menu-radio-item"
      data-inset={inset}
      {...sx(className, styles.checkboxItem, inset && styles.itemInset, xstyle)}
      {...props}
    >
      <span data-slot="dropdown-menu-radio-item-indicator" {...stylex.props(styles.indicator)}>
        <DropdownMenuPrimitive.ItemIndicator>
          <CheckIcon />
        </DropdownMenuPrimitive.ItemIndicator>
      </span>
      {children}
    </DropdownMenuPrimitive.RadioItem>
  )
}

function DropdownMenuLabel({
  className,
  xstyle,
  inset,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Label> & { inset?: boolean; xstyle?: XStyle }) {
  return (
    <DropdownMenuPrimitive.Label
      data-slot="dropdown-menu-label"
      data-inset={inset}
      {...sx(className, styles.label, inset && styles.itemInset, xstyle)}
      {...props}
    />
  )
}

function DropdownMenuSeparator({
  className,
  xstyle,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.Separator> & { xstyle?: XStyle }) {
  return (
    <DropdownMenuPrimitive.Separator
      data-slot="dropdown-menu-separator"
      {...sx(className, styles.separator, xstyle)}
      {...props}
    />
  )
}

function DropdownMenuShortcut({ className, xstyle, ...props }: React.ComponentProps<"span"> & { xstyle?: XStyle }) {
  return <span data-slot="dropdown-menu-shortcut" {...sx(className, styles.shortcut, xstyle)} {...props} />
}

function DropdownMenuSubTrigger({
  className,
  xstyle,
  inset,
  children,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.SubTrigger> & { inset?: boolean; xstyle?: XStyle }) {
  return (
    <DropdownMenuPrimitive.SubTrigger
      data-slot="dropdown-menu-sub-trigger"
      data-inset={inset}
      {...sx(className, styles.subTrigger, inset && styles.itemInset, xstyle)}
      {...props}
    >
      {children}
      <ChevronRightIcon {...stylex.props(styles.subIcon)} />
    </DropdownMenuPrimitive.SubTrigger>
  )
}

function DropdownMenuSubContent({
  className,
  xstyle,
  ...props
}: React.ComponentProps<typeof DropdownMenuPrimitive.SubContent> & { xstyle?: XStyle }) {
  return (
    <DropdownMenuPrimitive.SubContent
      data-slot="dropdown-menu-sub-content"
      {...sx(className, styles.subContent, xstyle)}
      {...props}
    />
  )
}

export {
  DropdownMenu,
  DropdownMenuPortal,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel,
  DropdownMenuItem,
  DropdownMenuCheckboxItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubTrigger,
  DropdownMenuSubContent,
}
