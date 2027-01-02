import * as stylex from "@stylexjs/stylex";
import { color } from "@/styles/tokens.stylex";

export const styles = stylex.create({
  stack: {
    display: "grid",
    gap: "1rem",
  },
  deleteStack: {
    display: "grid",
    gap: "0.75rem",
  },
  field: {
    display: "grid",
    gap: "0.5rem",
  },
  fieldSurface: {
    backgroundColor: {
      default: color.card,
      [stylex.when.ancestor(":is(.dark)")]:
        "color-mix(in srgb, var(--input) 30%, transparent)",
    },
  },
  submit: {
    height: "2.5rem",
    width: "fit-content",
  },
  confirmRow: {
    display: "flex",
    alignItems: "flex-start",
    gap: "0.5rem",
    fontSize: "0.875rem",
  },
  checkbox: {
    marginTop: "0.125rem",
  },
  confirmLabel: {
    alignItems: "flex-start",
    fontWeight: 400,
    lineHeight: 1.625,
  },
});
