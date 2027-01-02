import * as stylex from "@stylexjs/stylex";
import { color } from "@/styles/tokens.stylex";

export const styles = stylex.create({
  underline: {
    textDecoration: "underline",
    textUnderlineOffset: 4,
  },
  forgot: {
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
});
