import * as stylex from "@stylexjs/stylex";

export const styles = stylex.create({
  root: {
    display: "grid",
    gap: "0.75rem",
  },
  actions: {
    display: "flex",
    flexWrap: "wrap",
    justifyContent: "flex-end",
    gap: "0.5rem",
  },
  action: {
    height: "2.25rem",
  },
});
