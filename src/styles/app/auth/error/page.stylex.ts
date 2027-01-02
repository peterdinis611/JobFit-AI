import * as stylex from "@stylexjs/stylex";
import { color, radius } from "@/styles/tokens.stylex";

export const styles = stylex.create({
  underline: {
    textDecoration: "underline",
    textUnderlineOffset: 4,
  },
  action: {
    display: "inline-flex",
    height: "2.75rem",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: radius.xl,
    backgroundColor: color.primary,
    paddingInline: "1rem",
    fontSize: "0.875rem",
    fontWeight: 500,
    color: color.primaryForeground,
    textDecoration: "none",
  },
});
