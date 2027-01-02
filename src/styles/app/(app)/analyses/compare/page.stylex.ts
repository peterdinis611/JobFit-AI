import * as stylex from "@stylexjs/stylex";
import { color, radius } from "@/styles/tokens.stylex";

export const styles = stylex.create({
  stack: {
    display: "grid",
    gap: "1.5rem",
  },
  btnH10: {
    height: "2.5rem",
  },
  empty: {
    borderRadius: radius.xxl,
    borderWidth: 1,
    borderStyle: "dashed",
    borderColor: color.border,
    paddingInline: "1.25rem",
    paddingBlock: "2.5rem",
    textAlign: "center",
  },
  medium: {
    fontWeight: 500,
  },
  emptyCopy: {
    marginInline: "auto",
    marginTop: "0.5rem",
    maxWidth: "28rem",
    fontSize: "0.875rem",
    color: color.mutedForeground,
  },
  emptyCta: {
    marginTop: "1.25rem",
    height: "2.5rem",
  },
});
