import * as stylex from "@stylexjs/stylex";
import { color } from "@/styles/tokens.stylex";

export const styles = stylex.create({
  wrap: {
    display: "grid",
    gap: "0.25rem",
  },
  value: {
    textAlign: "right",
    fontSize: "0.875rem",
  },
  bar: {
    height: "0.25rem",
  },
  barFit: {
    backgroundColor: color.fit,
  },
  barPartial: {
    backgroundColor: color.partial,
  },
  barMiss: {
    backgroundColor: color.destructive,
  },
});
