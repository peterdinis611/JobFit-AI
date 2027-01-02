import * as stylex from "@stylexjs/stylex";

export const styles = stylex.create({
  group: {
    display: "flex",
    width: "fit-content",
    flexDirection: "row",
    alignItems: "center",
    gap: "0.25rem",
    borderRadius: "0.5rem",
  },
  vertical: {
    flexDirection: "column",
    alignItems: "stretch",
  },
  item: {
    flexShrink: 0,
  },
});
