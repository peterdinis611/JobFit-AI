import * as stylex from "@stylexjs/stylex";
import { color } from "@/styles/tokens.stylex";

export const styles = stylex.create({
  fit: {
    borderColor: "transparent",
    backgroundColor: "color-mix(in srgb, var(--fit) 16%, var(--card))",
    color: color.fit,
  },
  partial: {
    borderColor: "transparent",
    backgroundColor: "color-mix(in srgb, var(--partial) 16%, var(--card))",
    color: color.partial,
  },
  miss: {
    borderColor: "transparent",
    backgroundColor: "color-mix(in srgb, var(--destructive) 14%, var(--card))",
    color: color.destructive,
  },
});
