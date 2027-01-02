import * as stylex from "@stylexjs/stylex";

export const styles = stylex.create({
  aside: {
    display: {
      default: "none",
      "@media (min-width: 1024px)": "flex",
    },
  },
});
