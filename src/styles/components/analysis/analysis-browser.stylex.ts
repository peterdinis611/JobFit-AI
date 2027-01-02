import * as stylex from "@stylexjs/stylex";
import { color, radius } from "@/styles/tokens.stylex";

export const styles = stylex.create({
  empty: {
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: color.border,
    paddingInline: "1.25rem",
    paddingBlock: "2.5rem",
    textAlign: "center",
  },
  emptyTitle: {
    fontWeight: 500,
  },
  emptyCopy: {
    marginInline: "auto",
    marginTop: "0.5rem",
    maxWidth: "28rem",
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  emptyCta: {
    marginTop: "1.25rem",
    height: "2.5rem",
  },
  stack: {
    display: "grid",
    gap: "1rem",
  },
  panel: {
    overflow: "hidden",
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
    backgroundColor: color.card,
    boxShadow: "0 18px 40px color-mix(in srgb, var(--foreground) 6%, transparent)",
  },
  toolbar: {
    display: "grid",
    gap: "0.85rem",
    padding: "1rem 1rem 0.9rem",
    borderBottomWidth: 1,
    borderBottomStyle: "solid",
    borderBottomColor: color.border,
    backgroundImage:
      "linear-gradient(180deg, color-mix(in srgb, var(--primary) 6%, var(--card)), var(--card))",
  },
  searchWrap: {
    position: "relative",
    width: "100%",
  },
  search: {
    height: "2.75rem",
    backgroundColor: "color-mix(in srgb, var(--background) 72%, var(--card))",
    paddingRight: "4rem",
  },
  hotkey: {
    pointerEvents: "none",
    position: "absolute",
    top: "50%",
    right: "0.75rem",
    transform: "translateY(-50%)",
  },
  filterRow: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: "0.65rem 1rem",
  },
  wrap: {
    flexWrap: "wrap",
    gap: "0.4rem",
  },
  verdictItem: {
    height: "2.25rem",
    gap: "0.45rem",
    paddingInline: "0.75rem",
    borderRadius: 999,
    backgroundColor: "color-mix(in srgb, var(--background) 55%, var(--card))",
    ":is([data-state='on'])": {
      borderColor: "color-mix(in srgb, var(--primary) 55%, var(--border))",
      backgroundColor: "color-mix(in srgb, var(--primary) 16%, var(--card))",
      color: color.foreground,
    },
  },
  statusItem: {
    height: "2rem",
    paddingInline: "0.7rem",
    borderRadius: 999,
    backgroundColor: "transparent",
    ":is([data-state='on'])": {
      borderColor: "color-mix(in srgb, var(--primary) 45%, var(--border))",
      backgroundColor: "color-mix(in srgb, var(--primary) 12%, var(--card))",
    },
  },
  picked: {
    display: "flex",
    flexDirection: {
      default: "column",
      "@media (min-width: 640px)": "row",
    },
    gap: "0.75rem",
    margin: "0.85rem 1rem 0",
    borderRadius: radius.xl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "color-mix(in srgb, var(--primary) 28%, var(--border))",
    backgroundColor: "color-mix(in srgb, var(--primary) 8%, var(--card))",
    paddingInline: "1rem",
    paddingBlock: "0.75rem",
    alignItems: {
      default: "stretch",
      "@media (min-width: 640px)": "center",
    },
    justifyContent: {
      default: "flex-start",
      "@media (min-width: 640px)": "space-between",
    },
  },
  pickedCopy: {
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  pickedActions: {
    display: "flex",
    flexWrap: "wrap",
    gap: "0.5rem",
  },
  tall: {
    height: "2.5rem",
  },
  missBorder: {
    margin: "1rem",
    borderWidth: 1,
    borderStyle: "dashed",
  },
  searching: {
    opacity: 0.72,
  },
  tableShell: {
    paddingInline: "0.35rem",
  },
  table: {
    borderCollapse: "separate",
    borderSpacing: 0,
  },
  head: {
    height: "2.75rem",
    paddingInline: "0.85rem",
    color: color.mutedForeground,
    fontSize: "0.72rem",
    fontWeight: 700,
    letterSpacing: "0.08em",
    textTransform: "uppercase",
    backgroundColor: "color-mix(in srgb, var(--muted) 42%, var(--card))",
  },
  sortBtn: {
    gap: "0.4rem",
    color: "inherit",
    letterSpacing: "inherit",
    textTransform: "inherit",
  },
  cell: {
    paddingBlock: "0.85rem",
    paddingInline: "0.85rem",
  },
  rowHover: {
    transitionProperty: "background-color, box-shadow",
    transitionDuration: "160ms",
    backgroundColor: {
      default: "transparent",
      ":hover": "color-mix(in srgb, var(--primary) 7%, var(--card))",
    },
  },
  rowPicked: {
    backgroundColor: "color-mix(in srgb, var(--primary) 11%, var(--card))",
    boxShadow: "inset 3px 0 0 var(--primary)",
  },
  scoreCell: {
    textAlign: "right",
  },
  scoreMeter: {
    minWidth: "6.5rem",
    justifyItems: "end",
  },
  titleLink: {
    fontWeight: 600,
    letterSpacing: "-0.02em",
    textUnderlineOffset: 4,
    textDecoration: {
      default: "none",
      ":hover": "underline",
    },
  },
  posting: {
    marginTop: "0.2rem",
    display: "block",
    fontSize: "0.75rem",
    color: color.mutedForeground,
    textUnderlineOffset: 4,
    textDecoration: {
      default: "none",
      ":hover": "underline",
    },
  },
  statusPill: {
    display: "inline-flex",
    alignItems: "center",
    gap: "0.4rem",
    minHeight: "1.6rem",
    paddingInline: "0.55rem",
    borderRadius: 999,
    backgroundColor: "color-mix(in srgb, var(--muted) 70%, var(--card))",
    fontSize: "0.75rem",
    fontWeight: 600,
  },
  statusDot: {
    width: "0.45rem",
    height: "0.45rem",
    borderRadius: 999,
    backgroundColor: "#8a7d6b",
  },
  statusApplied: {
    backgroundColor: "color-mix(in srgb, var(--primary) 14%, var(--card))",
  },
  statusInterview: {
    backgroundColor: "color-mix(in srgb, var(--partial) 16%, var(--card))",
  },
  statusRejected: {
    backgroundColor: "color-mix(in srgb, var(--destructive) 14%, var(--card))",
  },
  dotApplied: { backgroundColor: color.primary },
  dotInterview: { backgroundColor: color.partial },
  dotRejected: { backgroundColor: color.destructive },
  when: {
    color: color.mutedForeground,
    fontVariantNumeric: "tabular-nums",
  },
  pager: {
    padding: "0.85rem 1rem 1rem",
    borderTopWidth: 1,
    borderTopStyle: "solid",
    borderTopColor: color.border,
  },
  hoverCard: {
    width: "18rem",
  },
  hoverTitle: {
    fontWeight: 500,
  },
  hoverMeta: {
    marginTop: "0.25rem",
    color: color.mutedForeground,
  },
  hoverHeadline: {
    marginTop: "0.5rem",
  },
  hoverLink: {
    marginTop: "0.5rem",
    display: "inline-block",
    fontSize: "0.875rem",
    textDecoration: "underline",
    textUnderlineOffset: 4,
  },
});
