import * as stylex from "@stylexjs/stylex";
import { color } from "@/styles/tokens.stylex";

export const styles = stylex.create({
  list: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: "0.375rem",
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  item: {
    display: "inline-flex",
    alignItems: "center",
    gap: "0.25rem",
  },
  link: {
    color: {
      default: color.mutedForeground,
      ":hover": color.foreground,
    },
  },
  page: {
    fontWeight: 400,
    color: color.foreground,
  },
  icon: {
    width: "0.875rem",
    height: "0.875rem",
  },
  ellipsis: {
    display: "flex",
    width: "1.25rem",
    height: "1.25rem",
    alignItems: "center",
    justifyContent: "center",
  },
  srOnly: {
    position: "absolute",
    width: 1,
    height: 1,
    overflow: "hidden",
    clip: "rect(0, 0, 0, 0)",
  },
});
