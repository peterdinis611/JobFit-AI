import * as React from "react"
import { Slot } from "radix-ui"
import { ChevronRightIcon, MoreHorizontalIcon } from "@/components/icons"
import * as stylex from "@stylexjs/stylex"
import { sx, type XStyle } from "@/lib/sx"

import { styles } from "@/styles/components/ui/breadcrumb.stylex";
function Breadcrumb({ className, ...props }: React.ComponentProps<"nav">) {
  return <nav aria-label="breadcrumb" data-slot="breadcrumb" className={className} {...props} />
}

function BreadcrumbList({ className, xstyle, ...props }: React.ComponentProps<"ol"> & { xstyle?: XStyle }) {
  return <ol data-slot="breadcrumb-list" {...sx(className, styles.list, xstyle)} {...props} />
}

function BreadcrumbItem({ className, xstyle, ...props }: React.ComponentProps<"li"> & { xstyle?: XStyle }) {
  return <li data-slot="breadcrumb-item" {...sx(className, styles.item, xstyle)} {...props} />
}

function BreadcrumbLink({
  asChild,
  className,
  xstyle,
  ...props
}: React.ComponentProps<"a"> & { asChild?: boolean; xstyle?: XStyle }) {
  const Comp = asChild ? Slot.Root : "a"
  return <Comp data-slot="breadcrumb-link" {...sx(className, styles.link, xstyle)} {...props} />
}

function BreadcrumbPage({ className, xstyle, ...props }: React.ComponentProps<"span"> & { xstyle?: XStyle }) {
  return (
    <span
      data-slot="breadcrumb-page"
      role="link"
      aria-disabled="true"
      aria-current="page"
      {...sx(className, styles.page, xstyle)}
      {...props}
    />
  )
}

function BreadcrumbSeparator({ children, className, xstyle, ...props }: React.ComponentProps<"li"> & { xstyle?: XStyle }) {
  return (
    <li data-slot="breadcrumb-separator" role="presentation" aria-hidden="true" {...sx(className, xstyle)} {...props}>
      {children ?? <ChevronRightIcon {...stylex.props(styles.icon)} />}
    </li>
  )
}

function BreadcrumbEllipsis({ className, xstyle, ...props }: React.ComponentProps<"span"> & { xstyle?: XStyle }) {
  return (
    <span data-slot="breadcrumb-ellipsis" role="presentation" aria-hidden="true" {...sx(className, styles.ellipsis, xstyle)} {...props}>
      <MoreHorizontalIcon />
      <span {...stylex.props(styles.srOnly)}>More</span>
    </span>
  )
}

export {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
  BreadcrumbEllipsis,
}
