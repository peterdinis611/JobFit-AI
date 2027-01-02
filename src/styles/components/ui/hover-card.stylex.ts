import * as stylex from "@stylexjs/stylex";
import { color } from "@/styles/tokens.stylex";

export const styles = stylex.create({
  content: {
    zIndex: 50,
    width: "16rem",
    borderRadius: "0.5rem",
    backgroundColor: color.popover,
    padding: "0.625rem",
    fontSize: "0.875rem",
    color: color.popoverForeground,
    boxShadow: "0 8px 24px rgb(0 0 0 / 0.12)",
    outline: "none",
  },
});
