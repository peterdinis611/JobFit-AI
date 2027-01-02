import * as stylex from "@stylexjs/stylex";
import { color, radius } from "@/styles/tokens.stylex";

export const styles = stylex.create({
  input: {
    height: "2rem",
    width: "100%",
    minWidth: 0,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: {
      default: color.input,
      ":focus-visible": color.ring,
    },
    backgroundColor: "transparent",
    paddingInline: "0.625rem",
    paddingBlock: "0.25rem",
    fontSize: {
      default: "1rem",
      "@media (min-width: 768px)": "0.875rem",
    },
    color: color.foreground,
    transitionProperty: "color, background-color, border-color, box-shadow",
    outline: "none",
    "::placeholder": {
      color: color.mutedForeground,
    },
    ":focus-visible": {
      boxShadow: "0 0 0 3px color-mix(in srgb, var(--ring) 50%, transparent)",
    },
    ":disabled": {
      pointerEvents: "none",
      cursor: "not-allowed",
      opacity: 0.5,
    },
  },
});
