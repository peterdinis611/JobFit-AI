"use client"

import * as React from "react"
import { Select as SelectPrimitive } from "radix-ui"
import { ChevronDownIcon, CheckIcon, ChevronUpIcon } from "@/components/icons"
import * as stylex from "@stylexjs/stylex"
import { sx, type XStyle } from "@/lib/sx"

import { styles } from "@/styles/components/ui/select.stylex";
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

function SelectValue({
  className,
  xstyle,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.Value> & { xstyle?: XStyle }) {
  return <SelectPrimitive.Value data-slot="select-value" {...sx(className, styles.value, xstyle)} {...props} />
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
        <span data-slot="select-icon" {...stylex.props(styles.icon)}>
          <ChevronDownIcon />
        </span>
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
