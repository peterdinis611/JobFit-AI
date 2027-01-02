import * as stylex from "@stylexjs/stylex";
import { color } from "@/styles/tokens.stylex";

export const styles = stylex.create({
  bar: {
    display: "flex",
    flexDirection: {
      default: "column",
      "@media (min-width: 640px)": "row",
    },
    gap: "0.75rem",
    alignItems: {
      default: "stretch",
      "@media (min-width: 640px)": "center",
    },
    justifyContent: {
      default: "flex-start",
      "@media (min-width: 640px)": "space-between",
    },
  },
  range: {
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  controls: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: "0.5rem",
  },
  rows: {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  trigger: {
    minWidth: "4rem",
  },
  pager: {
    marginInline: 0,
    width: "auto",
    justifyContent: "flex-end",
  },
  disabled: {
    pointerEvents: "none",
    opacity: 0.5,
  },
  pageBtn: {
    height: "2.25rem",
  },
});
