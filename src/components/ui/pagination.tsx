"use client"

import * as React from "react"
import { ChevronLeftIcon, ChevronRightIcon, MoreHorizontalIcon } from "@/components/icons"
import * as stylex from "@stylexjs/stylex"
import { useI18n } from "@/lib/i18n/provider"
import { sx, type XStyle } from "@/lib/sx"
import { Button } from "@/components/ui/button"

const styles = stylex.create({
  nav: {
    marginInline: "auto",
    display: "flex",
    width: "100%",
    justifyContent: "center",
  },
  content: {
    display: "flex",
    alignItems: "center",
    gap: "0.125rem",
  },
  ellipsis: {
    display: "flex",
    width: "2rem",
    height: "2rem",
    alignItems: "center",
    justifyContent: "center",
  },
  hideSm: {
    display: { default: "none", "@media (min-width: 640px)": "block" },
  },
  srOnly: {
    position: "absolute",
    width: 1,
    height: 1,
    overflow: "hidden",
    clip: "rect(0, 0, 0, 0)",
  },
})

function Pagination({ className, xstyle, ...props }: React.ComponentProps<"nav"> & { xstyle?: XStyle }) {
  return (
    <nav role="navigation" aria-label="pagination" data-slot="pagination" {...sx(className, styles.nav, xstyle)} {...props} />
  )
}

function PaginationContent({ className, xstyle, ...props }: React.ComponentProps<"ul"> & { xstyle?: XStyle }) {
  return <ul data-slot="pagination-content" {...sx(className, styles.content, xstyle)} {...props} />
}

function PaginationItem({ ...props }: React.ComponentProps<"li">) {
  return <li data-slot="pagination-item" {...props} />
}

type PaginationLinkProps = {
  isActive?: boolean
} & Pick<React.ComponentProps<typeof Button>, "size"> &
  React.ComponentProps<"a"> & { xstyle?: XStyle }

function PaginationLink({ className, xstyle, isActive, size = "icon", ...props }: PaginationLinkProps) {
  return (
    <Button asChild variant={isActive ? "outline" : "ghost"} size={size} xstyle={xstyle}>
      <a aria-current={isActive ? "page" : undefined} data-slot="pagination-link" data-active={isActive} className={className} {...props} />
    </Button>
  )
}

function PaginationPrevious({
  className,
  text,
  ...props
}: React.ComponentProps<typeof PaginationLink> & { text?: string }) {
  const { dict } = useI18n()
  return (
    <PaginationLink aria-label={dict.extra.prevPage} size="default" className={className} {...props}>
      <ChevronLeftIcon data-icon="inline-start" />
      <span {...stylex.props(styles.hideSm)}>{text ?? dict.common.previous}</span>
    </PaginationLink>
  )
}

function PaginationNext({
  className,
  text,
  ...props
}: React.ComponentProps<typeof PaginationLink> & { text?: string }) {
  const { dict } = useI18n()
  return (
    <PaginationLink aria-label={dict.extra.nextPage} size="default" className={className} {...props}>
      <span {...stylex.props(styles.hideSm)}>{text ?? dict.common.next}</span>
      <ChevronRightIcon data-icon="inline-end" />
    </PaginationLink>
  )
}

function PaginationEllipsis({ className, xstyle, ...props }: React.ComponentProps<"span"> & { xstyle?: XStyle }) {
  const { dict } = useI18n()
  return (
    <span aria-hidden data-slot="pagination-ellipsis" {...sx(className, styles.ellipsis, xstyle)} {...props}>
      <MoreHorizontalIcon />
      <span {...stylex.props(styles.srOnly)}>{dict.extra.morePages}</span>
    </span>
  )
}

export {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
}
