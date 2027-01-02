import * as stylex from "@stylexjs/stylex";

export const styles = stylex.create({
  stack: {
    display: "grid",
    gap: "1rem",
  },
  fields: {
    display: "grid",
    gap: "0.75rem",
    gridTemplateColumns: {
      default: "1fr",
      "@media (min-width: 640px)": "repeat(3, minmax(0, 1fr))",
    },
  },
  field: {
    display: "grid",
    gap: "0.5rem",
  },
  actions: {
    display: "flex",
    flexWrap: "wrap",
    gap: "0.5rem",
  },
  rewrite: {
    height: "2.5rem",
  },
  letter: {
    whiteSpace: "pre-wrap",
    fontSize: "0.875rem",
    lineHeight: 1.625,
  },
});
