"use client"

import * as React from "react"
import { Select as SelectPrimitive } from "radix-ui"
import { ChevronDownIcon, CheckIcon, ChevronUpIcon } from "@/components/icons"
import * as stylex from "@stylexjs/stylex"
import { color } from "@/styles/tokens.stylex"
import { sx, type XStyle } from "@/lib/sx"

const styles = stylex.create({
  trigger: {
    display: "flex",
    width: "fit-content",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "0.375rem",
    borderRadius: "0.5rem",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.input,
    backgroundColor: "transparent",
    paddingBlock: "0.5rem",
    paddingRight: "0.5rem",
    paddingLeft: "0.625rem",
    fontSize: "0.875rem",
    whiteSpace: "nowrap",
    outline: "none",
    ":disabled": {
      cursor: "not-allowed",
      opacity: 0.5,
    },
  },
  triggerDefault: { height: "2rem" },
  triggerSm: { height: "1.75rem" },
  icon: {
    pointerEvents: "none",
    width: "1rem",
    height: "1rem",
    color: color.mutedForeground,
  },
  content: {
    position: "relative",
    zIndex: 50,
    maxHeight: "var(--radix-select-content-available-height)",
    minWidth: "9rem",
    overflowX: "hidden",
    overflowY: "auto",
    borderRadius: "0.5rem",
    backgroundColor: color.popover,
    color: color.popoverForeground,
    boxShadow: "0 8px 24px rgb(0 0 0 / 0.12)",
  },
  label: {
    paddingInline: "0.375rem",
    paddingBlock: "0.25rem",
    fontSize: "0.75rem",
    color: color.mutedForeground,
  },
  item: {
    position: "relative",
    display: "flex",
    width: "100%",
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
  itemIndicator: {
    pointerEvents: "none",
    position: "absolute",
    right: "0.5rem",
    display: "flex",
    width: "1rem",
    height: "1rem",
    alignItems: "center",
    justifyContent: "center",
  },
  separator: {
    pointerEvents: "none",
    marginInline: "-0.25rem",
    marginBlock: "0.25rem",
    height: 1,
    backgroundColor: color.border,
  },
  scroll: {
    zIndex: 10,
    display: "flex",
    cursor: "default",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: color.popover,
    paddingBlock: "0.25rem",
  },
  group: {
    padding: "0.25rem",
  },
})

function Select({ ...props }: React.ComponentProps<typeof SelectPrimitive.Root>) {
  return <SelectPrimitive.Root data-slot="select" {...props} />
}

function SelectGroup({
  className,
  xstyle,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Group> & { xstyle?: XStyle }) {
  return <SelectPrimitive.Group data-slot="select-group" {...sx(className, styles.group, xstyle)} {...props} />
}

function SelectValue({ ...props }: React.ComponentProps<typeof SelectPrimitive.Value>) {
  return <SelectPrimitive.Value data-slot="select-value" {...props} />
}

function SelectTrigger({
  className,
  xstyle,
  size = "default",
  children,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Trigger> & {
  size?: "sm" | "default"
  xstyle?: XStyle
}) {
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      data-size={size}
      {...sx(className, styles.trigger, size === "sm" ? styles.triggerSm : styles.triggerDefault, xstyle)}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon asChild>
        <ChevronDownIcon {...stylex.props(styles.icon)} />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  )
}

function SelectContent({
  className,
  xstyle,
  children,
  position = "item-aligned",
  align = "center",
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Content> & { xstyle?: XStyle }) {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content
        data-slot="select-content"
        data-align-trigger={position === "item-aligned"}
        position={position}
        align={align}
        {...sx(className, styles.content, xstyle)}
        {...props}
      >
        <SelectScrollUpButton />
        <SelectPrimitive.Viewport data-position={position}>{children}</SelectPrimitive.Viewport>
        <SelectScrollDownButton />
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  )
}

function SelectLabel({
  className,
  xstyle,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Label> & { xstyle?: XStyle }) {
  return <SelectPrimitive.Label data-slot="select-label" {...sx(className, styles.label, xstyle)} {...props} />
}

function SelectItem({
  className,
  xstyle,
  children,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Item> & { xstyle?: XStyle }) {
  return (
    <SelectPrimitive.Item data-slot="select-item" {...sx(className, styles.item, xstyle)} {...props}>
      <span {...stylex.props(styles.itemIndicator)}>
        <SelectPrimitive.ItemIndicator>
          <CheckIcon />
        </SelectPrimitive.ItemIndicator>
      </span>
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
    </SelectPrimitive.Item>
  )
}

function SelectSeparator({
  className,
  xstyle,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Separator> & { xstyle?: XStyle }) {
  return (
    <SelectPrimitive.Separator data-slot="select-separator" {...sx(className, styles.separator, xstyle)} {...props} />
  )
}

function SelectScrollUpButton({
  className,
  xstyle,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.ScrollUpButton> & { xstyle?: XStyle }) {
  return (
    <SelectPrimitive.ScrollUpButton data-slot="select-scroll-up-button" {...sx(className, styles.scroll, xstyle)} {...props}>
      <ChevronUpIcon />
    </SelectPrimitive.ScrollUpButton>
  )
}

function SelectScrollDownButton({
  className,
  xstyle,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.ScrollDownButton> & { xstyle?: XStyle }) {
  return (
    <SelectPrimitive.ScrollDownButton
      data-slot="select-scroll-down-button"
      {...sx(className, styles.scroll, xstyle)}
      {...props}
    >
      <ChevronDownIcon />
    </SelectPrimitive.ScrollDownButton>
  )
}

export {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
}
