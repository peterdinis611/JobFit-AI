import * as stylex from "@stylexjs/stylex";
import { color } from "@/styles/tokens.stylex";

export const styles = stylex.create({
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
  actions: {
    display: "flex",
    flexWrap: "wrap",
    gap: "0.75rem",
  },
  button: {
    height: "2.5rem",
  },
});
