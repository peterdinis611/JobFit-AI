import * as stylex from "@stylexjs/stylex";
import { color } from "@/styles/tokens.stylex";

export const layout = stylex.create({
  row: {
    display: "flex",
    alignItems: "center",
  },
  rowStart: {
    display: "flex",
    alignItems: "flex-start",
  },
  col: {
    display: "flex",
    flexDirection: "column",
  },
  wrap: {
    flexWrap: "wrap",
  },
  between: {
    justifyContent: "space-between",
  },
  center: {
    justifyContent: "center",
  },
  end: {
    justifyContent: "flex-end",
  },
  gap1: { gap: "0.25rem" },
  gap2: { gap: "0.5rem" },
  gap3: { gap: "0.75rem" },
  gap4: { gap: "1rem" },
  gap6: { gap: "1.5rem" },
  grow: { flex: 1 },
  full: { width: "100%" },
  min0: { minWidth: 0 },
  hidden: { display: "none" },
  relative: { position: "relative" },
  muted: { color: color.mutedForeground },
  fg: { color: color.foreground },
  primary: { color: color.primary },
  sm: { fontSize: "0.875rem" },
  xs: { fontSize: "0.75rem" },
  lg: { fontSize: "1.125rem" },
  medium: { fontWeight: 500 },
  semibold: { fontWeight: 600 },
  bold: { fontWeight: 700 },
  field: {
    height: "2.75rem",
    backgroundColor: color.card,
  },
  area: {
    minHeight: "10rem",
    backgroundColor: color.card,
  },
});
