import * as stylex from "@stylexjs/stylex";
import { color } from "@/styles/tokens.stylex";

export const styles = stylex.create({
  spinner: {
    width: "1rem",
    height: "1rem",
    color: color.primary,
  },
});
