import * as stylex from "@stylexjs/stylex";
import { color, radius } from "@/styles/tokens.stylex";

export const styles = stylex.create({
  trigger: {
    height: "2.75rem",
    width: "100%",
    borderRadius: radius.xl,
    backgroundColor: color.card,
  },
  content: {
    width: "var(--radix-select-trigger-width)",
  },
});
