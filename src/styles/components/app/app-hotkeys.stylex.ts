import * as stylex from "@stylexjs/stylex";
import { color, radius } from "@/styles/tokens.stylex";

export const styles = stylex.create({
  sheet: {
    width: "100%",
    maxWidth: {
      default: "none",
      "@media (min-width: 640px)": "28rem",
    },
  },
  list: {
    display: "grid",
    gap: "0.5rem",
    paddingInline: "1rem",
    paddingBottom: "1.5rem",
  },
  item: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "1rem",
    borderRadius: radius.xl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
    paddingInline: "0.75rem",
    paddingBlock: "0.5rem",
    fontSize: "0.875rem",
  },
});
