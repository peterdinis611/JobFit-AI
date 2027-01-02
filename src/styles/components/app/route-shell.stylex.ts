import * as stylex from "@stylexjs/stylex";

export const styles = stylex.create({
  stack: {
    display: "grid",
    gap: "1.5rem",
  },
  action: {
    height: "2.5rem",
  },
  actions: {
    display: "flex",
    flexWrap: "wrap",
    gap: "0.5rem",
  },
});
