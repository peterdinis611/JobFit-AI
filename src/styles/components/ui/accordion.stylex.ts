import * as stylex from "@stylexjs/stylex";
import { color } from "@/styles/tokens.stylex";

export const styles = stylex.create({
  root: {
    display: "flex",
    width: "100%",
    flexDirection: "column",
  },
  item: {
    borderBottomWidth: 1,
    borderBottomStyle: "solid",
    borderBottomColor: color.border,
  },
  header: {
    display: "flex",
  },
  trigger: {
    display: "flex",
    flex: 1,
    alignItems: "flex-start",
    justifyContent: "space-between",
    borderRadius: "0.5rem",
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: "transparent",
    paddingBlock: "0.625rem",
    textAlign: "left",
    fontSize: "0.875rem",
    fontWeight: 500,
    outline: "none",
    backgroundColor: "transparent",
    color: color.foreground,
    ":hover": { textDecoration: "underline" },
    ":disabled": { pointerEvents: "none", opacity: 0.5 },
  },
  icon: {
    pointerEvents: "none",
    width: "1rem",
    height: "1rem",
    flexShrink: 0,
    color: color.mutedForeground,
  },
  content: {
    overflow: "hidden",
    fontSize: "0.875rem",
  },
  contentInner: {
    paddingBottom: "0.625rem",
  },
});
