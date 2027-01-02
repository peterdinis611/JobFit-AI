import * as stylex from "@stylexjs/stylex";
import { color } from "@/styles/tokens.stylex";

export const styles = stylex.create({
  stack: {
    display: "grid",
    gap: "0.75rem",
  },
  search: {
    height: "2.5rem",
    backgroundColor: color.card,
  },
  searching: {
    opacity: 0.72,
  },
  empty: {
    margin: 0,
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  wrap: {
    whiteSpace: "normal",
  },
  term: {
    fontWeight: 550,
  },
  present: {
    color: color.fit,
  },
  missing: {
    color: color.destructive,
  },
});
