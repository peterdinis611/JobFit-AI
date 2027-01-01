"use client"

import * as React from "react"
import { Accordion as AccordionPrimitive } from "radix-ui"
import { ChevronDownIcon, ChevronUpIcon } from "@/components/icons"
import * as stylex from "@stylexjs/stylex"
import { color } from "@/styles/tokens.stylex"
import { sx, type XStyle } from "@/lib/sx"

const styles = stylex.create({
  root: {
    display: "flex",
    width: "100%",
    flexDirection: "column",
  },
  item: {
    borderBottomWidth: 1,
    borderBottomStyle: "solid",
    borderBottomColor: color.border,
  },
  header: {
    display: "flex",
  },
  trigger: {
    display: "flex",
    flex: 1,
    alignItems: "flex-start",
    justifyContent: "space-between",
    borderRadius: "0.5rem",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "transparent",
    paddingBlock: "0.625rem",
    textAlign: "left",
    fontSize: "0.875rem",
    fontWeight: 500,
    outline: "none",
    backgroundColor: "transparent",
    color: color.foreground,
    ":hover": { textDecoration: "underline" },
    ":disabled": { pointerEvents: "none", opacity: 0.5 },
  },
  icon: {
    pointerEvents: "none",
    width: "1rem",
    height: "1rem",
    flexShrink: 0,
    color: color.mutedForeground,
  },
  content: {
    overflow: "hidden",
    fontSize: "0.875rem",
  },
  contentInner: {
    paddingBottom: "0.625rem",
  },
})

function Accordion({
  className,
  xstyle,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Root> & { xstyle?: XStyle }) {
  return <AccordionPrimitive.Root data-slot="accordion" {...sx(className, styles.root, xstyle)} {...props} />
}

function AccordionItem({
  className,
  xstyle,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Item> & { xstyle?: XStyle }) {
  return <AccordionPrimitive.Item data-slot="accordion-item" {...sx(className, styles.item, xstyle)} {...props} />
}

function AccordionTrigger({
  className,
  xstyle,
  children,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Trigger> & { xstyle?: XStyle }) {
  return (
    <AccordionPrimitive.Header {...stylex.props(styles.header)}>
      <AccordionPrimitive.Trigger data-slot="accordion-trigger" {...sx(className, styles.trigger, xstyle)} {...props}>
        {children}
        <ChevronDownIcon data-slot="accordion-trigger-icon" {...stylex.props(styles.icon)} />
        <ChevronUpIcon data-slot="accordion-trigger-icon" {...stylex.props(styles.icon)} />
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  )
}

function AccordionContent({
  className,
  xstyle,
  children,
  ...props
}: React.ComponentProps<typeof AccordionPrimitive.Content> & { xstyle?: XStyle }) {
  return (
    <AccordionPrimitive.Content data-slot="accordion-content" {...stylex.props(styles.content)} {...props}>
      <div {...sx(className, styles.contentInner, xstyle)}>{children}</div>
    </AccordionPrimitive.Content>
  )
}

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent }
