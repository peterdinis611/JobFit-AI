import * as stylex from "@stylexjs/stylex";
import { color } from "@/styles/tokens.stylex";

export const styles = stylex.create({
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
});
