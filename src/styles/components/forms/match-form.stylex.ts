import * as stylex from "@stylexjs/stylex";
import { color } from "@/styles/tokens.stylex";

export const styles = stylex.create({
  stack: {
    display: "grid",
    gap: "1rem",
  },
  field: {
    display: "grid",
    gap: "0.5rem",
  },
  linkRow: {
    display: "flex",
    flexDirection: {
      default: "column",
      "@media (min-width: 640px)": "row",
    },
    gap: "0.5rem",
  },
  twoCol: {
    display: "grid",
    gap: "1rem",
    gridTemplateColumns: {
      default: "1fr",
      "@media (min-width: 640px)": "repeat(2, minmax(0, 1fr))",
    },
  },
  threeCol: {
    display: "grid",
    gap: "1rem",
    gridTemplateColumns: {
      default: "1fr",
      "@media (min-width: 640px)": "repeat(3, minmax(0, 1fr))",
    },
  },
  countRow: {
    display: "flex",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: "0.75rem",
  },
  fieldSurface: {
    backgroundColor: {
      default: color.card,
      [stylex.when.ancestor(":is(.dark)")]:
        "color-mix(in srgb, var(--input) 30%, transparent)",
    },
  },
  importButton: {
    height: "2.75rem",
    width: {
      default: "100%",
      "@media (min-width: 640px)": "auto",
    },
  },
  hint: {
    fontSize: "0.75rem",
    color: color.mutedForeground,
  },
  notice: {
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  count: {
    fontSize: "0.75rem",
    fontWeight: 500,
  },
  countReady: {
    color: color.primary,
  },
  countWait: {
    color: color.mutedForeground,
  },
  area: {
    minHeight: "13rem",
  },
  underline: {
    textDecoration: "underline",
    textUnderlineOffset: 4,
  },
  submit: {
    height: "2.75rem",
    width: "100%",
  },
});
