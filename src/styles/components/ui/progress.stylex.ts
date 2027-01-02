import * as stylex from "@stylexjs/stylex";
import { color } from "@/styles/tokens.stylex";

export const styles = stylex.create({
  root: {
    position: "relative",
    display: "flex",
    height: "0.25rem",
    width: "100%",
    alignItems: "center",
    overflowX: "hidden",
    borderRadius: 999,
    backgroundColor: color.muted,
  },
  indicator: {
    width: "100%",
    height: "100%",
    flex: 1,
    backgroundColor: color.primary,
    transitionProperty: "transform",
  },
});
