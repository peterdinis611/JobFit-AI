import * as stylex from "@stylexjs/stylex";
import { color } from "@/styles/tokens.stylex";

export const styles = stylex.create({
  opening: {
    display: "grid",
    gap: "0.25rem",
  },
  link: {
    textUnderlineOffset: 4,
    textDecoration: {
      default: "none",
      ":hover": "underline",
    },
  },
  posting: {
    fontSize: "0.75rem",
    color: color.mutedForeground,
    textUnderlineOffset: 4,
    textDecoration: {
      default: "none",
      ":hover": "underline",
    },
  },
  scoreCell: {
    textAlign: "right",
  },
});
