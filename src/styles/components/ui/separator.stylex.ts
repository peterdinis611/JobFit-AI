import * as stylex from "@stylexjs/stylex";
import { color } from "@/styles/tokens.stylex";

export const styles = stylex.create({
  base: {
    flexShrink: 0,
    backgroundColor: color.border,
  },
  horizontal: {
    height: 1,
    width: "100%",
  },
  vertical: {
    width: 1,
    alignSelf: "stretch",
  },
});
