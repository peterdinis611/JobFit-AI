import * as stylex from "@stylexjs/stylex";
import { color } from "@/styles/tokens.stylex";

export const styles = stylex.create({
  row: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: "0.5rem",
  },
  compared: {
    fontSize: "0.75rem",
    color: color.mutedForeground,
  },
  stats: {
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  nav: {
    display: "flex",
    alignItems: "center",
    gap: "0.25rem",
  },
  navBtn: {
    height: "2rem",
    paddingInline: "0.625rem",
  },
  counter: {
    paddingInline: "0.25rem",
    fontSize: "0.75rem",
    color: color.mutedForeground,
  },
  checks: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: "1rem",
  },
  check: {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
  },
  label: {
    fontSize: "0.875rem",
    fontWeight: 400,
  },
  hint: {
    fontSize: "0.75rem",
    color: color.mutedForeground,
  },
  identical: {
    paddingInline: "1rem",
    paddingBlock: "1.5rem",
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  scroll: {
    height: "28rem",
  },
  toolbarMain: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: "0.75rem",
  },
});
