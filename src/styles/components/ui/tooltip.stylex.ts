import * as stylex from "@stylexjs/stylex";
import { color } from "@/styles/tokens.stylex";

export const styles = stylex.create({
  content: {
    zIndex: 50,
    display: "inline-flex",
    width: "fit-content",
    maxWidth: "20rem",
    alignItems: "center",
    gap: "0.375rem",
    borderRadius: "0.375rem",
    backgroundColor: color.foreground,
    paddingInline: "0.75rem",
    paddingBlock: "0.375rem",
    fontSize: "0.75rem",
    color: color.background,
  },
  arrow: {
    zIndex: 50,
    width: "0.625rem",
    height: "0.625rem",
    transform: "translateY(calc(-50% - 2px)) rotate(45deg)",
    borderRadius: 2,
    backgroundColor: color.foreground,
    fill: color.foreground,
  },
});
