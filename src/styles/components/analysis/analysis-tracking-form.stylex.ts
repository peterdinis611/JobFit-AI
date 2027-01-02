import * as stylex from "@stylexjs/stylex";
import { color, radius } from "@/styles/tokens.stylex";

export const styles = stylex.create({
  form: {
    display: "grid",
    gap: "1rem",
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
    backgroundColor: color.card,
    padding: "1.25rem",
  },
  heading: {
    fontSize: "1rem",
    fontWeight: 600,
    letterSpacing: "-0.03em",
  },
  lead: {
    marginTop: "0.25rem",
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  grid: {
    display: "grid",
    gap: "1rem",
    gridTemplateColumns: {
      default: "1fr",
      "@media (min-width: 640px)": "repeat(2, minmax(0, 1fr))",
    },
  },
  field: {
    display: "grid",
    gap: "0.5rem",
  },
  input: {
    height: "2.75rem",
    backgroundColor: color.card,
  },
  notes: {
    backgroundColor: color.card,
  },
  submit: {
    height: "2.5rem",
    width: "fit-content",
  },
});
