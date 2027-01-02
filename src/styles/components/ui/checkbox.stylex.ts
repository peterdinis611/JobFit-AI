import * as stylex from "@stylexjs/stylex";
import { color } from "@/styles/tokens.stylex";

export const styles = stylex.create({
  root: {
    position: "relative",
    display: "flex",
    width: "1rem",
    height: "1rem",
    flexShrink: 0,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 4,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.input,
    backgroundColor: color.card,
    appearance: "none",
    outline: "none",
    ":focus-visible": {
      borderColor: color.ring,
      boxShadow: "0 0 0 3px color-mix(in srgb, var(--ring) 50%, transparent)",
    },
    ":disabled": {
      cursor: "not-allowed",
      opacity: 0.5,
    },
  },
  indicator: {
    display: "grid",
    placeContent: "center",
    color: "currentColor",
  },
  icon: {
    width: "0.875rem",
    height: "0.875rem",
  },
});
