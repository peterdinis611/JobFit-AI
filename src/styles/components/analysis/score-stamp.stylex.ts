import * as stylex from "@stylexjs/stylex";
import { color } from "@/styles/tokens.stylex";

export const styles = stylex.create({
  stamp: {
    minWidth: 148,
    backgroundColor: color.fit,
    color: color.primaryForeground,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.primaryDeep,
    borderRadius: 18,
    padding: "18px 16px",
    display: "grid",
    gap: 8,
    justifyItems: "start",
  },
  partial: {
    backgroundColor: color.partial,
    borderColor: "color-mix(in srgb, var(--partial) 70%, var(--foreground))",
  },
  miss: {
    backgroundColor: color.destructive,
    borderColor: "color-mix(in srgb, var(--destructive) 70%, var(--foreground))",
    color: color.primaryForeground,
  },
  score: {
    fontSize: 56,
    lineHeight: 0.9,
    letterSpacing: "-0.05em",
    color: "inherit",
    fontVariantNumeric: "tabular-nums",
  },
  label: {
    fontSize: 12,
    textTransform: "uppercase",
    letterSpacing: "0.16em",
    opacity: 0.8,
  },
});
