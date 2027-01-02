import * as stylex from "@stylexjs/stylex";
import { color } from "@/styles/tokens.stylex";

export const styles = stylex.create({
  wrap: {
    whiteSpace: "normal",
  },
  skill: {
    fontWeight: 600,
  },
  muted: {
    color: color.mutedForeground,
  },
  action: {
    textAlign: "right",
  },
});
