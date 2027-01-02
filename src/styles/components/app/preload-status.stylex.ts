import * as stylex from "@stylexjs/stylex";
import { color } from "@/styles/tokens.stylex";

export const styles = stylex.create({
  status: {
    color: color.mutedForeground,
  },
  spinner: {
    color: color.primary,
  },
  screen: {
    display: "grid",
    minHeight: "100svh",
    placeItems: "center",
    backgroundColor: color.background,
    paddingInline: "1rem",
  },
});
