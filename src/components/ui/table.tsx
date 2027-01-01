"use client"

import * as React from "react"
import * as stylex from "@stylexjs/stylex"
import { color } from "@/styles/tokens.stylex"
import { sx, type XStyle } from "@/lib/sx"

const styles = stylex.create({
  container: {
    position: "relative",
    width: "100%",
    overflowX: "auto",
  },
  table: {
    width: "100%",
    captionSide: "bottom",
    fontSize: "0.875rem",
  },
  header: {},
  body: {},
  footer: {
    borderTopWidth: 1,
    borderTopStyle: "solid",
    borderTopColor: color.border,
    backgroundColor: "color-mix(in srgb, var(--muted) 50%, transparent)",
    fontWeight: 500,
  },
  row: {
    borderBottomWidth: 1,
    borderBottomStyle: "solid",
    borderBottomColor: color.border,
    backgroundColor: {
      default: "transparent",
      ":hover": "color-mix(in srgb, var(--muted) 50%, transparent)",
    },
  },
  head: {
    height: "2.5rem",
    paddingInline: "0.5rem",
    textAlign: "left",
    verticalAlign: "middle",
    fontWeight: 500,
    whiteSpace: "nowrap",
    color: color.foreground,
  },
  cell: {
    padding: "0.5rem",
    verticalAlign: "middle",
    whiteSpace: "nowrap",
  },
  caption: {
    marginTop: "1rem",
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
})

function Table({ className, xstyle, ...props }: React.ComponentProps<"table"> & { xstyle?: XStyle }) {
  return (
    <div data-slot="table-container" {...stylex.props(styles.container)}>
      <table data-slot="table" {...sx(className, styles.table, xstyle)} {...props} />
    </div>
  )
}

function TableHeader({ className, xstyle, ...props }: React.ComponentProps<"thead"> & { xstyle?: XStyle }) {
  return <thead data-slot="table-header" {...sx(className, styles.header, xstyle)} {...props} />
}
function TableBody({ className, xstyle, ...props }: React.ComponentProps<"tbody"> & { xstyle?: XStyle }) {
  return <tbody data-slot="table-body" {...sx(className, styles.body, xstyle)} {...props} />
}
function TableFooter({ className, xstyle, ...props }: React.ComponentProps<"tfoot"> & { xstyle?: XStyle }) {
  return <tfoot data-slot="table-footer" {...sx(className, styles.footer, xstyle)} {...props} />
}
function TableRow({ className, xstyle, ...props }: React.ComponentProps<"tr"> & { xstyle?: XStyle }) {
  return <tr data-slot="table-row" {...sx(className, styles.row, xstyle)} {...props} />
}
function TableHead({ className, xstyle, ...props }: React.ComponentProps<"th"> & { xstyle?: XStyle }) {
  return <th data-slot="table-head" {...sx(className, styles.head, xstyle)} {...props} />
}
function TableCell({ className, xstyle, ...props }: React.ComponentProps<"td"> & { xstyle?: XStyle }) {
  return <td data-slot="table-cell" {...sx(className, styles.cell, xstyle)} {...props} />
}
function TableCaption({ className, xstyle, ...props }: React.ComponentProps<"caption"> & { xstyle?: XStyle }) {
  return <caption data-slot="table-caption" {...sx(className, styles.caption, xstyle)} {...props} />
}

export { Table, TableHeader, TableBody, TableFooter, TableHead, TableRow, TableCell, TableCaption }
