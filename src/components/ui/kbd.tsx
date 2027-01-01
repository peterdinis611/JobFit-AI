import * as React from "react"
import * as stylex from "@stylexjs/stylex"
import { color } from "@/styles/tokens.stylex"
import { sx, type XStyle } from "@/lib/sx"

const styles = stylex.create({
  kbd: {
    pointerEvents: "none",
    display: "inline-flex",
    height: "1.25rem",
    width: "fit-content",
    minWidth: "1.25rem",
    alignItems: "center",
    justifyContent: "center",
    gap: "0.25rem",
    borderRadius: "0.125rem",
    backgroundColor: color.muted,
    paddingInline: "0.25rem",
    fontFamily: "var(--font-sans)",
    fontSize: "0.75rem",
    fontWeight: 500,
    color: color.mutedForeground,
    userSelect: "none",
  },
  group: {
    display: "inline-flex",
    alignItems: "center",
    gap: "0.25rem",
  },
})

function Kbd({ className, xstyle, ...props }: React.ComponentProps<"kbd"> & { xstyle?: XStyle }) {
  return <kbd data-slot="kbd" {...sx(className, styles.kbd, xstyle)} {...props} />
}

function KbdGroup({ className, xstyle, ...props }: React.ComponentProps<"div"> & { xstyle?: XStyle }) {
  return <kbd data-slot="kbd-group" {...sx(className, styles.group, xstyle)} {...props} />
}

export { Kbd, KbdGroup }
