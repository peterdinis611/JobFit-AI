import * as stylex from "@stylexjs/stylex";
import { color, radius } from "@/styles/tokens.stylex";

export const styles = stylex.create({
  group: {
    display: "inline-flex",
    alignItems: "center",
    height: "2.25rem",
    padding: "0.15rem",
    gap: "0.1rem",
    borderRadius: radius.xl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
    backgroundColor: color.card,
  },
  option: {
    appearance: "none",
    borderWidth: 0,
    backgroundColor: "transparent",
    color: color.mutedForeground,
    minWidth: "2rem",
    height: "1.9rem",
    paddingInline: "0.45rem",
    borderRadius: "0.7rem",
    fontSize: "0.7rem",
    fontWeight: 600,
    letterSpacing: "0.08em",
    cursor: "pointer",
    outline: "none",
    ":hover": {
      color: color.foreground,
    },
    ":focus-visible": {
      boxShadow: "0 0 0 3px color-mix(in srgb, var(--primary) 40%, transparent)",
    },
  },
  active: {
    backgroundColor: color.primary,
    color: color.primaryForeground,
    ":hover": {
      color: color.primaryForeground,
    },
  },
});
