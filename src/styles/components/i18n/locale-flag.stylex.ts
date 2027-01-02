import * as stylex from "@stylexjs/stylex";

export const styles = stylex.create({
  frame: {
    display: "inline-flex",
    flex: "none",
    overflow: "hidden",
    borderRadius: "0.28rem",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "color-mix(in srgb, var(--foreground) 16%, transparent)",
    boxShadow: "inset 0 0 0 1px color-mix(in srgb, #fff 18%, transparent)",
    backgroundColor: "#fff",
  },
  sm: {
    width: "1.15rem",
    height: "0.78rem",
  },
  md: {
    width: "1.35rem",
    height: "0.9rem",
  },
  svg: {
    display: "block",
    width: "100%",
    height: "100%",
  },
});
