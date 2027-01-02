import * as stylex from "@stylexjs/stylex";
import { color, radius } from "@/styles/tokens.stylex";

export const styles = stylex.create({
  action: {
    height: "2.75rem",
    paddingInline: "1rem",
  },
  panel: {
    display: "grid",
    gap: "1rem",
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
    backgroundColor: color.card,
    padding: "1.5rem",
  },
  code: {
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  title: {
    fontSize: "1.5rem",
    fontWeight: 600,
    letterSpacing: "-0.04em",
  },
  description: {
    maxWidth: "36rem",
    fontSize: "0.875rem",
    lineHeight: 1.625,
    color: color.mutedForeground,
  },
  digest: {
    fontSize: "0.75rem",
    color: color.mutedForeground,
  },
  actions: {
    display: "flex",
    flexWrap: "wrap",
    gap: "0.75rem",
  },
});
