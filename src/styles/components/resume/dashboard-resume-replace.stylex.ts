import * as stylex from "@stylexjs/stylex";

export const styles = stylex.create({
  root: {
    display: "grid",
    gap: "0.75rem",
  },
  trigger: {
    height: "2.5rem",
    width: "fit-content",
  },
  closed: {
    display: {
      default: null,
      ':is([data-state="closed"])': "none",
    },
  },
});
