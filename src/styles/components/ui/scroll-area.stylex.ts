import * as stylex from "@stylexjs/stylex";
import { color } from "@/styles/tokens.stylex";

export const styles = stylex.create({
  root: { position: "relative" },
  viewport: {
    width: "100%",
    height: "100%",
    borderRadius: "inherit",
    outline: "none",
  },
  scrollbar: {
    display: "flex",
    touchAction: "none",
    padding: 1,
    userSelect: "none",
  },
  vertical: {
    height: "100%",
    width: "0.625rem",
  },
  horizontal: {
    height: "0.625rem",
    flexDirection: "column",
  },
  thumb: {
    position: "relative",
    flex: 1,
    borderRadius: 999,
    backgroundColor: color.border,
  },
});
