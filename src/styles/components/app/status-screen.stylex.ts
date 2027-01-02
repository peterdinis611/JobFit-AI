import * as stylex from "@stylexjs/stylex";

export const styles = stylex.create({
  screen: {
    display: "grid",
    minHeight: "100svh",
    placeItems: "center",
    paddingInline: "1rem",
    paddingBlock: "2.5rem",
  },
  panel: {
    width: "100%",
    maxWidth: "36rem",
  },
});
