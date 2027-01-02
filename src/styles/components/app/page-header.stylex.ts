import * as stylex from "@stylexjs/stylex";
import { color } from "@/styles/tokens.stylex";

export const styles = stylex.create({
  root: {
    display: "flex",
    flexDirection: {
      default: "column",
      "@media (min-width: 640px)": "row",
    },
    gap: "1rem",
    alignItems: {
      default: "stretch",
      "@media (min-width: 640px)": "flex-start",
    },
    justifyContent: {
      default: "flex-start",
      "@media (min-width: 640px)": "space-between",
    },
  },
  crumbs: {
    marginBottom: "0.75rem",
  },
  title: {
    fontSize: {
      default: "1.5rem",
      "@media (min-width: 768px)": "1.75rem",
    },
    fontWeight: 600,
    letterSpacing: "-0.04em",
  },
  description: {
    marginTop: "0.5rem",
    maxWidth: "42rem",
    fontSize: "0.875rem",
    lineHeight: 1.625,
    color: color.mutedForeground,
  },
});
