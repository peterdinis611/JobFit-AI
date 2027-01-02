import * as stylex from "@stylexjs/stylex";
import { color, radius } from "@/styles/tokens.stylex";

export const styles = stylex.create({
  form: {
    display: "grid",
    gap: "1.25rem",
  },
  field: {
    display: "grid",
    gap: "0.5rem",
  },
  countRow: {
    display: "flex",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: "0.75rem",
  },
  count: {
    fontSize: "0.75rem",
    color: color.mutedForeground,
  },
  labelInput: {
    height: "2.75rem",
    borderRadius: radius.xl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.input,
    backgroundColor: {
      default: color.card,
      [stylex.when.ancestor(":is(.dark)")]:
        "color-mix(in srgb, var(--input) 30%, transparent)",
    },
    paddingInline: "0.75rem",
    fontSize: "0.875rem",
    color: color.foreground,
  },
  fieldSurface: {
    backgroundColor: {
      default: color.card,
      [stylex.when.ancestor(":is(.dark)")]:
        "color-mix(in srgb, var(--input) 30%, transparent)",
    },
  },
  submit: {
    height: "2.75rem",
    width: {
      default: "100%",
      "@media (min-width: 640px)": "auto",
    },
  },
});
