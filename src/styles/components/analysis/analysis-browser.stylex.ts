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
  filters: {
    display: "flex",
    flexDirection: "column",
    gap: "0.75rem",
  },
  searchWrap: {
    position: "relative",
    maxWidth: "28rem",
  },
  search: {
    height: "2.75rem",
    backgroundColor: color.card,
    paddingRight: "4rem",
  },
  hotkey: {
    pointerEvents: "none",
    position: "absolute",
    top: "50%",
    right: "0.75rem",
    transform: "translateY(-50%)",
  },
  wrap: {
    flexWrap: "wrap",
  },
  verdictItem: {
    height: "2.5rem",
    gap: "0.5rem",
    paddingInline: "0.75rem",
  },
  statusItem: {
    paddingInline: "0.75rem",
  },
  picked: {
    display: "flex",
    flexDirection: {
      default: "column",
      "@media (min-width: 640px)": "row",
    },
    gap: "0.75rem",
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
    backgroundColor: color.card,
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
    borderWidth: 1,
    borderStyle: "dashed",
  },
  searching: {
    opacity: 0.7,
  },
  rowHover: {
    transitionProperty: "color, background-color, border-color",
    backgroundColor: {
      default: "transparent",
      ":hover": "color-mix(in srgb, var(--muted) 40%, transparent)",
    },
  },
  scoreCell: {
    textAlign: "right",
  },
  titleLink: {
    textUnderlineOffset: 4,
    textDecoration: {
      default: "none",
      ":hover": "underline",
    },
  },
  posting: {
    marginTop: "0.25rem",
    display: "block",
    fontSize: "0.75rem",
    color: color.mutedForeground,
    textUnderlineOffset: 4,
    textDecoration: {
      default: "none",
      ":hover": "underline",
    },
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
