import * as stylex from "@stylexjs/stylex";
import { color, radius } from "@/styles/tokens.stylex";

export const styles = stylex.create({
  tall: {
    height: "2.5rem",
  },
  dialog: {
    maxHeight: "90vh",
    overflow: "hidden",
    maxWidth: {
      default: "calc(100% - 2rem)",
      "@media (min-width: 640px)": "64rem",
    },
  },
  frame: {
    overflow: "hidden",
    borderRadius: radius.xl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
  },
  article: {
    overflow: "hidden",
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderStyle: "solid",
    borderColor: color.border,
    backgroundColor: color.card,
  },
  head: {
    borderBottomWidth: 1,
    borderBottomStyle: "solid",
    borderBottomColor: color.border,
    paddingInline: "1.25rem",
    paddingBlock: "1rem",
  },
  title: {
    fontSize: "1rem",
    fontWeight: 600,
    letterSpacing: "-0.03em",
  },
  lead: {
    marginTop: "0.25rem",
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
});
