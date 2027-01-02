import * as stylex from "@stylexjs/stylex";
import { color } from "@/styles/tokens.stylex";

const pulse = stylex.keyframes({
  "50%": { opacity: 0.5 },
});

export const styles = stylex.create({
  skeleton: {
    animationName: pulse,
    animationDuration: "2s",
    animationIterationCount: "infinite",
    borderRadius: "0.375rem",
    backgroundColor: color.muted,
  },
});
