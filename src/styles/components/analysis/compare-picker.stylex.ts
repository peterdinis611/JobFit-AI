import * as stylex from "@stylexjs/stylex";
import { color, radius } from "@/styles/tokens.stylex";

export const styles = stylex.create({
  form: {
    display: "grid",
    gap: "0.75rem",
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
    backgroundColor: color.card,
    padding: "1.25rem",
    gridTemplateColumns: {
      default: "1fr",
      "@media (min-width: 768px)": "1fr 1fr auto",
    },
  },
  field: {
    display: "grid",
    gap: "0.5rem",
  },
  search: {
    display: "grid",
    gap: "0.5rem",
    gridColumn: "1 / -1",
  },
  trigger: {
    height: "2.75rem",
    width: "100%",
    borderRadius: radius.xl,
    backgroundColor: color.card,
  },
  content: {
    width: "var(--radix-select-trigger-width)",
  },
  swapWrap: {
    display: "flex",
    alignItems: "flex-end",
  },
  swap: {
    height: "2.75rem",
  },
});
