import * as stylex from "@stylexjs/stylex";

export const styles = stylex.create({
  previewBtn: {
    height: "2.25rem",
  },
  dialog: {
    maxHeight: "90vh",
    overflow: "hidden",
    maxWidth: {
      default: "calc(100% - 2rem)",
      "@media (min-width: 640px)": "64rem",
    },
  },
  checkRow: {
    display: "flex",
    alignItems: "flex-start",
    gap: "0.5rem",
    fontSize: "0.875rem",
  },
  check: {
    marginTop: "0.25rem",
  },
  submit: {
    height: "2.5rem",
  },
});
