import * as stylex from "@stylexjs/stylex";
import { color } from "@/styles/tokens.stylex";

export const styles = stylex.create({
  stack: {
    display: "grid",
    gap: "0.5rem",
  },
  wrap: {
    position: "relative",
  },
  fieldSurface: {
    paddingRight: "2.75rem",
    backgroundColor: {
      default: color.card,
      [stylex.when.ancestor(":is(.dark)")]:
        "color-mix(in srgb, var(--input) 30%, transparent)",
    },
  },
  toggle: {
    position: "absolute",
    top: "50%",
    right: "0.375rem",
    transform: "translateY(-50%)",
  },
  meterHead: {
    display: "flex",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: "0.75rem",
  },
  meterHint: {
    fontSize: "0.75rem",
    color: color.mutedForeground,
  },
  score: {
    fontSize: "0.875rem",
    letterSpacing: "-0.04em",
    color: color.foreground,
  },
  scoreUnit: {
    marginLeft: "0.25rem",
    fontSize: 11,
    textTransform: "uppercase",
    letterSpacing: "0.14em",
    color: color.mutedForeground,
  },
  checks: {
    display: "grid",
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    columnGap: "0.75rem",
    rowGap: "0.375rem",
  },
  check: {
    display: "flex",
    alignItems: "center",
    gap: "0.375rem",
    fontSize: "0.75rem",
    color: {
      default: color.mutedForeground,
      ':is([data-passed="true"])': color.foreground,
    },
  },
  checkIcon: {
    width: "0.75rem",
    height: "0.75rem",
  },
});
