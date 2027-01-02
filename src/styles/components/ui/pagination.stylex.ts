import * as stylex from "@stylexjs/stylex";

export const styles = stylex.create({
  nav: {
    marginInline: "auto",
    display: "flex",
    width: "100%",
    justifyContent: "center",
  },
  content: {
    display: "flex",
    alignItems: "center",
    gap: "0.125rem",
  },
  ellipsis: {
    display: "flex",
    width: "2rem",
    height: "2rem",
    alignItems: "center",
    justifyContent: "center",
  },
  hideSm: {
    display: { default: "none", "@media (min-width: 640px)": "block" },
  },
  srOnly: {
    position: "absolute",
    width: 1,
    height: 1,
    overflow: "hidden",
    clip: "rect(0, 0, 0, 0)",
  },
});
