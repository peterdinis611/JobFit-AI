import * as stylex from "@stylexjs/stylex";
import { color } from "@/styles/tokens.stylex";

export const styles = stylex.create({
  root: {
    position: "relative",
    display: "inline-flex",
    flexShrink: 0,
    alignItems: "center",
    borderRadius: 999,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "transparent",
    outline: "none",
    backgroundColor: color.input,
    ":focus-visible": {
      borderColor: color.ring,
      boxShadow: "0 0 0 3px color-mix(in srgb, var(--ring) 50%, transparent)",
    },
  },
  default: {
    height: 18.4,
    width: 32,
  },
  sm: {
    height: 14,
    width: 24,
  },
  thumb: {
    pointerEvents: "none",
    display: "block",
    borderRadius: 999,
    backgroundColor: color.background,
    transitionProperty: "transform",
    transitionDuration: "150ms",
  },
  thumbDefault: {
    width: "1rem",
    height: "1rem",
  },
  thumbSm: {
    width: "0.75rem",
    height: "0.75rem",
  },
});
